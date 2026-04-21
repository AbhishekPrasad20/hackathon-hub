import { Router } from 'express';
import { pool } from '../db';
import { User } from '../types';

export const usersRouter = Router();

usersRouter.post('/', async (req, res) => {
  const { email, fullName } = req.body;

  if (!email || !fullName) {
    return res.status(400).json({ error: 'email and fullName are required' });
  }

  try {
    const result = await pool.query(
      `
      INSERT INTO users (email, full_name)
      VALUES ($1, $2)
      ON CONFLICT (email)
      DO UPDATE SET full_name = EXCLUDED.full_name
      RETURNING id, email, full_name, created_at
      `,
      [email, fullName]
    );

    res.json({ user: result.rows[0] as User });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

usersRouter.get('/:userId/reference-data', async (req, res) => {
  const { userId } = req.params;

  try {
    const [categories, subscriptions] = await Promise.all([
      pool.query(
        `
        SELECT id, name, category_type
        FROM categories
        WHERE user_id = $1
        ORDER BY category_type, name
        `,
        [userId]
      ),
      pool.query(
        `
        SELECT
          s.transaction_id,
          s.provider_name,
          s.plan_name,
          s.status,
          t.amount,
          t.txn_date
        FROM subscriptions s
        JOIN transactions t ON t.id = s.transaction_id
        WHERE t.user_id = $1
        ORDER BY t.txn_date DESC
        `,
        [userId]
      ),
    ]);

    res.json({
      categories: categories.rows,
      subscriptions: subscriptions.rows,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});
