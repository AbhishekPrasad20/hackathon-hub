import { FC } from 'react';

interface Props {
  apiBase: string;
  setApiBase: (v: string) => void;
  hasApi: boolean;
  loading: boolean;
  message: string;
  health: any;
  runHealth: () => void;
  loadReferenceData: () => void;
  processExpiredTrials: () => void;
}

export const Dashboard: FC<Props> = ({
  apiBase, setApiBase, hasApi, loading, message, health, runHealth, loadReferenceData, processExpiredTrials
}) => {
  return (
    <section className="hero glass">
      <p className="eyebrow">Personal Finance x DBMS</p>
      <h1>Subscription Kill Switch Control Room</h1>
      <p className="lead">
        Built for database-heavy demos: trigger behavior, materialized views,
        and anomaly detection with window functions.
      </p>

      <div className="hero-grid">
        <div className="field-row">
          <label>Backend URL</label>
          <input value={apiBase} onChange={(e) => setApiBase(e.target.value)} />
        </div>
        <div className="actions compact">
          <button disabled={!hasApi || loading} onClick={runHealth}>Health Check</button>
          <button disabled={!hasApi || loading} onClick={() => loadReferenceData()}>Load Real Data</button>
          <button disabled={!hasApi || loading} onClick={processExpiredTrials}>Run Kill Switch</button>
        </div>
      </div>

      <div className="status-strip">
        <span className="dot" />
        {loading ? 'Working...' : message}
      </div>
      {health && <pre>{JSON.stringify(health, null, 2)}</pre>}
    </section>
  );
};
