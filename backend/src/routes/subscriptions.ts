import { Router } from 'express';
import { pool, withTransaction } from '../db';
import { Transaction, Subscription } from '../types';

export const subscriptionsRouter = Router();

subscriptionsRouter.post('/', async (req, res) => {
  const {
    userId, categoryId, amount, currency = 'INR', txnDate, note = null,
    providerName, planName, status = 'TRIAL', trialEndDate = null,
    nextBillingDate = null, autoKill = true, billingCycle = 'MONTHLY',
  } = req.body;

  if (!userId || !categoryId || !amount || !providerName || !planName) {
    return res.status(400).json({
      error: 'userId, categoryId, amount, providerName, and planName are required',
    });
  }

  try {
    const payload = await withTransaction(async (client) => {
      const txn = await client.query(
        `
        INSERT INTO transactions (user_id, category_id, txn_type, amount, currency, txn_date, note)
        VALUES ($1, $2, 'SUBSCRIPTION', $3, $4, COALESCE($5::timestamptz, NOW()), $6)
        RETURNING id, user_id, amount, txn_date
        `,
        [userId, categoryId, amount, currency, txnDate || null, note]
      );

      const subscription = await client.query(
        `
        INSERT INTO subscriptions (
          transaction_id, provider_name, plan_name, status,
          trial_end_date, next_billing_date, auto_kill, billing_cycle
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING *
        `,
        [txn.rows[0].id, providerName, planName, status, trialEndDate, nextBillingDate, autoKill, billingCycle]
      );

      await client.query(
        `
        INSERT INTO audit_log (actor_user_id, entity_name, entity_id, action, before_state, after_state)
        VALUES ($1, 'subscriptions', $2, 'SUBSCRIPTION_CREATED', NULL, $3)
        `,
        [userId, txn.rows[0].id, JSON.stringify(subscription.rows[0])]
      );

      await client.query('REFRESH MATERIALIZED VIEW mv_monthly_spending_summary');

      return {
        transaction: txn.rows[0] as Transaction,
        subscription: subscription.rows[0] as Subscription,
      };
    });

    res.json(payload);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

subscriptionsRouter.post('/process-expired', async (_req, res) => {
  try {
    const result = await withTransaction(async (client) => {
      return client.query(`
        UPDATE subscriptions
        SET status = status
        WHERE auto_kill = TRUE
          AND status IN ('TRIAL', 'ACTIVE')
          AND trial_end_date < CURRENT_DATE
        RETURNING transaction_id, status, trial_end_date
      `);
    });

    res.json({ processed: result.rowCount, rows: result.rows });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

subscriptionsRouter.put('/:id/status', async (req, res) => {
  const { id } = req.params;
  const { status, actorUserId = null } = req.body;

  if (!status) return res.status(400).json({ error: 'status is required' });

  try {
    const payload = await withTransaction(async (client) => {
      const existing = await client.query(
        `
        SELECT s.*, t.user_id
        FROM subscriptions s
        JOIN transactions t ON t.id = s.transaction_id
        WHERE s.transaction_id = $1
        FOR UPDATE
        `,
        [id]
      );

      if (existing.rowCount === null || existing.rowCount === 0) {
        throw new Error('NOT_FOUND');
      }

      const beforeState = existing.rows[0];
      const updated = await client.query(
        `
        UPDATE subscriptions
        SET status = $1, updated_at = NOW()
        WHERE transaction_id = $2
        RETURNING *
        `,
        [status, id]
      );

      await client.query(
        `
        INSERT INTO audit_log (actor_user_id, entity_name, entity_id, action, before_state, after_state)
        VALUES ($1, 'subscriptions', $2, 'MANUAL_STATUS_UPDATE', $3, $4)
        `,
        [actorUserId, id, JSON.stringify(beforeState), JSON.stringify(updated.rows[0])]
      );

      if (status === 'CANCELLED') {
        await client.query(
          `
          INSERT INTO pending_actions (subscription_id, action_type, reason)
          VALUES ($1, 'VERIFY_CANCELLATION', 'Status manually changed to CANCELLED')
          `,
          [id]
        );
      }

      return updated.rows[0];
    });

    res.json({ subscription: payload });
  } catch (error: any) {
    if (error.message === 'NOT_FOUND') return res.status(404).json({ error: 'Subscription not found' });
    res.status(500).json({ error: error.message });
  }
});
