import { Router, Response, Request } from 'express';
import { db } from '../db';
import { orders, products, users, vendors, orderItems } from '../schema';
import { authenticateToken, AuthRequest } from '../middleware/authMiddleware';
import { eq, sql, desc, sum, count } from 'drizzle-orm';

const router = Router();

// GET /api/analytics/summary - Platform overview (Admin only)
router.get('/summary', authenticateToken, async (req: AuthRequest, res: Response) => {
  const isVendor = req.user?.role === 'vendor';
  const isAdmin = req.user?.role === 'admin';
  
  if (!isVendor && !isAdmin) return res.status(403).json({ message: 'Forbidden' });
  
  try {
    let vendorId: number | undefined;
    if (isVendor) {
      const [vendor] = await db.select().from(vendors).where(eq(vendors.userId, req.user!.id));
      vendorId = vendor?.id;
    } else if (isAdmin && req.query.vendorId) {
      vendorId = parseInt(req.query.vendorId as string);
    }

    let revenueQuery = db.select({ value: sum(orders.total) }).from(orders);
    let ordersQuery = db.select({ value: count(orders.id) }).from(orders);
    
    if (isVendor && vendorId) {
      // For vendor, revenue is sum of order items belonging to them
      revenueQuery = db.select({ value: sum(sql`${orderItems.price} * ${orderItems.quantity}`) })
        .from(orderItems)
        .innerJoin(products, eq(orderItems.productId, products.id))
        .where(eq(products.vendorId, vendorId)) as any;
      
      ordersQuery = db.select({ value: count(sql`DISTINCT ${orderItems.orderId}`) })
        .from(orderItems)
        .innerJoin(products, eq(orderItems.productId, products.id))
        .where(eq(products.vendorId, vendorId)) as any;
    }

    const totalRevenue = await revenueQuery;
    const totalOrders = await ordersQuery;
    
    let totalCustomers;
    if (isVendor && vendorId) {
      const customerCount = await db.execute(sql`
        SELECT COUNT(DISTINCT orders.user_id) as value 
        FROM orders 
        JOIN order_items ON orders.id = order_items.order_id 
        JOIN products ON order_items.product_id = products.id 
        WHERE products.vendor_id = ${vendorId}
      `) as any;
      totalCustomers = customerCount[0];
    } else {
      totalCustomers = (await db.select({ value: count(users.id) }).from(users).where(eq(users.role, 'customer')))[0];
    }

    const totalVendors = isAdmin ? (await db.select({ value: count(vendors.id) }).from(vendors))[0].value : 1;

    // Recent sales trend
    let trendQuery;
    if (isVendor && vendorId) {
      trendQuery = db.select({
        date: sql`DATE(${orders.createdAt})`,
        revenue: sum(sql`${orderItems.price} * ${orderItems.quantity}`),
        count: count(sql`DISTINCT ${orderItems.orderId}`)
      })
      .from(orders)
      .innerJoin(orderItems, eq(orders.id, orderItems.orderId))
      .innerJoin(products, eq(orderItems.productId, products.id))
      .where(eq(products.vendorId, vendorId))
      .groupBy(sql`DATE(${orders.createdAt})`)
      .orderBy(desc(sql`DATE(${orders.createdAt})`))
      .limit(7);
    } else {
      trendQuery = db.select({
        date: sql`DATE(${orders.createdAt})`,
        revenue: sum(orders.total),
        count: count(orders.id)
      })
      .from(orders)
      .groupBy(sql`DATE(${orders.createdAt})`)
      .orderBy(desc(sql`DATE(${orders.createdAt})`))
      .limit(7);
    }

    const salesTrend = await trendQuery;

    res.json({
      metrics: {
        revenue: totalRevenue?.[0]?.value || 0,
        orders: totalOrders?.[0]?.value || 0,
        customers: totalCustomers?.value || totalCustomers?.[0]?.value || 0,
        vendors: totalVendors
      },
      salesTrend: (salesTrend || []).reverse()
    });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to fetch analytics', error: error.message });
  }
});

export default router;
