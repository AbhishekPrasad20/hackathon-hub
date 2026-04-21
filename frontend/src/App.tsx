import { useMemo, useState } from 'react';
import { Dashboard } from './components/Dashboard';
import { UserManagement } from './components/UserManagement';
import { TransactionForm } from './components/TransactionForm';
import { SubscriptionManager } from './components/SubscriptionManager';
import { AnalyticsPanel } from './components/AnalyticsPanel';
import { callApi } from './api/client';
import { Category, Subscription, SummaryRow, ZScoreRow } from './types';

export default function App() {
  const [apiBase, setApiBase] = useState('http://localhost:3001');
  const [userId, setUserId] = useState('');
  const [health, setHealth] = useState<any>(null);
  const [zRows, setZRows] = useState<ZScoreRow[]>([]);
  const [summaryRows, setSummaryRows] = useState<SummaryRow[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [subscriptionId, setSubscriptionId] = useState('');
  const [status, setStatus] = useState('ACTIVE');
  const [message, setMessage] = useState('System ready');
  const [loading, setLoading] = useState(false);

  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserName, setNewUserName] = useState('');
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryType, setNewCategoryType] = useState('EXPENSE');
  const [txnCategoryId, setTxnCategoryId] = useState('');
  const [txnAmount, setTxnAmount] = useState('');
  const [txnDate, setTxnDate] = useState('');
  const [txnNote, setTxnNote] = useState('');

  const [subCategoryId, setSubCategoryId] = useState('');
  const [subAmount, setSubAmount] = useState('');
  const [subProviderName, setSubProviderName] = useState('');
  const [subPlanName, setSubPlanName] = useState('');
  const [subStatus, setSubStatus] = useState('TRIAL');
  const [subTrialEndDate, setSubTrialEndDate] = useState('');
  const [subNextBillingDate, setSubNextBillingDate] = useState('');
  const [subBillingCycle, setSubBillingCycle] = useState('MONTHLY');
  const [subAutoKill, setSubAutoKill] = useState(true);

  const hasApi = useMemo(() => apiBase.trim().length > 0, [apiBase]);

  async function runHealth() {
    setLoading(true);
    try {
      const data = await callApi(`${apiBase}/health`);
      setHealth(data);
      setMessage('Backend and database are reachable.');
    } catch (error: any) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function loadReferenceData(inputUserId = userId) {
    if (!inputUserId) {
      setMessage('Enter or create a user first.');
      return;
    }

    try {
      const data = await callApi<{ categories: Category[], subscriptions: Subscription[] }>(`${apiBase}/api/users/${inputUserId}/reference-data`);
      setCategories(data.categories || []);
      setSubscriptions(data.subscriptions || []);
      if ((data.subscriptions || []).length > 0 && !subscriptionId) {
        setSubscriptionId(String(data.subscriptions[0].transaction_id));
      }
      if ((data.categories || []).length > 0) {
        const firstCategory = String(data.categories[0].id);
        if (!txnCategoryId) setTxnCategoryId(firstCategory);
        if (!subCategoryId) setSubCategoryId(firstCategory);
      }
    } catch (error: any) {
      setMessage(error.message);
    }
  }

  async function createUser() {
    setLoading(true);
    try {
      const data = await callApi<{ user: { id: string; email: string } }>(`${apiBase}/api/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newUserEmail, fullName: newUserName }),
      });
      setUserId(data.user.id);
      await loadReferenceData(data.user.id);
      setMessage(`User ready: ${data.user.email}`);
    } catch (error: any) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function createCategory() {
    if (!userId) {
      setMessage('Create/select a user first.');
      return;
    }

    setLoading(true);
    try {
      await callApi(`${apiBase}/api/categories`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, name: newCategoryName, categoryType: newCategoryType }),
      });
      await loadReferenceData(userId);
      setNewCategoryName('');
      setMessage('Category added.');
    } catch (error: any) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function createTransaction() {
    if (!userId) {
      setMessage('Create/select a user first.');
      return;
    }

    setLoading(true);
    try {
      await callApi(`${apiBase}/api/transactions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          categoryId: Number(txnCategoryId),
          amount: Number(txnAmount),
          txnDate: txnDate || null,
          note: txnNote || null,
        }),
      });
      setTxnAmount('');
      setTxnDate('');
      setTxnNote('');
      await callApi(`${apiBase}/api/materialized/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      setMessage('Transaction saved.');
    } catch (error: any) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function createSubscription() {
    if (!userId) {
      setMessage('Create/select a user first.');
      return;
    }

    setLoading(true);
    try {
      const data = await callApi<{ subscription: Subscription }>(`${apiBase}/api/subscriptions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          categoryId: Number(subCategoryId),
          amount: Number(subAmount),
          providerName: subProviderName,
          planName: subPlanName,
          status: subStatus,
          trialEndDate: subTrialEndDate || null,
          nextBillingDate: subNextBillingDate || null,
          billingCycle: subBillingCycle,
          autoKill: subAutoKill,
        }),
      });

      setSubscriptionId(String(data.subscription.transaction_id));
      setSubAmount('');
      setSubProviderName('');
      setSubPlanName('');
      await loadReferenceData(userId);
      setMessage('Subscription saved.');
    } catch (error: any) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function fetchZScore() {
    if (!userId) {
      setMessage('Enter a user UUID first.');
      return;
    }
    setLoading(true);
    try {
      const data = await callApi<{ rows: ZScoreRow[] }>(`${apiBase}/api/analytics/zscore/${userId}`);
      setZRows(data.rows || []);
      setMessage(`Loaded ${data.rows?.length || 0} transaction rows.`);
    } catch (error: any) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function fetchSummary() {
    if (!userId) {
      setMessage('Enter a user UUID first.');
      return;
    }
    setLoading(true);
    try {
      const data = await callApi<{ rows: SummaryRow[] }>(`${apiBase}/api/materialized/monthly-summary/${userId}`);
      setSummaryRows(data.rows || []);
      setMessage(`Loaded ${data.rows?.length || 0} monthly points.`);
    } catch (error: any) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function processExpiredTrials() {
    setLoading(true);
    try {
      const data = await callApi<{ processed: number }>(`${apiBase}/api/subscriptions/process-expired`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      setMessage(`Kill switch processed ${data.processed || 0} subscriptions.`);
    } catch (error: any) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function updateSubscriptionStatus() {
    if (!subscriptionId) {
      setMessage('Enter a subscription transaction UUID first.');
      return;
    }

    setLoading(true);
    try {
      const data = await callApi<{ subscription: Subscription }>(`${apiBase}/api/subscriptions/${subscriptionId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      setMessage(`Subscription updated to ${data.subscription.status}`);
    } catch (error: any) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="page">
      <Dashboard
        apiBase={apiBase} setApiBase={setApiBase}
        hasApi={hasApi} loading={loading} message={message}
        health={health} runHealth={runHealth}
        loadReferenceData={loadReferenceData} processExpiredTrials={processExpiredTrials} />

      <section className="panel-row">
        <UserManagement
          loading={loading} userId={userId} setUserId={setUserId}
          newUserEmail={newUserEmail} setNewUserEmail={setNewUserEmail}
          newUserName={newUserName} setNewUserName={setNewUserName}
          newCategoryName={newCategoryName} setNewCategoryName={setNewCategoryName}
          newCategoryType={newCategoryType} setNewCategoryType={setNewCategoryType}
          createUser={createUser} createCategory={createCategory}
          loadReferenceData={loadReferenceData} />

        <TransactionForm
          loading={loading} categories={categories}
          txnCategoryId={txnCategoryId} setTxnCategoryId={setTxnCategoryId}
          txnAmount={txnAmount} setTxnAmount={setTxnAmount}
          txnDate={txnDate} setTxnDate={setTxnDate}
          txnNote={txnNote} setTxnNote={setTxnNote}
          createTransaction={createTransaction} />
      </section>

      <section className="panel-row">
        <SubscriptionManager
          loading={loading} categories={categories} subscriptions={subscriptions}
          subCategoryId={subCategoryId} setSubCategoryId={setSubCategoryId}
          subAmount={subAmount} setSubAmount={setSubAmount}
          subProviderName={subProviderName} setSubProviderName={setSubProviderName}
          subPlanName={subPlanName} setSubPlanName={setSubPlanName}
          subStatus={subStatus} setSubStatus={setSubStatus}
          subTrialEndDate={subTrialEndDate} setSubTrialEndDate={setSubTrialEndDate}
          subNextBillingDate={subNextBillingDate} setSubNextBillingDate={setSubNextBillingDate}
          subBillingCycle={subBillingCycle} setSubBillingCycle={setSubBillingCycle}
          subAutoKill={subAutoKill} setSubAutoKill={setSubAutoKill}
          createSubscription={createSubscription}
          subscriptionId={subscriptionId} setSubscriptionId={setSubscriptionId}
          status={status} setStatus={setStatus}
          updateSubscriptionStatus={updateSubscriptionStatus} />
      </section>

      <AnalyticsPanel
        loading={loading} userId={userId} setUserId={setUserId}
        fetchZScore={fetchZScore} fetchSummary={fetchSummary}
        zRows={zRows} summaryRows={summaryRows} />
    </main>
  );
}
