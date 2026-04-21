import { FC } from 'react';

interface Props {
  loading: boolean;
  userId: string;
  setUserId: (v: string) => void;
  newUserEmail: string;
  setNewUserEmail: (v: string) => void;
  newUserName: string;
  setNewUserName: (v: string) => void;
  newCategoryName: string;
  setNewCategoryName: (v: string) => void;
  newCategoryType: string;
  setNewCategoryType: (v: string) => void;
  createUser: () => void;
  createCategory: () => void;
  loadReferenceData: () => void;
}

export const UserManagement: FC<Props> = ({
  loading, userId, setUserId, newUserEmail, setNewUserEmail, newUserName, setNewUserName,
  newCategoryName, setNewCategoryName, newCategoryType, setNewCategoryType,
  createUser, createCategory, loadReferenceData
}) => {
  return (
    <article className="card glass">
      <h2>Real Data Setup</h2>
      <div className="form-grid">
        <div className="field-row">
          <label>User Email</label>
          <input value={newUserEmail} onChange={(e) => setNewUserEmail(e.target.value)} placeholder="student@iiita.ac.in" />
        </div>
        <div className="field-row">
          <label>Full Name</label>
          <input value={newUserName} onChange={(e) => setNewUserName(e.target.value)} placeholder="Your Name" />
        </div>
        <div className="actions">
          <button disabled={loading} onClick={createUser}>Create or Update User</button>
        </div>
      </div>

      <div className="field-row">
        <label>Selected User UUID</label>
        <input value={userId} onChange={(e) => setUserId(e.target.value)} placeholder="Paste existing user UUID" />
      </div>

      <div className="form-grid">
        <div className="field-row">
          <label>Category Name</label>
          <input value={newCategoryName} onChange={(e) => setNewCategoryName(e.target.value)} placeholder="Food / Salary / Rent" />
        </div>
        <div className="field-row">
          <label>Category Type</label>
          <select value={newCategoryType} onChange={(e) => setNewCategoryType(e.target.value)}>
            <option value="EXPENSE">EXPENSE</option>
            <option value="INCOME">INCOME</option>
          </select>
        </div>
        <div className="actions">
          <button disabled={loading} onClick={createCategory}>Add Category</button>
          <button disabled={loading} onClick={() => loadReferenceData()}>Refresh Lists</button>
        </div>
      </div>
    </article>
  );
};
