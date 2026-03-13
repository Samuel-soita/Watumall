import { Router, Response } from 'express';
import { db } from '../db';
import { supportTickets, users } from '../schema';
import { authenticateToken, AuthRequest } from '../middleware/authMiddleware';
import { eq, desc } from 'drizzle-orm';

const router = Router();

// GET /api/support/tickets - Get user tickets
router.get('/tickets', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ message: 'Unauthorized' });

    const tickets = await db.select()
      .from(supportTickets)
      .where(eq(supportTickets.userId, userId))
      .orderBy(desc(supportTickets.createdAt));

    res.json(tickets);
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to fetch tickets', error: error.message });
  }
});

// POST /api/support/tickets - Create a new ticket
router.post('/tickets', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const { subject, message, priority } = req.body;
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ message: 'Unauthorized' });

    await db.insert(supportTickets).values({
      userId,
      subject,
      message,
      priority: priority || 'medium',
      status: 'open'
    });

    res.status(201).json({ message: 'Ticket created successfully' });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to create ticket', error: error.message });
  }
});

// ADMIN: GET /api/support/admin/tickets - Get all tickets (admin only)
router.get('/admin/tickets', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    if (req.user?.role !== 'admin') return res.status(403).json({ message: 'Admin access required' });

    const allTickets = await db.select({
      id: supportTickets.id,
      subject: supportTickets.subject,
      status: supportTickets.status,
      priority: supportTickets.priority,
      createdAt: supportTickets.createdAt,
      userName: users.name,
      userEmail: users.email
    })
    .from(supportTickets)
    .innerJoin(users, eq(supportTickets.userId, users.id))
    .orderBy(desc(supportTickets.createdAt));

    res.json(allTickets);
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to fetch all tickets', error: error.message });
  }
});

export default router;
