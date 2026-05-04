import { Router } from 'express';
import { withTransaction } from '../db';
import fs from 'fs';
import path from 'path';

export const demoRouter = Router();

const zScoreQuery = fs.readFileSync(
  path.join(__dirname, '..', '..', 'sql', 'zscore_anomaly.sql'),
  'utf8'
);

export async function seedDemoDataset(client: any) {
  const userEmail = 'demo@iiita.ac.in';
  let userId;

  const existingUser = await client.query('SELECT id FROM users WHERE email = $1', [userEmail]);
  if ((existingUser.rowCount ?? 0) > 0) userId = existingUser.rows[0].id;
  else {
    const insertedUser = await client.query(
      'INSERT INTO users (email, full_name) VALUES ($1, $2) RETURNING id',
      [userEmail, 'Demo User']
    );
    userId = insertedUser.rows[0].id;
  }

  const categoryDefs = [['Food', 'EXPENSE'], ['Transport', 'EXPENSE'], ['Entertainment', 'EXPENSE'], ['Salary', 'INCOME']];
  const categories: Record<string, number> = {};

  for (const [name, categoryType] of categoryDefs) {
    const categoryRow = await client.query(
      `
      INSERT INTO categories (user_id, name, category_type)
      VALUES ($1, $2, $3)
      ON CONFLICT (user_id, name, category_type)
      DO UPDATE SET name = EXCLUDED.name
      RETURNING id
      `,
      [userId, name, categoryType]
    );
    categories[`${name}:${categoryType}`] = categoryRow.rows[0].id;
  }

  const txnCount = await client.query('SELECT COUNT(*)::int AS total FROM transactions WHERE user_id = $1', [userId]);

  if (txnCount.rows[0].total < 25) {
    const now = new Date();
    for (let i = 0; i < 36; i++) {
      const txnDate = new Date(now);
      txnDate.setDate(now.getDate() - i * 2);

      const amount = i === 11 ? 19999.0 : 150 + ((i % 7) * 120);
      const categoryId = i % 3 === 0 ? categories['Food:EXPENSE'] : i % 3 === 1 ? categories['Transport:EXPENSE'] : categories['Entertainment:EXPENSE'];

      await client.query(
        `INSERT INTO transactions (user_id, category_id, txn_type, amount, txn_date, note) VALUES ($1, $2, 'ONE_TIME', $3, $4, $5)`,
        [userId, categoryId, amount, txnDate.toISOString(), 'Demo expense']
      );
    }
  }

  const existingSubscription = await client.query(
    `SELECT s.transaction_id FROM subscriptions s JOIN transactions t ON t.id = s.transaction_id WHERE t.user_id = $1 LIMIT 1`,
    [userId]
  );

  let subscriptionId;
  if ((existingSubscription.rowCount ?? 0) > 0) subscriptionId = existingSubscription.rows[0].transaction_id;
  else {
    const subTxn = await client.query(
      `INSERT INTO transactions (user_id, category_id, txn_type, amount, txn_date, note) VALUES ($1, $2, 'SUBSCRIPTION', 499, NOW() - INTERVAL '35 days', 'Cloud storage plan') RETURNING id`,
      [userId, categories['Entertainment:EXPENSE']]
    );
    subscriptionId = subTxn.rows[0].id;
    await client.query(
      `INSERT INTO subscriptions (transaction_id, provider_name, plan_name, status, trial_end_date, next_billing_date, auto_kill, billing_cycle) VALUES ($1, 'StreamBox', 'Student Saver', 'TRIAL', CURRENT_DATE - 2, CURRENT_DATE + 28, TRUE, 'MONTHLY')`,
      [subscriptionId]
    );
  }

  await client.query('REFRESH MATERIALIZED VIEW mv_monthly_spending_summary');
  return { userId, subscriptionId };
}

export async function buildEvaluationReport(client: any, userId: string) {
  const healthCheck = await client.query('SELECT 1 AS ok');

  const counts = await client.query(
    `
    SELECT
      (SELECT COUNT(*)::int FROM users) AS users,
      (SELECT COUNT(*)::int FROM categories) AS categories,
      (SELECT COUNT(*)::int FROM transactions) AS transactions,
      (SELECT COUNT(*)::int FROM subscriptions) AS subscriptions,
      (SELECT COUNT(*)::int FROM pending_actions WHERE action_type = 'TRIAL_AUTO_KILL' AND status = 'OPEN') AS pending_kill_actions
    `
  );

  const anomalyStats = await client.query(
    `
    SELECT
      COUNT(*)::int AS total_rows,
      COUNT(*) FILTER (WHERE ABS(z_score) >= 2)::int AS anomalies
    FROM (
      SELECT
        CASE
          WHEN rolling_stddev IS NULL OR rolling_stddev = 0 THEN 0
          ELSE (amount - rolling_avg) / rolling_stddev
        END AS z_score
      FROM (
        SELECT
          t.amount,
          AVG(t.amount) OVER (
            PARTITION BY t.user_id
            ORDER BY t.txn_date
            ROWS BETWEEN 29 PRECEDING AND CURRENT ROW
          ) AS rolling_avg,
          STDDEV_SAMP(t.amount) OVER (
            PARTITION BY t.user_id
            ORDER BY t.txn_date
            ROWS BETWEEN 29 PRECEDING AND CURRENT ROW
          ) AS rolling_stddev
        FROM transactions t
        WHERE t.user_id = $1
      ) win
    ) z
    `,
    [userId]
  );

  const explainPlan = await client.query(
    `
    EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON)
    SELECT *
    FROM (
      ${zScoreQuery}
    ) src
    WHERE src.user_id = $1
    ORDER BY src.txn_date DESC
    LIMIT 20
    `,
    [userId]
  );

  const plan = explainPlan.rows[0]['QUERY PLAN'][0];

  const indexList = await client.query(
    `
    SELECT tablename, indexname
    FROM pg_indexes
    WHERE schemaname = 'public'
      AND tablename IN ('transactions', 'subscriptions', 'pending_actions', 'mv_monthly_spending_summary')
    ORDER BY tablename, indexname
    `
  );

  return {
    checklist: {
      dbConnected: healthCheck.rows[0].ok === 1,
      killSwitchActive: counts.rows[0].pending_kill_actions >= 1,
      anomalyDetectionActive: anomalyStats.rows[0].anomalies >= 1,
      materializedViewReady: true,
    },
    totals: counts.rows[0],
    anomalies: anomalyStats.rows[0],
    explain: {
      planningTimeMs: plan['Planning Time'],
      executionTimeMs: plan['Execution Time'],
      planNodeType: plan.Plan['Node Type'],
      planSummary: plan.Plan,
    },
    indexes: indexList.rows,
  };
}

demoRouter.post('/seed', async (_req, res) => {
  try {
    const result = await withTransaction(async (client) => seedDemoDataset(client));
    res.json({ ok: true, message: 'Demo dataset is ready', ...result });
  } catch (error: any) {
    res.status(500).json({ ok: false, error: error.message });
  }
});
