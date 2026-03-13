import { Router, Response } from 'express';
import { db } from '../db';
import { orders, orderItems, products, users, vendors } from '../schema';
import { authenticateToken, AuthRequest, requireAdmin, requireManagement } from '../middleware/authMiddleware';
import { desc, count, sum, sql, eq } from 'drizzle-orm';

const router = Router();

// GET /api/admin/stats - Get high level analytics
router.get('/stats', authenticateToken, requireManagement, async (req: AuthRequest, res: Response) => {
  const isVendor = req.user?.role === 'vendor';
  let vendorId: number | undefined;
  if (isVendor) {
    const [vendor] = await db.select().from(vendors).where(eq(vendors.userId, req.user!.id));
    vendorId = vendor?.id;
  }

  try {
    let ordersCount, revenueResult, customersCount, productsCount;

    if (isVendor && vendorId) {
      const [oCount] = await db.select({ count: count(sql`DISTINCT ${orderItems.orderId}`) })
        .from(orderItems)
        .innerJoin(products, eq(orderItems.productId, products.id))
        .where(eq(products.vendorId, vendorId));
      ordersCount = oCount;

      const [rev] = await db.select({ total: sum(sql`${orderItems.price} * ${orderItems.quantity}`) })
        .from(orderItems)
        .innerJoin(products, eq(orderItems.productId, products.id))
        .where(eq(products.vendorId, vendorId));
      revenueResult = rev;

      const [cust] = await db.execute(sql`
        SELECT COUNT(DISTINCT orders.user_id) as count 
        FROM orders 
        JOIN order_items ON orders.id = order_items.order_id 
        JOIN products ON order_items.product_id = products.id 
        WHERE products.vendor_id = ${vendorId}
      `) as any;
      customersCount = cust[0];

      const [prod] = await db.select({ count: count() }).from(products).where(eq(products.vendorId, vendorId));
      productsCount = prod;
    } else {
      const [oCount] = await db.select({ count: count() }).from(orders);
      ordersCount = oCount;
      const [rev] = await db.select({ total: sum(orders.total) }).from(orders).where(sql`${orders.status} != 'cancelled'`);
      revenueResult = rev;
      const [cust] = await db.select({ count: count() }).from(users).where(sql`${users.role} = 'customer'`);
      customersCount = cust;
      const [prod] = await db.select({ count: count() }).from(products);
      productsCount = prod;
    }

    res.json({
      totalOrders: ordersCount.count,
      totalRevenue: revenueResult.total || 0,
      totalCustomers: customersCount.count,
      totalProducts: productsCount.count,
    });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to fetch stats', error: error.message });
  }
});

// GET /api/admin/orders - Get scoped orders
router.get('/orders', authenticateToken, requireManagement, async (req: AuthRequest, res: Response) => {
  const isVendor = req.user?.role === 'vendor';
  let vendorId: number | undefined;
  if (isVendor) {
    const [vendor] = await db.select().from(vendors).where(eq(vendors.userId, req.user!.id));
    vendorId = vendor?.id;
  }

  try {
    let query = db.select({
      id: orders.id,
      status: orders.status,
      total: orders.total,
      paymentMethod: orders.paymentMethod,
      createdAt: orders.createdAt,
      customerName: users.name,
      customerEmail: users.email
    })
    .from(orders)
    .leftJoin(users, sql`${orders.userId} = ${users.id}`);

    if (isVendor && vendorId) {
      // Joins specifically to filter by vendor's products
      query = query.innerJoin(orderItems, eq(orders.id, orderItems.orderId))
                   .innerJoin(products, eq(orderItems.productId, products.id))
                   .where(eq(products.vendorId, vendorId)) as any;
      
      // We need to re-calculate "total" for vendors because orders.total is platform-wide
      // For MVP, we'll just return the platform order total but label it carefully, 
      // or ideally sum the vendor's items. Let's sum.
      const vendorOrders = await db.execute(sql`
        SELECT 
          o.id, o.status, o.payment_method as paymentMethod, o.created_at as createdAt,
          u.name as customerName, u.email as customerEmail,
          SUM(oi.price * oi.quantity) as total
        FROM orders o
        JOIN users u ON o.user_id = u.id
        JOIN order_items oi ON o.id = oi.order_id
        JOIN products p ON oi.product_id = p.id
        WHERE p.vendor_id = ${vendorId}
        GROUP BY o.id
        ORDER BY o.created_at DESC
        LIMIT 50
      `) as any;
      return res.json(vendorOrders);
    }

    const allOrders = await query.orderBy(desc(orders.createdAt)).limit(50);
    res.json(allOrders);
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to fetch orders', error: error.message });
  }
});

// GET /api/admin/inventory - Get products scoped by vendor
router.get('/inventory', authenticateToken, requireManagement, async (req: AuthRequest, res: Response) => {
  try {
    let query = db.select().from(products);
    if (req.user?.role === 'vendor') {
      const [vendor] = await db.select().from(vendors).where(eq(vendors.userId, req.user!.id));
      if (vendor) {
        query = query.where(eq(products.vendorId, vendor.id)) as any;
      }
    }
    const inventory = await query.orderBy(products.stock);
    res.json(inventory);
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to fetch inventory', error: error.message });
  }
});

// GET /api/admin/vendors - Get all vendors (Admin only)
router.get('/vendors', authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const allVendors = await db.select({
      id: vendors.id,
      storeName: vendors.storeName,
      commissionRate: vendors.commissionRate,
      isActive: vendors.isActive,
      createdAt: vendors.createdAt,
      ownerName: users.name,
      ownerEmail: users.email
    })
    .from(vendors)
    .innerJoin(users, sql`${vendors.userId} = ${users.id}`)
    .orderBy(desc(vendors.createdAt));

    res.json(allVendors);
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to fetch vendors', error: error.message });
  }
});

// PUT /api/admin/vendors/:id/status - Toggle vendor active status
router.put('/vendors/:id/status', authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const vendorId = parseInt(req.params.id as string);
    const { isActive } = req.body;
    
    await db.execute(sql`UPDATE vendors SET is_active = ${isActive} WHERE id = ${vendorId}`);
    res.json({ message: 'Vendor status updated successfully' });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to update vendor status', error: error.message });
  }
});

export default router;

