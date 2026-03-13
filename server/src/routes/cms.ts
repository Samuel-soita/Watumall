import { Router, Response, Request } from 'express';
import { db } from '../db';
import { banners, blogs } from '../schema';
import { authenticateToken, AuthRequest } from '../middleware/authMiddleware';
import { eq, desc, and, sql } from 'drizzle-orm';

const router = Router();

// GET /api/cms/banners - Get active banners
router.get('/banners', async (req: Request, res: Response) => {
  try {
    const activeBanners = await db.select()
      .from(banners)
      // @ts-ignore
      .where(eq(banners.isActive, true))
      .orderBy(banners.order);
    res.json(activeBanners);
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to fetch banners', error: error.message });
  }
});

// GET /api/cms/blogs - Get published blogs
router.get('/blogs', async (req: Request, res: Response) => {
  try {
    const publishedBlogs = await db.select()
      .from(blogs)
      // @ts-ignore
      .where(eq(blogs.isPublished, true))
      .orderBy(desc(blogs.createdAt));
    res.json(publishedBlogs);
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to fetch blogs', error: error.message });
  }
});

// GET /api/cms/blogs/:slug - Get blog post by slug
router.get('/blogs/:slug', async (req: Request, res: Response) => {
  try {
    // @ts-ignore
    const post = await db.select().from(blogs).where(eq(blogs.slug, req.params.slug)).limit(1);
    if (post.length === 0) return res.status(404).json({ message: 'Blog post not found' });
    res.json(post[0]);
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to fetch post', error: error.message });
  }
});

// ADMIN: GET /api/cms/admin/blogs - Get all blogs (including unpublished)
router.get('/admin/blogs', authenticateToken, async (req: AuthRequest, res: Response) => {
  if (req.user?.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
  try {
    const allBlogs = await db.select().from(blogs).orderBy(desc(blogs.createdAt));
    res.json(allBlogs);
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to fetch admin blogs', error: error.message });
  }
});

// ADMIN: POST /api/cms/blogs - Create blog post
router.post('/blogs', authenticateToken, async (req: AuthRequest, res: Response) => {
  if (req.user?.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
  try {
    const { title, slug, content, excerpt, imageUrl, isPublished } = req.body;
    await db.insert(blogs).values({
      title,
      slug: slug || title.toLowerCase().replace(/\s+/g, '-'),
      content,
      excerpt,
      imageUrl,
      isPublished: isPublished !== undefined ? isPublished : true,
      author: req.user!.name || 'Admin'
    });
    res.status(201).json({ message: 'Blog post created' });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to create blog', error: error.message });
  }
});

// ADMIN: PUT /api/cms/blogs/:id - Update blog post
router.put('/blogs/:id', authenticateToken, async (req: AuthRequest, res: Response) => {
  if (req.user?.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
  try {
    const blogId = parseInt(req.params.id as string);
    await db.execute(sql`
      UPDATE blogs 
      SET title = ${req.body.title}, 
          content = ${req.body.content}, 
          excerpt = ${req.body.excerpt}, 
          image_url = ${req.body.imageUrl},
          is_published = ${req.body.isPublished}
      WHERE id = ${blogId}
    `);
    res.json({ message: 'Blog post updated' });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to update blog', error: error.message });
  }
});

// ADMIN: POST /api/cms/banners - Create banner
router.post('/banners', authenticateToken, async (req: AuthRequest, res: Response) => {
  if (req.user?.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
  try {
    await db.insert(banners).values(req.body);
    res.status(201).json({ message: 'Banner created' });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to create banner', error: error.message });
  }
});

export default router;
