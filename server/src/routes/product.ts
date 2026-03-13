import { Router } from 'express';
import { db } from '../db';
import { products } from '../schema';
import { desc, eq, like, or } from 'drizzle-orm';

const router = Router();

// Get all products with search and category filters
router.get('/', async (req, res) => {
  try {
    const { search, category } = req.query;
    let query = db.select().from(products);

    if (category) {
      // @ts-ignore
      query = query.where(eq(products.category, category as string));
    }

    if (search) {
      // @ts-ignore
      query = query.where(
        or(
          like(products.name, `%${search}%`),
          like(products.description, `%${search}%`)
        )
      );
    }

    const allProducts = await query.orderBy(desc(products.createdAt));
    res.json(allProducts);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get single product
router.get('/:id', async (req, res) => {
  try {
    const product = await db.select().from(products).where(eq(products.id, parseInt(req.params.id)));
    if (product.length === 0) return res.status(404).json({ error: 'Product not found' });
    res.json(product[0]);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
