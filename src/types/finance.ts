export type TransactionType = 'income' | 'expense';

export type NavTab =
  | 'dashboard'
  | 'transactions'
  | 'budgets'
  | 'reports'
  | 'categories'
  | 'settings';

export type ThemeMode = 'light' | 'dark';

export type CategoryIconName =
  | 'utensils'
  | 'zap'
  | 'car'
  | 'gamepad'
  | 'wallet'
  | 'shopping-bag'
  | 'heart-pulse'
  | 'trending-up'
  | 'gift'
  | 'home'
  | 'graduation-cap'
  | 'briefcase'
  | 'coffee'
  | 'plane'
  | 'tag';

export interface Category {
  id: string;
  name: string;
  type: TransactionType;
  color: string;
  icon: CategoryIconName;
  isDefault?: boolean;
}

export interface Transaction {
  id: string;
  amount: number; // Positive integer in IDR
  type: TransactionType;
  categoryId: string;
  date: string; // YYYY-MM-DD
  note: string;
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
}

export interface Budget {
  id: string;
  categoryId: string;
  limit: number; // Monthly limit in IDR
  updatedAt: string;
}

export interface AppSettings {
  theme: ThemeMode;
  seeded: boolean;
  lastBackupAt?: string;
}

export interface BackupPayload {
  app: 'DompetKu';
  version: number;
  exportedAt: string;
  categories: Category[];
  transactions: Transaction[];
  budgets: Budget[];
}

export interface BudgetAlert {
  categoryId: string;
  categoryName: string;
  spent: number;
  limit: number;
  percentage: number;
  status: 'warning' | 'exceeded';
}
