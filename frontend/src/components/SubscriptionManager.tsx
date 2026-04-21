import { FC } from 'react';
import { Category, Subscription } from '../types';

const money = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

interface Props {
  loading: boolean;
  categories: Category[];
  subscriptions: Subscription[];
  // Create Sub
  subCategoryId: string; setSubCategoryId: (v: string) => void;
  subAmount: string; setSubAmount: (v: string) => void;
  subProviderName: string; setSubProviderName: (v: string) => void;
  subPlanName: string; setSubPlanName: (v: string) => void;
  subStatus: string; setSubStatus: (v: string) => void;
  subTrialEndDate: string; setSubTrialEndDate: (v: string) => void;
  subNextBillingDate: string; setSubNextBillingDate: (v: string) => void;
  subBillingCycle: string; setSubBillingCycle: (v: string) => void;
  subAutoKill: boolean; setSubAutoKill: (v: boolean) => void;
  createSubscription: () => void;
  // Manage Sub
  subscriptionId: string; setSubscriptionId: (v: string) => void;
  status: string; setStatus: (v: string) => void;
  updateSubscriptionStatus: () => void;
}

export const SubscriptionManager: FC<Props> = ({
  loading, categories, subscriptions,
  subCategoryId, setSubCategoryId, subAmount, setSubAmount, subProviderName, setSubProviderName,
  subPlanName, setSubPlanName, subStatus, setSubStatus, subTrialEndDate, setSubTrialEndDate,
  subNextBillingDate, setSubNextBillingDate, subBillingCycle, setSubBillingCycle,
  subAutoKill, setSubAutoKill, createSubscription,
  subscriptionId, setSubscriptionId, status, setStatus, updateSubscriptionStatus
}) => {
  return (
    <>
      <article className="card glass">
        <h2>Add Subscription</h2>
        <div className="form-grid">
          <div className="field-row">
            <label>Category</label>
            <select value={subCategoryId} onChange={(e) => setSubCategoryId(e.target.value)}>
              <option value="">Select category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name} ({category.category_type})
                </option>
              ))}
            </select>
          </div>
          <div className="field-row">
            <label>Amount (INR)</label>
            <input value={subAmount} onChange={(e) => setSubAmount(e.target.value)} type="number" min="1" step="0.01" />
          </div>
          <div className="field-row">
            <label>Provider Name</label>
            <input value={subProviderName} onChange={(e) => setSubProviderName(e.target.value)} />
          </div>
          <div className="field-row">
            <label>Plan Name</label>
            <input value={subPlanName} onChange={(e) => setSubPlanName(e.target.value)} />
          </div>
          <div className="field-row">
            <label>Status</label>
            <select value={subStatus} onChange={(e) => setSubStatus(e.target.value)}>
              <option value="TRIAL">TRIAL</option>
              <option value="ACTIVE">ACTIVE</option>
              <option value="PAUSED">PAUSED</option>
              <option value="CANCELLED">CANCELLED</option>
            </select>
          </div>
          <div className="field-row">
            <label>Trial End Date</label>
            <input value={subTrialEndDate} onChange={(e) => setSubTrialEndDate(e.target.value)} type="date" />
          </div>
          <div className="field-row">
            <label>Next Billing Date</label>
            <input value={subNextBillingDate} onChange={(e) => setSubNextBillingDate(e.target.value)} type="date" />
          </div>
          <div className="field-row">
            <label>Billing Cycle</label>
            <select value={subBillingCycle} onChange={(e) => setSubBillingCycle(e.target.value)}>
              <option value="MONTHLY">MONTHLY</option>
              <option value="YEARLY">YEARLY</option>
            </select>
          </div>
          <div className="field-row">
            <label>Auto Kill</label>
            <select value={subAutoKill ? 'TRUE' : 'FALSE'} onChange={(e) => setSubAutoKill(e.target.value === 'TRUE')}>
              <option value="TRUE">TRUE</option>
              <option value="FALSE">FALSE</option>
            </select>
          </div>
          <div className="actions">
            <button disabled={loading} onClick={createSubscription}>Save Subscription</button>
          </div>
        </div>
      </article>

      <article className="card glass">
        <h2>Manual Status Override</h2>
        <div className="field-row">
          <label>Subscription Transaction UUID</label>
          <input value={subscriptionId} onChange={(e) => setSubscriptionId(e.target.value)} />
        </div>
        <div className="field-row">
          <label>Status</label>
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="TRIAL">TRIAL</option>
            <option value="ACTIVE">ACTIVE</option>
            <option value="PAUSED">PAUSED</option>
            <option value="CANCELLED">CANCELLED</option>
          </select>
        </div>
        <div className="actions">
          <button disabled={loading} onClick={updateSubscriptionStatus}>Update</button>
        </div>
      </article>

      <section className="card glass">
        <h2>Saved Subscriptions</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Transaction ID</th>
                <th>Provider</th>
                <th>Plan</th>
                <th>Status</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {subscriptions.map((sub) => (
                <tr key={sub.transaction_id}>
                  <td>{sub.transaction_id}</td>
                  <td>{sub.provider_name}</td>
                  <td>{sub.plan_name}</td>
                  <td>{sub.status}</td>
                  <td>{money.format(Number(sub.amount || 0))}</td>
                </tr>
              ))}
              {subscriptions.length === 0 && (
                <tr>
                  <td colSpan={5}>No subscriptions saved yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
};
