import { Router, Response, Request } from 'express';
import { db } from '../db';
import { coupons } from '../schema';
import { authenticateToken, AuthRequest } from '../middleware/authMiddleware';
import { eq, sql, desc, and, lte, gte } from 'drizzle-orm';

const router = Router();

// Middleware to ensure user is an admin
const requireAdmin = (req: AuthRequest, res: Response, next: Function) => {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }
  next();
};

// PUBLIC: POST /api/marketing/coupons/validate - Check if a coupon is valid for a cart
router.post('/coupons/validate', async (req: Request, res: Response) => {
  try {
    const { code, cartTotal } = req.body;

    if (!code) {
      return res.status(400).json({ message: 'Coupon code is required' });
    }

    const [coupon] = await db.select()
      .from(coupons)
      .where(eq(coupons.code, code.toUpperCase()));

    if (!coupon) {
      return res.status(404).json({ message: 'Invalid coupon code' });
    }

    if (!coupon.isActive) {
      return res.status(400).json({ message: 'This coupon is no longer active' });
    }

    if (coupon.usageLimit && (coupon.usedCount || 0) >= coupon.usageLimit) {
      return res.status(400).json({ message: 'This coupon has reached its usage limit' });
    }


    if (cartTotal && parseFloat(cartTotal) < parseFloat(coupon.minOrderValue || '0')) {
      return res.status(400).json({ message: `Minimum order value of $${coupon.minOrderValue} required` });
    }

    // Check validity dates if they exist
    const now = new Date();
    if (coupon.validFrom && new Date(coupon.validFrom) > now) {
      return res.status(400).json({ message: 'This coupon is not yet valid' });
    }
    if (coupon.validUntil && new Date(coupon.validUntil) < now) {
      return res.status(400).json({ message: 'This coupon has expired' });
    }

    res.json({
      code: coupon.code,
      discountType: coupon.discountType,
      discountValue: parseFloat(coupon.discountValue),
      message: 'Coupon applied successfully!'
    });

  } catch (error: any) {
    res.status(500).json({ message: 'Failed to validate coupon', error: error.message });
  }
});

// ADMIN: GET /api/marketing/coupons - List all coupons
router.get('/coupons', authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const allCoupons = await db.select().from(coupons).orderBy(desc(coupons.createdAt));
    res.json(allCoupons);
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to fetch coupons', error: error.message });
  }
});

// ADMIN: POST /api/marketing/coupons - Create a new coupon
router.post('/coupons', authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const { code, discountType, discountValue, minOrderValue, usageLimit, validUntil } = req.body;

    await db.insert(coupons).values({
      code: code.toUpperCase(),
      discountType,
      discountValue,
      minOrderValue: minOrderValue || '0.00',
      usageLimit: usageLimit ? parseInt(usageLimit) : 100,
      validUntil: validUntil ? new Date(validUntil) : null,
      isActive: true
    });

    res.status(201).json({ message: 'Coupon created successfully' });
  } catch (error: any) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ message: 'A coupon with this code already exists' });
    }
    res.status(500).json({ message: 'Failed to create coupon', error: error.message });
  }
});

// ADMIN: PUT /api/marketing/coupons/:id/status - Toggle coupon active status
router.put('/coupons/:id/status', authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const couponId = parseInt(req.params.id as string);
    const { isActive } = req.body;
    
    await db.execute(sql`UPDATE coupons SET is_active = ${isActive} WHERE id = ${couponId}`);
    res.json({ message: 'Coupon status updated successfully' });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to update coupon status', error: error.message });
  }
});

export default router;
