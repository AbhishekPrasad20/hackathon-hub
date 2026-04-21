import { Router } from 'express';
import { pool } from '../db';

export const categoriesRouter = Router();

categoriesRouter.post('/', async (req, res) => {
  const { userId, name, categoryType } = req.body;

  if (!userId || !name || !categoryType) {
    return res.status(400).json({ error: 'userId, name, and categoryType are required' });
  }

  try {
    const result = await pool.query(
      `
      INSERT INTO categories (user_id, name, category_type)
      VALUES ($1, $2, $3)
      ON CONFLICT (user_id, name, category_type)
      DO UPDATE SET name = EXCLUDED.name
      RETURNING id, user_id, name, category_type, created_at
      `,
      [userId, name, categoryType]
    );

    res.json({ category: result.rows[0] });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});
