# DBMS Evaluation Playbook

## Fast Demo (4-5 minutes)
1. Start stack:
   - `npm run dev`
2. Open frontend at `http://localhost:5173`.
3. Click **Run Eval Pack**.
4. Show **Evaluation Report** section:
   - checklist booleans
   - totals
   - planning/execution time from `EXPLAIN (ANALYZE, BUFFERS)`
5. Show **Z-Score Transactions** table and point to high positive outliers.
6. Show **Monthly Spending Summary** (materialized view result).
7. Open backend endpoint in browser/Postman:
   - `POST /api/eval/run`

## Viva Talking Points
- BCNF intent:
  - user/category/transaction facts are separated by dependency boundaries.
  - subscription-only attributes live in subtype table `subscriptions`.
- Supertype/Subtype:
  - `transactions` is supertype and `subscriptions.transaction_id` is PK+FK subtype key.
- Procedural SQL:
  - trigger kill switch enforces cancel logic in PostgreSQL, not JS.
- ACID:
  - subscription update route uses explicit transaction wrapper with BEGIN/COMMIT/ROLLBACK.
- Performance:
  - B-Tree indexes in migration 003.
  - materialized view for monthly aggregation.
  - explain output displayed in UI via eval report route.

## Endpoints for Demo
- `POST /api/demo/seed`
- `POST /api/subscriptions/process-expired`
- `GET /api/analytics/zscore/:userId`
- `GET /api/materialized/monthly-summary/:userId`
- `POST /api/eval/run`
