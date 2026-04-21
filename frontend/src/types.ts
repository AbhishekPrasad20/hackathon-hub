export interface User {
  id: string;
  email: string;
  full_name: string;
}

export interface Category {
  id: number;
  name: string;
  category_type: 'EXPENSE' | 'INCOME';
}

export interface Subscription {
  transaction_id: number;
  provider_name: string;
  plan_name: string;
  status: 'TRIAL' | 'ACTIVE' | 'PAUSED' | 'CANCELLED';
  amount: string | number;
  txn_date?: string;
}

export interface ZScoreRow {
  id: number;
  txn_date: string;
  amount: string | number;
  rolling_avg: string | number;
  z_score: string | number;
}

export interface SummaryRow {
  user_id: string;
  month_start: string;
  total_spending: string | number;
  transaction_count: number;
}
