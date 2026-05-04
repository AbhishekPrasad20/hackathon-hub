# Personal Finance & Subscription Tracker (DBMS Focus)

This project is built for a DBMS-heavy workflow: PostgreSQL schema design, PL/pgSQL trigger logic, window-function analytics, and performance tuning objects first.

## Stack
- Frontend: React + Vite
- Backend: Node.js + Express + pg
- Database: PostgreSQL

## DB Features Implemented
- BCNF-style schema with a supertype/subtype model:
  - `transactions` as supertype
  - `subscriptions` as subtype (`subscriptions.transaction_id -> transactions.id`)
- Trigger-based kill switch in PL/pgSQL:
  - If `trial_end_date` is past and `auto_kill = true`, status is set to `CANCELLED`
  - Event is logged into `pending_actions`
- Audit logging via `audit_log`
- Analytics query with `AVG() OVER` and `STDDEV_SAMP() OVER` for transaction Z-Score anomaly detection
- B-Tree indexes and a materialized view (`mv_monthly_spending_summary`)

## Quick Start

### 1) Start PostgreSQL (Docker option)
```bash
docker compose up -d
```

### 2) Backend env
Copy `backend/.env.example` to `backend/.env` and adjust if needed.

### 3) Install dependencies
```bash
npm install
```

### 4) Run migrations
```bash
npm run migrate
```

### 5) Start full stack
```bash
npm run dev
```

- Backend: http://localhost:3001
- Frontend: http://localhost:5173

## Important Files
- SQL migrations: `backend/migrations/`
- Trigger + kill switch logic: `backend/migrations/002_triggers.sql`
- Window-function anomaly query: `backend/sql/zscore_anomaly.sql`
- ACID-safe subscription update endpoint: `backend/src/server.js`
- Migration runner: `backend/src/migrate.js`

## Core API Routes
- `GET /health`
- `POST /api/users`
- `GET /api/users/:userId/reference-data`
- `POST /api/categories`
- `POST /api/transactions`
- `POST /api/subscriptions`
- `POST /api/subscriptions/process-expired`
- `PUT /api/subscriptions/:id/status`
- `GET /api/analytics/zscore/:userId`
- `POST /api/materialized/refresh`
- `GET /api/materialized/monthly-summary/:userId`
- `POST /api/demo/seed`
- `POST /api/eval/run`

## Real Data Mode
- Open frontend and use **Real Data Setup** to create your own user and categories.
- Add one-time transactions and subscriptions from the UI forms.
- Use **Load Real Data** to refresh categories and saved subscriptions for the selected user.

## Easier Setup
- Use **Quick Setup Defaults** after selecting/creating a user to add standard categories instantly.
- Then add transactions/subscriptions without manual category bootstrapping.

## Evaluation-Worthy Verification
- Run one full verification pass:
```bash
npm run verify
```
- Run smoke tests repeatedly (for "tested again" evidence):
```bash
npm run test:smoke
npm run test:smoke
```
- Smoke test validates health, user creation, category bootstrap, transaction insert, subscription insert, analytics queries, and eval report route.
