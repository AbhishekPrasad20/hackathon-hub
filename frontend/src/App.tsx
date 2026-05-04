import { useMemo, useState } from 'react';
import { Dashboard } from './components/Dashboard';
import { UserManagement } from './components/UserManagement';
import { TransactionForm } from './components/TransactionForm';
import { SubscriptionManager } from './components/SubscriptionManager';
import { AnalyticsPanel } from './components/AnalyticsPanel';
import { callApi } from './api/client';
import { Category, Subscription, SummaryRow, ZScoreRow } from './types';
import { ThemeProvider, createTheme, CssBaseline, Container, Grid } from '@mui/material';

import './styles.css';

const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#ff5722',
      light: '#ff8a50',
      dark: '#c41c00',
    },
    secondary: {
      main: '#00f0ff',
    },
    background: {
      default: 'transparent',
      paper: 'transparent',
    },
    text: {
      primary: '#ffffff',
      secondary: 'rgba(255, 255, 255, 0.75)',
    },
    error: {
      main: '#ff3366',
    },
    success: {
      main: '#00ff88',
    }
  },
  typography: {
    fontFamily: '"Inter", sans-serif',
    h1: { fontFamily: '"Outfit", sans-serif', fontWeight: 800, fontSize: '3.5rem', letterSpacing: '-0.03em', background: 'linear-gradient(135deg, #00f0ff, #00ff88, #ff5722)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', animation: 'shine 5s linear infinite', backgroundSize: '200% auto' },
    h2: { fontFamily: '"Outfit", sans-serif', fontWeight: 700, fontSize: '2.5rem', letterSpacing: '-0.02em' },
    h3: { fontFamily: '"Outfit", sans-serif', fontWeight: 600, fontSize: '2rem', letterSpacing: '-0.01em' },
    h4: { fontFamily: '"Outfit", sans-serif', fontWeight: 700, fontSize: '1.6rem', color: '#00f0ff', textShadow: '0 0 10px rgba(0, 240, 255, 0.4)' },
    h5: { fontFamily: '"Outfit", sans-serif', fontWeight: 600, fontSize: '1.3rem' },
    h6: { fontFamily: '"Outfit", sans-serif', fontWeight: 500, color: 'rgba(255,255,255,0.85)' },
    button: { textTransform: 'none', fontWeight: 600, letterSpacing: '0.03em', fontSize: '1rem' },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: 'var(--deep-space)',
          minHeight: '100vh',
        }
      }
    },
    MuiCard: {
      styleOverrides: {
        root: {
          background: 'var(--glass-bg)',
          backdropFilter: 'blur(20px)',
          border: '1px solid var(--glass-border)',
          borderRadius: '20px',
          boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.5), inset 0 1px 0 0 rgba(255, 255, 255, 0.05)',
          padding: '28px',
          transition: 'all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
          '&:hover': {
            borderColor: 'var(--glass-highlight)',
            boxShadow: '0 12px 40px 0 rgba(0, 0, 0, 0.6), 0 0 24px rgba(0, 240, 255, 0.15)',
            transform: 'translateY(-4px)',
          },
        },
      },
    },
    MuiCardContent: {
      styleOverrides: {
        root: {
          padding: '0 !important',
        }
      }
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          background: 'var(--glass-bg)',
          backdropFilter: 'blur(20px)',
          border: '1px solid var(--glass-border)',
          borderRadius: '20px',
          boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.5), inset 0 1px 0 0 rgba(255, 255, 255, 0.05)',
          transition: 'all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
          '&:hover': {
             borderColor: 'rgba(255, 255, 255, 0.15)',
          }
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: '12px',
          padding: '12px 28px',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          position: 'relative',
          overflow: 'hidden',
        },
        containedPrimary: {
          background: 'linear-gradient(45deg, #ff5722 0%, #ff8a50 100%)',
          border: '1px solid rgba(255, 138, 80, 0.5)',
          boxShadow: '0 4px 15px 0 rgba(255, 87, 34, 0.4), inset 0 1px 0 0 rgba(255, 255, 255, 0.3)',
          '&:hover': {
            boxShadow: '0 8px 25px 0 rgba(255, 87, 34, 0.6), inset 0 1px 0 0 rgba(255, 255, 255, 0.4)',
            transform: 'translateY(-2px)',
            background: 'linear-gradient(45deg, #ff8a50 0%, #ff5722 100%)',
          },
          '&:active': {
            transform: 'translateY(1px)',
          }
        },
        outlinedPrimary: {
          borderColor: '#00f0ff',
          color: '#00f0ff',
          borderWidth: '2px',
          boxShadow: '0 0 10px rgba(0, 240, 255, 0.2), inset 0 0 10px rgba(0, 240, 255, 0.1)',
          '&:hover': {
            borderWidth: '2px',
            borderColor: '#00f0ff',
            backgroundColor: 'rgba(0, 240, 255, 0.1)',
            boxShadow: '0 0 20px rgba(0, 240, 255, 0.4), inset 0 0 15px rgba(0, 240, 255, 0.2)',
            transform: 'translateY(-2px)',
          },
          '&:active': {
            transform: 'translateY(1px)',
          }
        },
        outlinedSecondary: {
          borderColor: '#ff3366',
          color: '#ff3366',
          borderWidth: '2px',
          boxShadow: '0 0 10px rgba(255, 51, 102, 0.2), inset 0 0 10px rgba(255, 51, 102, 0.1)',
          '&:hover': {
            borderWidth: '2px',
            borderColor: '#ff3366',
            backgroundColor: 'rgba(255, 51, 102, 0.1)',
            boxShadow: '0 0 20px rgba(255, 51, 102, 0.4), inset 0 0 15px rgba(255, 51, 102, 0.2)',
            transform: 'translateY(-2px)',
          },
          '&:active': {
            transform: 'translateY(1px)',
          }
        }
      },
    },
    MuiInputLabel: {
      styleOverrides: {
        root: {
          color: 'rgba(255, 255, 255, 0.7)',
          backgroundColor: 'transparent',
          padding: '0 4px',
          '&.Mui-focused': {
            color: '#00f0ff',
            textShadow: '0 0 8px rgba(0, 240, 255, 0.5)',
          }
        },
        shrink: {
          backgroundColor: 'var(--deep-space)',
          borderRadius: '4px',
          padding: '0 6px',
        }
      }
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: '12px',
          background: 'var(--input-bg)',
          backdropFilter: 'blur(8px)',
          marginTop: '4px',
          transition: 'all 0.3s ease',
          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: 'rgba(255, 255, 255, 0.15)',
            borderWidth: '1px',
            transition: 'all 0.3s ease',
          },
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: 'rgba(255, 255, 255, 0.4)',
          },
          '&.Mui-focused': {
            background: 'rgba(0, 240, 255, 0.03)',
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: '#00f0ff',
            borderWidth: '2px',
            boxShadow: '0 0 12px rgba(0, 240, 255, 0.2)',
          },
        },
      },
    },
    MuiSelect: {
      styleOverrides: {
        select: {
          borderRadius: '12px',
        }
      }
    },
    MuiTable: {
      styleOverrides: {
        root: {
          backgroundColor: 'transparent',
        }
      }
    },
    MuiTableHead: {
      styleOverrides: {
        root: {
          background: 'rgba(0, 0, 0, 0.3)',
        }
      }
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          color: 'rgba(255, 255, 255, 0.95)',
          padding: '18px 24px',
          fontSize: '0.95rem',
        },
        head: {
          fontWeight: 700,
          color: '#00f0ff',
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          fontSize: '0.85rem',
          textShadow: '0 0 8px rgba(0, 240, 255, 0.3)',
        }
      }
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          transition: 'all 0.2s ease',
          '&:hover': {
            backgroundColor: 'rgba(0, 240, 255, 0.05)',
            transform: 'scale(1.002)',
          }
        }
      }
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: '16px',
          border: '1px solid var(--glass-border)',
          backdropFilter: 'blur(10px)',
          fontWeight: 500,
        },
        standardInfo: {
          backgroundColor: 'rgba(0, 240, 255, 0.1)',
          color: '#ccfcff',
          border: '1px solid rgba(0, 240, 255, 0.2)',
        },
        standardSuccess: {
          backgroundColor: 'rgba(0, 255, 136, 0.15)',
          color: '#e8f5e9',
          border: '1px solid rgba(0, 255, 136, 0.3)',
        },
        standardWarning: {
          backgroundColor: 'rgba(255, 87, 34, 0.15)',
          color: '#ffccbc',
          border: '1px solid rgba(255, 87, 34, 0.3)',
        },
        standardError: {
          backgroundColor: 'rgba(255, 51, 102, 0.15)',
          color: '#ffebee',
          border: '1px solid rgba(255, 51, 102, 0.3)',
        }
      }
    }
  },
});

const globalStyles = (
  <div className="animated-bg" />
);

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

  async function bootstrapUser() {
    if (!userId) {
      setMessage('Create/select a user first.');
      return;
    }

    setLoading(true);
    try {
      const data = await callApi<{ ok: boolean; categories: Category[] }>(`${apiBase}/api/users/${userId}/bootstrap`, {
        method: 'POST',
      });
      setCategories(data.categories || []);
      if ((data.categories || []).length > 0) {
        const firstCategory = String(data.categories[0].id);
        if (!txnCategoryId) setTxnCategoryId(firstCategory);
        if (!subCategoryId) setSubCategoryId(firstCategory);
      }
      setMessage('Default categories added for quick start.');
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
      await callApi(`${apiBase}/api/analytics/materialized/refresh`, {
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
      const data = await callApi<{ rows: SummaryRow[] }>(`${apiBase}/api/analytics/materialized/monthly-summary/${userId}`);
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
    <ThemeProvider theme={darkTheme}>
      <CssBaseline />
      {globalStyles}
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Grid container spacing={3}>
          <Grid item xs={12} className="fade-in-up">
            <Dashboard
              apiBase={apiBase} setApiBase={setApiBase}
              hasApi={hasApi} loading={loading} message={message}
              health={health} runHealth={runHealth}
              loadReferenceData={loadReferenceData} processExpiredTrials={processExpiredTrials} />
          </Grid>

          <Grid item xs={12} md={6} className="fade-in-up delay-100">
            <UserManagement
              loading={loading} userId={userId} setUserId={setUserId}
              newUserEmail={newUserEmail} setNewUserEmail={setNewUserEmail}
              newUserName={newUserName} setNewUserName={setNewUserName}
              newCategoryName={newCategoryName} setNewCategoryName={setNewCategoryName}
              newCategoryType={newCategoryType} setNewCategoryType={setNewCategoryType}
              createUser={createUser} createCategory={createCategory}
              bootstrapUser={bootstrapUser}
              loadReferenceData={loadReferenceData} />
          </Grid>

          <Grid item xs={12} md={6} className="fade-in-up delay-200">
            <TransactionForm
              loading={loading} categories={categories}
              txnCategoryId={txnCategoryId} setTxnCategoryId={setTxnCategoryId}
              txnAmount={txnAmount} setTxnAmount={setTxnAmount}
              txnDate={txnDate} setTxnDate={setTxnDate}
              txnNote={txnNote} setTxnNote={setTxnNote}
              createTransaction={createTransaction} />
          </Grid>

          <Grid item xs={12} className="fade-in-up delay-300">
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
          </Grid>

          <Grid item xs={12} className="fade-in-up delay-400">
            <AnalyticsPanel
              loading={loading} userId={userId} setUserId={setUserId}
              fetchZScore={fetchZScore} fetchSummary={fetchSummary}
              zRows={zRows} summaryRows={summaryRows} />
          </Grid>
        </Grid>
      </Container>
    </ThemeProvider>
  );
}
