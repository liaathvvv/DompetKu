import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  BackupPayload,
  Budget,
  BudgetAlert,
  Category,
  NavTab,
  ThemeMode,
  Transaction,
} from '../types/finance';
import {
  getLastBackupAt,
  getSavedTheme,
  initializeAndLoadStore,
  removeBudget,
  removeCategory,
  removeTransaction,
  replaceAllData,
  saveBudget,
  saveCategory,
  saveTheme,
  saveTransaction,
  setLastBackupAt,
} from '../db/storage';
import { createSeedBudgets, createSeedTransactions } from '../db/seedData';
import { DEFAULT_CATEGORIES } from '../utils/constants';
import {
  downloadFile,
  generateTransactionsCSV,
  getCurrentMonthKey,
  getMonthKey,
  getTodayDateString,
} from '../utils/formatters';

export interface ToastMessage {
  id: string;
  text: string;
  variant: 'success' | 'error' | 'info';
}

interface FinanceContextValue {
  isLoading: boolean;
  categories: Category[];
  transactions: Transaction[];
  budgets: Budget[];
  theme: ThemeMode;
  activeTab: NavTab;
  selectedMonth: string;
  searchQuery: string;
  lastBackupAt: string | null;
  budgetAlerts: BudgetAlert[];
  toasts: ToastMessage[];
  setActiveTab: (tab: NavTab) => void;
  setSelectedMonth: (month: string) => void;
  setSearchQuery: (query: string) => void;
  toggleTheme: () => void;
  showToast: (text: string, variant?: ToastMessage['variant']) => void;
  dismissToast: (id: string) => void;
  addTransaction: (
    data: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>
  ) => Promise<void>;
  updateTransaction: (
    id: string,
    data: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>
  ) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  upsertBudget: (categoryId: string, limit: number) => Promise<void>;
  deleteBudget: (id: string) => Promise<void>;
  addCategory: (data: Omit<Category, 'id'>) => Promise<Category>;
  updateCategory: (id: string, data: Omit<Category, 'id'>) => Promise<void>;
  deleteCategory: (id: string) => Promise<boolean>;
  exportCSV: (filteredTransactions?: Transaction[]) => void;
  exportJSON: () => void;
  importJSON: (
    jsonText: string,
    mode: 'replace' | 'merge'
  ) => Promise<{ count: number }>;
  resetToSampleData: () => Promise<void>;
  clearAllData: () => Promise<void>;
}

const FinanceContext = createContext<FinanceContextValue | null>(null);

function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export const FinanceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [categories, setCategories] = useState<Category[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [theme, setTheme] = useState<ThemeMode>(getSavedTheme);
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [selectedMonth, setSelectedMonth] = useState<string>(getCurrentMonthKey);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [lastBackupAt, setLastBackupState] = useState<string | null>(getLastBackupAt);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback(
    (text: string, variant: ToastMessage['variant'] = 'success') => {
      const id = generateId('toast');
      setToasts((prev) => [...prev, { id, text, variant }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3500);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    let mounted = true;
    initializeAndLoadStore()
      .then((data) => {
        if (!mounted) return;
        setCategories(data.categories);
        setTransactions(data.transactions);
        setBudgets(data.budgets);
      })
      .finally(() => {
        if (mounted) setIsLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const addTransaction = useCallback(
    async (data: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>) => {
      const now = new Date().toISOString();
      const item: Transaction = {
        ...data,
        id: generateId('tx'),
        createdAt: now,
        updatedAt: now,
      };
      await saveTransaction(item);
      setTransactions((prev) => [item, ...prev]);
      showToast('Transaksi berhasil disimpan');
    },
    [showToast]
  );

  const updateTransaction = useCallback(
    async (id: string, data: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>) => {
      const existing = transactions.find((t) => t.id === id);
      const now = new Date().toISOString();
      const updated: Transaction = {
        ...data,
        id,
        createdAt: existing?.createdAt || now,
        updatedAt: now,
      };
      await saveTransaction(updated);
      setTransactions((prev) => prev.map((t) => (t.id === id ? updated : t)));
      showToast('Transaksi berhasil diperbarui');
    },
    [transactions, showToast]
  );

  const deleteTransaction = useCallback(
    async (id: string) => {
      await removeTransaction(id);
      setTransactions((prev) => prev.filter((t) => t.id !== id));
      showToast('Transaksi dihapus', 'info');
    },
    [showToast]
  );

  const upsertBudget = useCallback(
    async (categoryId: string, limit: number) => {
      const existing = budgets.find((b) => b.categoryId === categoryId);
      const budget: Budget = {
        id: existing?.id || generateId('budget'),
        categoryId,
        limit,
        updatedAt: new Date().toISOString(),
      };
      await saveBudget(budget);
      setBudgets((prev) => {
        const has = prev.some((b) => b.categoryId === categoryId);
        return has
          ? prev.map((b) => (b.categoryId === categoryId ? budget : b))
          : [...prev, budget];
      });
      showToast('Anggaran kategori disimpan');
    },
    [budgets, showToast]
  );

  const deleteBudget = useCallback(
    async (id: string) => {
      await removeBudget(id);
      setBudgets((prev) => prev.filter((b) => b.id !== id));
      showToast('Anggaran dihapus', 'info');
    },
    [showToast]
  );

  const addCategory = useCallback(
    async (data: Omit<Category, 'id'>): Promise<Category> => {
      const cat: Category = {
        ...data,
        id: generateId('cat'),
        isDefault: false,
      };
      await saveCategory(cat);
      setCategories((prev) => [...prev, cat]);
      showToast(`Kategori "${cat.name}" ditambahkan`);
      return cat;
    },
    [showToast]
  );

  const updateCategory = useCallback(
    async (id: string, data: Omit<Category, 'id'>) => {
      const existing = categories.find((c) => c.id === id);
      const updated: Category = {
        ...data,
        id,
        isDefault: existing?.isDefault,
      };
      await saveCategory(updated);
      setCategories((prev) => prev.map((c) => (c.id === id ? updated : c)));
      showToast('Kategori diperbarui');
    },
    [categories, showToast]
  );

  const deleteCategory = useCallback(
    async (id: string): Promise<boolean> => {
      const inUse = transactions.some((t) => t.categoryId === id);
      if (inUse) {
        showToast(
          'Kategori tidak dapat dihapus karena masih digunakan oleh transaksi',
          'error'
        );
        return false;
      }
      const linkedBudget = budgets.find((b) => b.categoryId === id);
      if (linkedBudget) {
        await removeBudget(linkedBudget.id);
        setBudgets((prev) => prev.filter((b) => b.id !== linkedBudget.id));
      }
      await removeCategory(id);
      setCategories((prev) => prev.filter((c) => c.id !== id));
      showToast('Kategori dihapus', 'info');
      return true;
    },
    [budgets, showToast, transactions]
  );

  const exportCSV = useCallback(
    (filteredTransactions?: Transaction[]) => {
      const target = filteredTransactions || transactions;
      const csv = generateTransactionsCSV(target, categories);
      const filename = `dompetku-transaksi-${getTodayDateString()}.csv`;
      downloadFile(csv, filename, 'text/csv;charset=utf-8;');
      showToast(`${target.length} transaksi diekspor ke CSV`);
    },
    [categories, showToast, transactions]
  );

  const exportJSON = useCallback(() => {
    const now = new Date().toISOString();
    const payload: BackupPayload = {
      app: 'DompetKu',
      version: 1,
      exportedAt: now,
      categories,
      transactions,
      budgets,
    };
    const filename = `dompetku-backup-${getTodayDateString()}.json`;
    downloadFile(JSON.stringify(payload, null, 2), filename, 'application/json');
    setLastBackupAt(now);
    setLastBackupState(now);
    showToast('Backup JSON berhasil diunduh');
  }, [budgets, categories, showToast, transactions]);

  const importJSON = useCallback(
    async (jsonText: string, mode: 'replace' | 'merge'): Promise<{ count: number }> => {
      let parsed: Partial<BackupPayload>;
      try {
        parsed = JSON.parse(jsonText) as Partial<BackupPayload>;
      } catch {
        throw new Error('Format file JSON tidak valid.');
      }

      if (
        !Array.isArray(parsed.transactions) ||
        !Array.isArray(parsed.categories)
      ) {
        throw new Error(
          'Struktur backup tidak dikenali. Pastikan file berasal dari DompetKu.'
        );
      }

      const validCategories = parsed.categories.filter(
        (c) => c && typeof c.id === 'string' && typeof c.name === 'string'
      );
      const validTransactions = parsed.transactions.filter(
        (t) =>
          t &&
          typeof t.id === 'string' &&
          typeof t.amount === 'number' &&
          (t.type === 'income' || t.type === 'expense') &&
          typeof t.date === 'string'
      );
      const validBudgets = Array.isArray(parsed.budgets)
        ? parsed.budgets.filter(
            (b) => b && typeof b.id === 'string' && typeof b.limit === 'number'
          )
        : [];

      if (mode === 'replace') {
        const nextCats = validCategories.length > 0 ? validCategories : DEFAULT_CATEGORIES;
        await replaceAllData({
          categories: nextCats,
          transactions: validTransactions,
          budgets: validBudgets,
        });
        setCategories(nextCats);
        setTransactions(validTransactions);
        setBudgets(validBudgets);
        showToast(`${validTransactions.length} transaksi berhasil dipulihkan`);
        return { count: validTransactions.length };
      }

      // Merge mode
      const catMap = new Map(categories.map((c) => [c.id, c]));
      for (const c of validCategories) {
        if (!catMap.has(c.id)) catMap.set(c.id, c);
      }
      const txMap = new Map(transactions.map((t) => [t.id, t]));
      for (const t of validTransactions) {
        txMap.set(t.id, t);
      }
      const budgetMap = new Map(budgets.map((b) => [b.categoryId, b]));
      for (const b of validBudgets) {
        if (!budgetMap.has(b.categoryId)) budgetMap.set(b.categoryId, b);
      }

      const mergedCats = Array.from(catMap.values());
      const mergedTxs = Array.from(txMap.values());
      const mergedBudgets = Array.from(budgetMap.values());

      await replaceAllData({
        categories: mergedCats,
        transactions: mergedTxs,
        budgets: mergedBudgets,
      });
      setCategories(mergedCats);
      setTransactions(mergedTxs);
      setBudgets(mergedBudgets);
      showToast(`${validTransactions.length} transaksi berhasil digabungkan`);
      return { count: validTransactions.length };
    },
    [budgets, categories, showToast, transactions]
  );

  const resetToSampleData = useCallback(async () => {
    const sampleCats = DEFAULT_CATEGORIES;
    const sampleTxs = createSeedTransactions();
    const sampleBudgets = createSeedBudgets();
    await replaceAllData({
      categories: sampleCats,
      transactions: sampleTxs,
      budgets: sampleBudgets,
    });
    setCategories(sampleCats);
    setTransactions(sampleTxs);
    setBudgets(sampleBudgets);
    setSelectedMonth(getCurrentMonthKey());
    showToast('Data contoh berhasil dipulihkan');
  }, [showToast]);

  const clearAllData = useCallback(async () => {
    await replaceAllData({
      categories: DEFAULT_CATEGORIES,
      transactions: [],
      budgets: [],
    });
    setCategories(DEFAULT_CATEGORIES);
    setTransactions([]);
    setBudgets([]);
    showToast('Seluruh transaksi & anggaran telah dihapus', 'info');
  }, [showToast]);

  const budgetAlerts = useMemo<BudgetAlert[]>(() => {
    const currentMonth = getCurrentMonthKey();
    const spentByCategory = new Map<string, number>();

    for (const tx of transactions) {
      if (tx.type === 'expense' && getMonthKey(tx.date) === currentMonth) {
        spentByCategory.set(
          tx.categoryId,
          (spentByCategory.get(tx.categoryId) || 0) + tx.amount
        );
      }
    }

    const catMap = new Map(categories.map((c) => [c.id, c]));
    const alerts: BudgetAlert[] = [];

    for (const b of budgets) {
      if (b.limit <= 0) continue;
      const spent = spentByCategory.get(b.categoryId) || 0;
      const pct = Math.round((spent / b.limit) * 100);
      if (pct >= 75) {
        alerts.push({
          categoryId: b.categoryId,
          categoryName: catMap.get(b.categoryId)?.name || 'Kategori',
          spent,
          limit: b.limit,
          percentage: pct,
          status: pct >= 100 ? 'exceeded' : 'warning',
        });
      }
    }

    return alerts.sort((a, b) => b.percentage - a.percentage);
  }, [budgets, categories, transactions]);

  const value: FinanceContextValue = {
    isLoading,
    categories,
    transactions,
    budgets,
    theme,
    activeTab,
    selectedMonth,
    searchQuery,
    lastBackupAt,
    budgetAlerts,
    toasts,
    setActiveTab,
    setSelectedMonth,
    setSearchQuery,
    toggleTheme,
    showToast,
    dismissToast,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    upsertBudget,
    deleteBudget,
    addCategory,
    updateCategory,
    deleteCategory,
    exportCSV,
    exportJSON,
    importJSON,
    resetToSampleData,
    clearAllData,
  };

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
};

export function useFinanceStore(): FinanceContextValue {
  const ctx = useContext(FinanceContext);
  if (!ctx) {
    throw new Error('useFinanceStore must be used inside FinanceProvider');
  }
  return ctx;
}
