import { FC } from 'react';
import { Category } from '../types';

interface Props {
  loading: boolean;
  categories: Category[];
  txnCategoryId: string;
  setTxnCategoryId: (v: string) => void;
  txnAmount: string;
  setTxnAmount: (v: string) => void;
  txnDate: string;
  setTxnDate: (v: string) => void;
  txnNote: string;
  setTxnNote: (v: string) => void;
  createTransaction: () => void;
}

export const TransactionForm: FC<Props> = ({
  loading, categories, txnCategoryId, setTxnCategoryId, txnAmount, setTxnAmount,
  txnDate, setTxnDate, txnNote, setTxnNote, createTransaction
}) => {
  return (
    <article className="card glass">
      <h2>Add One-Time Transaction</h2>
      <div className="form-grid">
        <div className="field-row">
          <label>Category</label>
          <select value={txnCategoryId} onChange={(e) => setTxnCategoryId(e.target.value)}>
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
          <input value={txnAmount} onChange={(e) => setTxnAmount(e.target.value)} type="number" min="1" step="0.01" />
        </div>
        <div className="field-row">
          <label>Transaction Date (optional)</label>
          <input value={txnDate} onChange={(e) => setTxnDate(e.target.value)} type="datetime-local" />
        </div>
        <div className="field-row">
          <label>Note (optional)</label>
          <input value={txnNote} onChange={(e) => setTxnNote(e.target.value)} />
        </div>
        <div className="actions">
          <button disabled={loading} onClick={createTransaction}>Save Transaction</button>
        </div>
      </div>
    </article>
  );
};
