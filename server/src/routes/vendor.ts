import { Router, Response } from 'express';
import { db } from '../db';
import { vendors, users, products, orders, orderItems } from '../schema';
import { authenticateToken, AuthRequest, requireVendor as requireVendorRole } from '../middleware/authMiddleware';
import { eq, sql, sum, count, desc } from 'drizzle-orm';

const router = Router();

// Middleware to inject vendor details (wraps the base role check)
const requireVendor = async (req: AuthRequest, res: Response, next: Function) => {
  // First ensure they are a vendor via the central middleware
  requireVendorRole(req, res, async () => {
    // Inject vendor store details into request for convenience
    try {
      const [vendorStore] = await db.select().from(vendors).where(eq(vendors.userId, req.user.id));
      if (!vendorStore || !vendorStore.isActive) {
        return res.status(403).json({ message: 'Vendor store suspended or not found' });
      }
      req.vendorDetails = vendorStore;
      next();
    } catch (error) {
      res.status(500).json({ message: 'Error verifying vendor status' });
    }
  });
};

// POST /api/vendor/apply - Apply to become a vendor
router.post('/apply', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const { storeName, storeDescription, storeLogoUrl, bankDetails } = req.body;

    const existingVendor = await db.select().from(vendors).where(eq(vendors.userId, req.user!.id));
    if (existingVendor.length > 0) {
      return res.status(400).json({ message: 'You have already applied for a store' });
    }

    // Insert into vendors table
    await db.insert(vendors).values({
      userId: req.user!.id,
      storeName,
      storeDescription,
      storeLogoUrl,
      bankDetails,
      isActive: true, // Auto-approve for MVP
    });

    // Upgrade user role to vendor
    await db.execute(sql`UPDATE users SET role = 'vendor' WHERE id = ${req.user!.id}`);

    res.status(201).json({ message: 'Store created successfully. You are now a vendor.' });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to create store application', error: error.message });
  }
});

// GET /api/vendor/stats - Get vendor specific analytics
router.get('/stats', authenticateToken, requireVendor, async (req: AuthRequest, res: Response) => {
  try {
    const vendorId = req.vendorDetails!.id;

    // Get product count
    const [productMetrics] = await db.select({ total: count() }).from(products).where(eq(products.vendorId, vendorId));
    
    // Complex query: Sum total revenue from order_items where product belongs to this vendor
    const revenueQuery = sql`
      SELECT COALESCE(SUM(oi.price * oi.quantity), 0) as totalRevenue, COUNT(DISTINCT oi.order_id) as totalOrders
      FROM order_items oi
      JOIN products p ON oi.product_id = p.id
      WHERE p.vendor_id = ${vendorId}
    `;
    const [salesMetrics] = await db.execute(revenueQuery) as any;

    res.json({
      storeName: req.vendorDetails!.storeName,
      totalProducts: productMetrics.total,
      totalRevenue: salesMetrics.totalRevenue,
      totalOrders: salesMetrics.totalOrders,
      commissionRate: req.vendorDetails!.commissionRate
    });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to fetch vendor stats', error: error.message });
  }
});

// GET /api/vendor/products - Get my products
router.get('/products', authenticateToken, requireVendor, async (req: AuthRequest, res: Response) => {
  try {
    const myProducts = await db.select().from(products).where(eq(products.vendorId, req.vendorDetails!.id)).orderBy(desc(products.createdAt));
    res.json(myProducts);
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to fetch vendor products', error: error.message });
  }
});

// POST /api/vendor/products - Add a new product
router.post('/products', authenticateToken, requireVendor, async (req: AuthRequest, res: Response) => {
  try {
    const { name, description, price, category, imageUrl, stock } = req.body;
    
    await db.insert(products).values({
      name,
      description,
      price,
      category,
      imageUrl,
      stock: parseInt(stock) || 0,
      vendorId: req.vendorDetails!.id,
    });

    res.status(201).json({ message: 'Product added successfully' });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to add product', error: error.message });
  }
});

// PUT /api/vendor/profile - Update store profile
router.put('/profile', authenticateToken, requireVendor, async (req: AuthRequest, res: Response) => {
  try {
    const { storeName, storeDescription, storeLogoUrl, bankDetails } = req.body;
    const vendorId = req.vendorDetails!.id;

    await db.execute(sql`
      UPDATE vendors 
      SET store_name = ${storeName}, 
          store_description = ${storeDescription}, 
          store_logo_url = ${storeLogoUrl},
          bank_details = ${JSON.stringify(bankDetails)}
      WHERE id = ${vendorId}
    `);

    res.json({ message: 'Store profile updated successfully' });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to update store profile', error: error.message });
  }
});

// PUT /api/vendor/products/:id - Update a product
router.put('/products/:id', authenticateToken, requireVendor, async (req: AuthRequest, res: Response) => {
  try {
    const productId = parseInt(req.params.id as string);
    const { name, description, price, category, imageUrl, stock } = req.body;
    const vendorId = req.vendorDetails!.id;

    // Verify ownership
    const [product] = await db.select().from(products).where(sql`${products.id} = ${productId} AND ${products.vendorId} = ${vendorId}`);
    if (!product) {
      return res.status(404).json({ message: 'Product not found or not authorized' });
    }

    await db.execute(sql`
      UPDATE products 
      SET name = ${name}, 
          description = ${description}, 
          price = ${price}, 
          category = ${category}, 
          image_url = ${imageUrl}, 
          stock = ${parseInt(stock) || 0}
      WHERE id = ${productId}
    `);

    res.json({ message: 'Product updated successfully' });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to update product', error: error.message });
  }
});

// DELETE /api/vendor/products/:id - Delete a product
router.delete('/products/:id', authenticateToken, requireVendor, async (req: AuthRequest, res: Response) => {
  try {
    const productId = parseInt(req.params.id as string);
    const vendorId = req.vendorDetails!.id;

    // Verify ownership
    const [product] = await db.select().from(products).where(sql`${products.id} = ${productId} AND ${products.vendorId} = ${vendorId}`);
    if (!product) {
      return res.status(404).json({ message: 'Product not found or not authorized' });
    }

    await db.execute(sql`DELETE FROM products WHERE id = ${productId}`);
    res.json({ message: 'Product deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to delete product', error: error.message });
  }
});

export default router;
