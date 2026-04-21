WITH ordered_tx AS (
  SELECT
    t.id,
    t.user_id,
    t.amount,
    t.txn_date,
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
)
SELECT
  id,
  user_id,
  amount,
  txn_date,
  rolling_avg,
  rolling_stddev,
  CASE
    WHEN rolling_stddev IS NULL OR rolling_stddev = 0 THEN 0
    ELSE (amount - rolling_avg) / rolling_stddev
  END AS z_score
FROM ordered_tx
ORDER BY txn_date DESC
