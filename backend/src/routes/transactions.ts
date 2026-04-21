import { Router } from 'express';
import { pool } from '../db';
import { Transaction } from '../types';

export const transactionsRouter = Router();

transactionsRouter.post('/', async (req, res) => {
  const {
    userId,
    categoryId,
    amount,
    currency = 'INR',
    txnDate,
    note = null,
  } = req.body;

  if (!userId || !categoryId || !amount) {
    return res.status(400).json({ error: 'userId, categoryId, and amount are required' });
  }

  try {
    const result = await pool.query(
      `
      INSERT INTO transactions (user_id, category_id, txn_type, amount, currency, txn_date, note)
      VALUES ($1, $2, 'ONE_TIME', $3, $4, COALESCE($5::timestamptz, NOW()), $6)
      RETURNING id, user_id, category_id, txn_type, amount, currency, txn_date, note, created_at
      `,
      [userId, categoryId, amount, currency, txnDate || null, note]
    );

    res.json({ transaction: result.rows[0] as Transaction });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});
