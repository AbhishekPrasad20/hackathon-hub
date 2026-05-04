import express from 'express';
import cors from 'cors';
import { pool } from './db';
import { usersRouter } from './routes/users';
import { categoriesRouter } from './routes/categories';
import { transactionsRouter } from './routes/transactions';
import { subscriptionsRouter } from './routes/subscriptions';
import { analyticsRouter } from './routes/analytics';
import { buildEvaluationReport, demoRouter, seedDemoDataset } from './routes/demo';
import { withTransaction } from './db';

const app = express();
app.use(cors());
app.use(express.json());

const PORT = Number(process.env.PORT || 3001);

app.get('/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ ok: true, database: 'connected' });
  } catch (error: any) {
    res.status(500).json({ ok: false, error: error.message });
  }
});

app.use('/api/users', usersRouter);
app.use('/api/categories', categoriesRouter);
app.use('/api/transactions', transactionsRouter);
app.use('/api/subscriptions', subscriptionsRouter);
app.use('/api/analytics', analyticsRouter);
app.use('/api/demo', demoRouter);

// Compatibility aliases for older frontend paths
app.post('/api/materialized/refresh', async (_req, res) => {
  try {
    await pool.query('REFRESH MATERIALIZED VIEW mv_monthly_spending_summary');
    res.json({ refreshed: true });
  } catch (error: any) {
    res.status(500).json({ refreshed: false, error: error.message });
  }
});

app.get('/api/materialized/monthly-summary/:userId', async (req, res) => {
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

// Evaluation route with real DB evidence
app.post('/api/eval/run', async (_req, res) => {
  try {
    const result = await withTransaction(async (client) => {
      const seeded = await seedDemoDataset(client);

      await client.query(
        `
        UPDATE subscriptions
        SET status = status
        WHERE auto_kill = TRUE
          AND status IN ('TRIAL', 'ACTIVE')
          AND trial_end_date < CURRENT_DATE
        `
      );

      await client.query('REFRESH MATERIALIZED VIEW mv_monthly_spending_summary');

      const report = await buildEvaluationReport(client, seeded.userId);
      return {
        ...seeded,
        report,
      };
    });

    res.json({
      ok: true,
      message: 'Evaluation report generated',
      ...result,
    });
  } catch (error: any) {
    res.status(500).json({ ok: false, error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Backend listening on http://localhost:${PORT}`);
});
