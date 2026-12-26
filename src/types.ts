export type TransactionType = 'income' | 'expense';

export type TabKey = 'overview' | 'transactions' | 'budgets' | 'settings';

export interface CategoryMeta {
  id: string;
  name: string;
  icon: string;
  color: string;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  category: string;
  note: string;
  date: string; // YYYY-MM-DD
}

export type BudgetMap = Record<string, number>;

export interface AppState {
  currency: string;
  transactions: Transaction[];
  budgets: BudgetMap;
}
