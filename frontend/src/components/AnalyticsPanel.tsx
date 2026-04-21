import { FC } from 'react';
import { SummaryRow, ZScoreRow } from '../types';

const money = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

function scoreClass(value: number) {
  if (value >= 2.5 || value <= -2.5) return 'z-critical';
  if (value >= 1.5 || value <= -1.5) return 'z-warning';
  return 'z-normal';
}

interface Props {
  loading: boolean;
  userId: string;
  setUserId: (v: string) => void;
  fetchZScore: () => void;
  fetchSummary: () => void;
  zRows: ZScoreRow[];
  summaryRows: SummaryRow[];
}

export const AnalyticsPanel: FC<Props> = ({
  loading, userId, setUserId, fetchZScore, fetchSummary, zRows, summaryRows
}) => {
  return (
    <>
      <article className="card glass">
        <h2>Analytics Console</h2>
        <div className="field-row">
          <label>User UUID</label>
          <input value={userId} onChange={(e) => setUserId(e.target.value)} />
        </div>
        <div className="actions">
          <button disabled={loading} onClick={fetchZScore}>Fetch Z-Score</button>
          <button disabled={loading} onClick={fetchSummary}>Fetch Monthly Summary</button>
        </div>
      </article>

      <section className="card glass">
        <h2>Z-Score Transactions</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Amount</th>
                <th>Rolling Avg</th>
                <th>Z-Score</th>
              </tr>
            </thead>
            <tbody>
              {zRows.slice(0, 20).map((row) => (
                <tr key={row.id}>
                  <td>{new Date(row.txn_date).toLocaleDateString()}</td>
                  <td>{money.format(Number(row.amount || 0))}</td>
                  <td>{money.format(Number(row.rolling_avg || 0))}</td>
                  <td>
                    <span className={`z-pill ${scoreClass(Number(row.z_score || 0))}`}>
                      {Number(row.z_score || 0).toFixed(2)}
                    </span>
                  </td>
                </tr>
              ))}
              {zRows.length === 0 && (
                <tr>
                  <td colSpan={4}>No rows loaded yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card glass">
        <h2>Monthly Spending Summary</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Month</th>
                <th>Total Spending</th>
                <th>Transactions</th>
              </tr>
            </thead>
            <tbody>
              {summaryRows.map((row) => (
                <tr key={`${row.user_id}-${row.month_start}`}>
                  <td>{new Date(row.month_start).toLocaleDateString()}</td>
                  <td>{money.format(Number(row.total_spending || 0))}</td>
                  <td>{row.transaction_count}</td>
                </tr>
              ))}
              {summaryRows.length === 0 && (
                <tr>
                  <td colSpan={3}>No monthly summary loaded yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
};
