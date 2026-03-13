import { Router, Response } from 'express';
import { db } from '../db';
import { orders, orderItems } from '../schema';
import { authenticateToken, AuthRequest } from '../middleware/authMiddleware';
import { eq } from 'drizzle-orm';

const router = Router();

// POST /api/orders — place an order (authenticated)
router.post('/', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const userId = (req.user as any).id;
    const { items, shipping, paymentMethod, total } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ message: 'Cart is empty' });
    }

    const [orderResult] = await (db.insert(orders).values({
      userId,
      status: 'pending',
      paymentMethod,
      shippingName: shipping.name,
      shippingPhone: shipping.phone,
      shippingAddress: shipping.address,
      shippingCity: shipping.city,
      total: String(total.toFixed(2)),
    }) as any);

    const orderId = orderResult.insertId;

    await db.insert(orderItems).values(
      items.map((item: any) => ({
        orderId,
        productId: item.id,
        name: item.name,
        price: String(item.price),
        quantity: item.quantity,
        imageUrl: item.imageUrl,
      }))
    );

    res.status(201).json({ message: 'Order placed successfully', orderId });
  } catch (error: any) {
    console.error('Order error:', error);
    res.status(500).json({ message: 'Failed to place order', error: error.message });
  }
});

// GET /api/orders — get user's orders (authenticated)
router.get('/', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const userId = (req.user as any).id;
    const userOrders = await db.select().from(orders).where(eq(orders.userId, userId));
    res.json(userOrders);
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to fetch orders', error: error.message });
  }
});

// GET /api/orders/:id — get single order with items (authenticated)
router.get('/:id', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const orderId = parseInt(req.params.id as string, 10);
    const userId = (req.user as any).id;

    const [order] = await db.select().from(orders).where(eq(orders.id, orderId));
    if (!order || order.userId !== userId) {
      return res.status(404).json({ message: 'Order not found' });
    }

    const items = await db.select().from(orderItems).where(eq(orderItems.orderId, orderId));
    res.json({ ...order, items });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to fetch order', error: error.message });
  }
});

export default router;
