export interface User {
  id: string;
  email: string;
  full_name: string;
  created_at: Date;
}

export interface Category {
  id: number;
  user_id: string;
  name: string;
  category_type: 'EXPENSE' | 'INCOME';
  created_at: Date;
}

export interface Transaction {
  id: string;
  user_id: string;
  category_id: number;
  txn_type: 'ONE_TIME' | 'SUBSCRIPTION';
  amount: number;
  currency: string;
  txn_date: Date;
  note: string | null;
  created_at: Date;
}

export interface Subscription {
  transaction_id: string;
  provider_name: string;
  plan_name: string;
  status: 'TRIAL' | 'ACTIVE' | 'PAUSED' | 'CANCELLED';
  trial_end_date: Date | null;
  next_billing_date: Date | null;
  auto_kill: boolean;
  billing_cycle: 'MONTHLY' | 'YEARLY';
}

export interface AuditLog {
  id: number;
  actor_user_id: string | null;
  entity_name: string;
  entity_id: string;
  action: string;
  before_state: any | null;
  after_state: any | null;
  timestamp: Date;
}
