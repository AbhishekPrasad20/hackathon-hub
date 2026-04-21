import fs from 'fs';
import path from 'path';
import { Router } from 'express';
import { pool } from '../db';

export const analyticsRouter = Router();

const zScoreQuery = fs.readFileSync(
  path.join(__dirname, '..', '..', 'sql', 'zscore_anomaly.sql'),
  'utf8'
);

analyticsRouter.get('/zscore/:userId', async (req, res) => {
  const { userId } = req.params;

  try {
    const result = await pool.query(
      `
      SELECT *
      FROM (
        ${zScoreQuery}
      ) src
      WHERE src.user_id = $1
      ORDER BY src.txn_date DESC
      `,
      [userId]
    );

    res.json({ rows: result.rows });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

analyticsRouter.post('/materialized/refresh', async (_req, res) => {
  try {
    await pool.query('REFRESH MATERIALIZED VIEW mv_monthly_spending_summary');
    res.json({ refreshed: true });
  } catch (error: any) {
    res.status(500).json({ refreshed: false, error: error.message });
  }
});

analyticsRouter.get('/materialized/monthly-summary/:userId', async (req, res) => {
  const { userId } = req.params;
  try {
    const result = await pool.query(
      `
      SELECT user_id, month_start, total_spending, transaction_count
      FROM mv_monthly_spending_summary
      WHERE user_id = $1
      ORDER BY month_start DESC
      `,
      [userId]
    );

    res.json({ rows: result.rows });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});
