import { Router, Response, Request } from 'express';
import { db } from '../db';
import { reviews, users } from '../schema';
import { authenticateToken, AuthRequest } from '../middleware/authMiddleware';
import { eq, desc, avg, count } from 'drizzle-orm';

const router = Router();

// GET /api/reviews/product/:id - Get all reviews for a product
router.get('/product/:id', async (req: Request, res: Response) => {
  try {
    const productId = parseInt(req.params.id as string);
    
    const productReviews = await db.select({
      id: reviews.id,
      rating: reviews.rating,
      comment: reviews.comment,
      createdAt: reviews.createdAt,
      userName: users.name,
    })
    .from(reviews)
    .innerJoin(users, eq(reviews.userId, users.id))
    .where(eq(reviews.productId, productId))
    .orderBy(desc(reviews.createdAt));

    const stats = await db.select({
      averageRating: avg(reviews.rating),
      totalReviews: count(reviews.id),
    })
    .from(reviews)
    .where(eq(reviews.productId, productId));

    res.json({
      reviews: productReviews,
      stats: stats[0] || { averageRating: 0, totalReviews: 0 }
    });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to fetch reviews', error: error.message });
  }
});

// POST /api/reviews - Submit a new review
router.post('/', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const { productId, rating, comment } = req.body;
    const userId = req.user?.id;

    if (!userId) return res.status(401).json({ message: 'Unauthorized' });
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5' });
    }

    await db.insert(reviews).values({
      productId,
      userId,
      rating,
      comment,
    });

    res.status(201).json({ message: 'Review submitted successfully' });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to submit review', error: error.message });
  }
});

export default router;
