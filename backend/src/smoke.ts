import crypto from 'crypto';

const base = process.env.SMOKE_API_BASE || 'http://localhost:3001';

async function call(path: string, init?: RequestInit): Promise<any> {
  const response = await fetch(`${base}${path}`, init);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(`${path} failed: ${data.error || response.statusText}`);
  }
  return data;
}

async function runSmoke() {
  const tag = crypto.randomBytes(3).toString('hex');
  const email = `smoke.${tag}@iiita.ac.in`;

  const health = await call('/health');
  const createdUser = await call('/api/users', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, fullName: `Smoke ${tag}` }),
  });

  const userId = createdUser.user.id;

  const boot = await call(`/api/users/${userId}/bootstrap`, {
    method: 'POST',
  });

  const category = boot.categories.find((c: any) => c.category_type === 'EXPENSE') || boot.categories[0];
  if (!category) {
    throw new Error('bootstrap returned no categories');
  }

  const transaction = await call('/api/transactions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      userId,
      categoryId: Number(category.id),
      amount: 999,
      note: 'Smoke transaction',
    }),
  });

  const subscription = await call('/api/subscriptions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      userId,
      categoryId: Number(category.id),
      amount: 299,
      providerName: 'SmokeProvider',
      planName: 'SmokePlan',
      status: 'ACTIVE',
      billingCycle: 'MONTHLY',
      autoKill: false,
    }),
  });

  await call('/api/subscriptions/process-expired', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  });

  const zscore = await call(`/api/analytics/zscore/${userId}`);
  const monthly = await call(`/api/analytics/materialized/monthly-summary/${userId}`);
  const evalReport = await call('/api/eval/run', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  });

  console.log('SMOKE_OK', {
    db: health.database,
    userId,
    categoryCount: boot.categories.length,
    transactionId: transaction.transaction.id,
    subscriptionId: subscription.subscription.transaction_id,
    zRows: zscore.rows.length,
    monthlyRows: monthly.rows.length,
    evalOk: evalReport.ok,
  });
}

runSmoke().catch((error: any) => {
  console.error('SMOKE_FAIL', error.message);
  process.exit(1);
});
