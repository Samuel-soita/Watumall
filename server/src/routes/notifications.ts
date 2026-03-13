import { Router, Response } from 'express';
import { db } from '../db';
import { notifications } from '../schema';
import { authenticateToken, AuthRequest } from '../middleware/authMiddleware';
import { eq, desc, and } from 'drizzle-orm';

const router = Router();

// GET /api/notifications - Get all notifications for the user
router.get('/', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ message: 'Unauthorized' });

    const userNotifications = await db.select()
      .from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt));

    res.json(userNotifications);
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to fetch notifications', error: error.message });
  }
});

// PUT /api/notifications/:id/read - Mark notification as read
router.put('/:id/read', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const notificationId = parseInt(req.params.id as string);
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ message: 'Unauthorized' });

    await db.update(notifications)
      .set({ isRead: true })
      .where(and(eq(notifications.id, notificationId), eq(notifications.userId, userId)));

    res.json({ message: 'Notification marked as read' });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to update notification', error: error.message });
  }
});

export default router;
