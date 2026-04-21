CREATE INDEX IF NOT EXISTS idx_transactions_user_date
  ON transactions (user_id, txn_date DESC);

CREATE INDEX IF NOT EXISTS idx_transactions_category
  ON transactions (category_id);

CREATE INDEX IF NOT EXISTS idx_subscriptions_status_billing
  ON subscriptions (status, next_billing_date);

CREATE INDEX IF NOT EXISTS idx_subscriptions_trial_auto
  ON subscriptions (trial_end_date)
  WHERE status IN ('TRIAL', 'ACTIVE') AND auto_kill = TRUE;

CREATE INDEX IF NOT EXISTS idx_pending_actions_status_scheduled
  ON pending_actions (status, scheduled_for);

CREATE MATERIALIZED VIEW IF NOT EXISTS mv_monthly_spending_summary AS
SELECT
  t.user_id,
  date_trunc('month', t.txn_date)::DATE AS month_start,
  SUM(t.amount) AS total_spending,
  COUNT(*) AS transaction_count
FROM transactions t
JOIN categories c ON c.id = t.category_id
WHERE c.category_type = 'EXPENSE'
GROUP BY t.user_id, date_trunc('month', t.txn_date)::DATE;

CREATE UNIQUE INDEX IF NOT EXISTS idx_mv_monthly_spending_summary
  ON mv_monthly_spending_summary (user_id, month_start);
