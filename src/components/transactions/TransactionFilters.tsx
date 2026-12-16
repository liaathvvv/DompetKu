import React from 'react';
import { RotateCcw, Search } from 'lucide-react';
import { Category, TransactionType } from '../../types/finance';
import { formatMonthLabel } from '../../utils/formatters';

interface TransactionFiltersProps {
  search: string;
  onSearchChange: (val: string) => void;
  monthFilter: string;
  onMonthFilterChange: (val: string) => void;
  typeFilter: 'all' | TransactionType;
  onTypeFilterChange: (val: 'all' | TransactionType) => void;
  categoryFilter: string;
  onCategoryFilterChange: (val: string) => void;
  availableMonths: string[];
  categories: Category[];
  onReset: () => void;
}

export const TransactionFilters: React.FC<TransactionFiltersProps> = ({
  search,
  onSearchChange,
  monthFilter,
  onMonthFilterChange,
  typeFilter,
  onTypeFilterChange,
  categoryFilter,
  onCategoryFilterChange,
  availableMonths,
  categories,
  onReset,
}) => {
  const hasFilters =
    search !== '' ||
    monthFilter !== 'all' ||
    typeFilter !== 'all' ||
    categoryFilter !== 'all';

  return (
    <div className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 p-4 shadow-sm space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Search */}
        <div className="relative">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari catatan atau kategori..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Bulan / Tahun */}
        <select
          value={monthFilter}
          onChange={(e) => onMonthFilterChange(e.target.value)}
          className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          aria-label="Filter bulan"
        >
          <option value="all">Semua Bulan</option>
          {availableMonths.map((mk) => (
            <option key={mk} value={mk}>
              {formatMonthLabel(mk)}
            </option>
          ))}
        </select>

        {/* Jenis Transaksi */}
        <select
          value={typeFilter}
          onChange={(e) =>
            onTypeFilterChange(e.target.value as 'all' | TransactionType)
          }
          className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          aria-label="Filter jenis transaksi"
        >
          <option value="all">Semua Jenis</option>
          <option value="income">Pemasukan</option>
          <option value="expense">Pengeluaran</option>
        </select>

        {/* Kategori */}
        <div className="flex items-center gap-2">
          <select
            value={categoryFilter}
            onChange={(e) => onCategoryFilterChange(e.target.value)}
            className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            aria-label="Filter kategori"
          >
            <option value="all">Semua Kategori</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>

          {hasFilters && (
            <button
              type="button"
              onClick={onReset}
              title="Reset Filter"
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
            >
              <RotateCcw size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
