import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { Budget, Category, ThemeMode, Transaction } from '../types/finance';
import { DEFAULT_CATEGORIES } from '../utils/constants';
import { createSeedBudgets, createSeedTransactions } from './seedData';

interface DompetKuDB extends DBSchema {
  transactions: {
    key: string;
    value: Transaction;
    indexes: { 'by-date': string; 'by-category': string };
  };
  categories: {
    key: string;
    value: Category;
  };
  budgets: {
    key: string;
    value: Budget;
    indexes: { 'by-category': string };
  };
  meta: {
    key: string;
    value: { key: string; value: unknown };
  };
}

const DB_NAME = 'dompetku-db';
const DB_VERSION = 1;
const THEME_KEY = 'dompetku_theme';
const LAST_BACKUP_KEY = 'dompetku_last_backup';
const FALLBACK_KEY = 'dompetku_fallback_store';

let dbPromise: Promise<IDBPDatabase<DompetKuDB>> | null = null;

async function getDB(): Promise<IDBPDatabase<DompetKuDB> | null> {
  if (typeof indexedDB === 'undefined') return null;
  if (!dbPromise) {
    dbPromise = openDB<DompetKuDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('transactions')) {
          const txStore = db.createObjectStore('transactions', { keyPath: 'id' });
          txStore.createIndex('by-date', 'date');
          txStore.createIndex('by-category', 'categoryId');
        }
        if (!db.objectStoreNames.contains('categories')) {
          db.createObjectStore('categories', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('budgets')) {
          const bStore = db.createObjectStore('budgets', { keyPath: 'id' });
          bStore.createIndex('by-category', 'categoryId');
        }
        if (!db.objectStoreNames.contains('meta')) {
          db.createObjectStore('meta', { keyPath: 'key' });
        }
      },
    });
  }
  try {
    return await dbPromise;
  } catch {
    return null;
  }
}

interface FallbackState {
  categories: Category[];
  transactions: Transaction[];
  budgets: Budget[];
  seeded: boolean;
}

function readFallback(): FallbackState {
  try {
    const raw = localStorage.getItem(FALLBACK_KEY);
    if (raw) return JSON.parse(raw) as FallbackState;
  } catch {
    // ignore
  }
  return {
    categories: DEFAULT_CATEGORIES,
    transactions: createSeedTransactions(),
    budgets: createSeedBudgets(),
    seeded: true,
  };
}

function writeFallback(state: FallbackState): void {
  try {
    localStorage.setItem(FALLBACK_KEY, JSON.stringify(state));
  } catch {
    // ignore quota error
  }
}

export interface LoadedStoreData {
  categories: Category[];
  transactions: Transaction[];
  budgets: Budget[];
}

export async function initializeAndLoadStore(): Promise<LoadedStoreData> {
  const db = await getDB();
  if (!db) {
    const fb = readFallback();
    writeFallback(fb);
    return {
      categories: fb.categories,
      transactions: fb.transactions,
      budgets: fb.budgets,
    };
  }

  const seededMeta = await db.get('meta', 'seeded');
  if (!seededMeta) {
    const seedCategories = DEFAULT_CATEGORIES;
    const seedTransactions = createSeedTransactions();
    const seedBudgets = createSeedBudgets();

    const tx = db.transaction(['categories', 'transactions', 'budgets', 'meta'], 'readwrite');
    for (const cat of seedCategories) {
      await tx.objectStore('categories').put(cat);
    }
    for (const t of seedTransactions) {
      await tx.objectStore('transactions').put(t);
    }
    for (const b of seedBudgets) {
      await tx.objectStore('budgets').put(b);
    }
    await tx.objectStore('meta').put({ key: 'seeded', value: true });
    await tx.done;

    return {
      categories: seedCategories,
      transactions: seedTransactions,
      budgets: seedBudgets,
    };
  }

  const [categories, transactions, budgets] = await Promise.all([
    db.getAll('categories'),
    db.getAll('transactions'),
    db.getAll('budgets'),
  ]);

  return {
    categories: categories.length > 0 ? categories : DEFAULT_CATEGORIES,
    transactions,
    budgets,
  };
}

export async function saveTransaction(item: Transaction): Promise<void> {
  const db = await getDB();
  if (!db) {
    const fb = readFallback();
    const idx = fb.transactions.findIndex((t) => t.id === item.id);
    if (idx >= 0) fb.transactions[idx] = item;
    else fb.transactions.push(item);
    writeFallback(fb);
    return;
  }
  await db.put('transactions', item);
}

export async function removeTransaction(id: string): Promise<void> {
  const db = await getDB();
  if (!db) {
    const fb = readFallback();
    fb.transactions = fb.transactions.filter((t) => t.id !== id);
    writeFallback(fb);
    return;
  }
  await db.delete('transactions', id);
}

export async function saveCategory(cat: Category): Promise<void> {
  const db = await getDB();
  if (!db) {
    const fb = readFallback();
    const idx = fb.categories.findIndex((c) => c.id === cat.id);
    if (idx >= 0) fb.categories[idx] = cat;
    else fb.categories.push(cat);
    writeFallback(fb);
    return;
  }
  await db.put('categories', cat);
}

export async function removeCategory(id: string): Promise<void> {
  const db = await getDB();
  if (!db) {
    const fb = readFallback();
    fb.categories = fb.categories.filter((c) => c.id !== id);
    fb.budgets = fb.budgets.filter((b) => b.categoryId !== id);
    writeFallback(fb);
    return;
  }
  await db.delete('categories', id);
}

export async function saveBudget(budget: Budget): Promise<void> {
  const db = await getDB();
  if (!db) {
    const fb = readFallback();
    const idx = fb.budgets.findIndex((b) => b.id === budget.id);
    if (idx >= 0) fb.budgets[idx] = budget;
    else fb.budgets.push(budget);
    writeFallback(fb);
    return;
  }
  await db.put('budgets', budget);
}

export async function removeBudget(id: string): Promise<void> {
  const db = await getDB();
  if (!db) {
    const fb = readFallback();
    fb.budgets = fb.budgets.filter((b) => b.id !== id);
    writeFallback(fb);
    return;
  }
  await db.delete('budgets', id);
}

export async function replaceAllData(data: LoadedStoreData): Promise<void> {
  const db = await getDB();
  if (!db) {
    writeFallback({
      categories: data.categories,
      transactions: data.transactions,
      budgets: data.budgets,
      seeded: true,
    });
    return;
  }

  const tx = db.transaction(['categories', 'transactions', 'budgets', 'meta'], 'readwrite');
  await tx.objectStore('categories').clear();
  await tx.objectStore('transactions').clear();
  await tx.objectStore('budgets').clear();

  for (const c of data.categories) {
    await tx.objectStore('categories').put(c);
  }
  for (const t of data.transactions) {
    await tx.objectStore('transactions').put(t);
  }
  for (const b of data.budgets) {
    await tx.objectStore('budgets').put(b);
  }
  await tx.objectStore('meta').put({ key: 'seeded', value: true });
  await tx.done;
}

export function getSavedTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch {
    // ignore
  }
  return 'light';
}

export function saveTheme(theme: ThemeMode): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // ignore
  }
}

export function getLastBackupAt(): string | null {
  try {
    return localStorage.getItem(LAST_BACKUP_KEY);
  } catch {
    return null;
  }
}

export function setLastBackupAt(isoDate: string): void {
  try {
    localStorage.setItem(LAST_BACKUP_KEY, isoDate);
  } catch {
    // ignore
  }
}
