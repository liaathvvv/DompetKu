import React, { useMemo, useState } from 'react';
import { Download, Edit3, Plus, Trash2 } from 'lucide-react';
import { Transaction, TransactionType } from '../types/finance';
import { useFinanceStore } from '../hooks/useFinanceStore';
import { formatDateID, formatIDR, getMonthKey } from '../utils/formatters';
import { CategoryIcon } from '../components/common/CategoryIcon';
import { TransactionFilters } from '../components/transactions/TransactionFilters';
import { ConfirmModal } from '../components/common/ConfirmModal';

interface TransactionsPageProps {
  onAddTransaction: () => void;
  onEditTransaction: (tx: Transaction) => void;
}

export const TransactionsPage: React.FC<TransactionsPageProps> = ({
  onAddTransaction,
  onEditTransaction,
}) => {
  const {
    transactions,
    categories,
    searchQuery,
    setSearchQuery,
    deleteTransaction,
    exportCSV,
  } = useFinanceStore();

  const [monthFilter, setMonthFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | TransactionType>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [deleteTarget, setDeleteTarget] = useState<Transaction | null>(null);

  const catMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c])),
    [categories]
  );

  const availableMonths = useMemo(() => {
    const set = new Set<string>();
    for (const tx of transactions) {
      set.add(getMonthKey(tx.date));
    }
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [transactions]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...transactions]
      .filter((tx) => {
        if (monthFilter !== 'all' && getMonthKey(tx.date) !== monthFilter) {
          return false;
        }
        if (typeFilter !== 'all' && tx.type !== typeFilter) {
          return false;
        }
        if (categoryFilter !== 'all' && tx.categoryId !== categoryFilter) {
          return false;
        }
        if (q) {
          const catName = catMap.get(tx.categoryId)?.name.toLowerCase() || '';
          const note = tx.note.toLowerCase();
          if (!note.includes(q) && !catName.includes(q)) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) => {
        const cmp = b.date.localeCompare(a.date);
        if (cmp !== 0) return cmp;
        return b.createdAt.localeCompare(a.createdAt);
      });
  }, [catMap, categoryFilter, monthFilter, searchQuery, transactions, typeFilter]);

  const summary = useMemo(() => {
    let income = 0;
    let expense = 0;
    for (const tx of filtered) {
      if (tx.type === 'income') income += tx.amount;
      else expense += tx.amount;
    }
    return { income, expense, net: income - expense };
  }, [filtered]);

  const handleReset = () => {
    setSearchQuery('');
    setMonthFilter('all');
    setTypeFilter('all');
    setCategoryFilter('all');
  };

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
            Riwayat Transaksi
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Menampilkan {filtered.length} dari {transactions.length} total transaksi.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => exportCSV(filtered)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
          >
            <Download size={15} />
            <span>Ekspor CSV</span>
          </button>
          <button
            type="button"
            onClick={onAddTransaction}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs sm:text-sm font-semibold shadow-sm transition-colors cursor-pointer"
          >
            <Plus size={16} />
            <span>Tambah</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <TransactionFilters
        search={searchQuery}
        onSearchChange={setSearchQuery}
        monthFilter={monthFilter}
        onMonthFilterChange={setMonthFilter}
        typeFilter={typeFilter}
        onTypeFilterChange={setTypeFilter}
        categoryFilter={categoryFilter}
        onCategoryFilterChange={setCategoryFilter}
        availableMonths={availableMonths}
        categories={categories}
        onReset={handleReset}
      />

      {/* Filtered Totals */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 p-3.5 shadow-xs">
          <p className="text-[11px] font-semibold uppercase text-slate-400">Pemasukan</p>
          <p className="mt-1 text-sm sm:text-base font-bold text-emerald-600 dark:text-emerald-400 tabular-nums truncate">
            {formatIDR(summary.income)}
          </p>
        </div>
        <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 p-3.5 shadow-xs">
          <p className="text-[11px] font-semibold uppercase text-slate-400">Pengeluaran</p>
          <p className="mt-1 text-sm sm:text-base font-bold text-red-600 dark:text-red-400 tabular-nums truncate">
            {formatIDR(summary.expense)}
          </p>
        </div>
        <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 p-3.5 shadow-xs">
          <p className="text-[11px] font-semibold uppercase text-slate-400">Selisih</p>
          <p
            className={`mt-1 text-sm sm:text-base font-bold tabular-nums truncate ${
              summary.net >= 0
                ? 'text-blue-600 dark:text-blue-400'
                : 'text-red-600 dark:text-red-400'
            }`}
          >
            {formatIDR(summary.net, true)}
          </p>
        </div>
      </div>

      {/* Transaction List / Table */}
      <div className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 shadow-sm overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-14 px-6 text-center text-sm text-slate-500 dark:text-slate-400">
            Tidak ada transaksi yang cocok dengan filter saat ini.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-700/70">
            {filtered.map((tx) => {
              const cat = catMap.get(tx.categoryId);
              const isIncome = tx.type === 'income';
              return (
                <div
                  key={tx.id}
                  className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50/80 dark:hover:bg-slate-700/30 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0"
                      style={{ backgroundColor: cat?.color || '#64748B' }}
                    >
                      <CategoryIcon name={cat?.icon || 'tag'} size={18} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                        {tx.note || cat?.name || 'Transaksi'}
                      </p>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        <span className="font-medium text-slate-600 dark:text-slate-300">
                          {cat?.name || 'Lainnya'}
                        </span>
                        <span>•</span>
                        <span>{formatDateID(tx.date)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      <p
                        className={`text-sm font-bold tabular-nums ${
                          isIncome
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-red-600 dark:text-red-400'
                        }`}
                      >
                        {isIncome ? '+' : '-'}
                        {formatIDR(tx.amount)}
                      </p>
                      <span
                        className={`inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                          isIncome
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                            : 'bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-300'
                        }`}
                      >
                        {isIncome ? 'Pemasukan' : 'Pengeluaran'}
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onEditTransaction(tx)}
                        className="p-2 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-500/15 dark:hover:text-blue-400 transition-colors cursor-pointer"
                        aria-label="Edit transaksi"
                      >
                        <Edit3 size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(tx)}
                        className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/15 dark:hover:text-red-400 transition-colors cursor-pointer"
                        aria-label="Hapus transaksi"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus Transaksi?"
        description={`Anda yakin ingin menghapus transaksi "${
          deleteTarget?.note || 'ini'
        }" sebesar ${deleteTarget ? formatIDR(deleteTarget.amount) : ''}?`}
        confirmLabel="Ya, Hapus"
        danger
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (deleteTarget) {
            await deleteTransaction(deleteTarget.id);
            setDeleteTarget(null);
          }
        }}
      />
    </div>
  );
};
