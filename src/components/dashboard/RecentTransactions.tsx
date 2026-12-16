import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Category, Transaction } from '../../types/finance';
import { formatDateID, formatIDR } from '../../utils/formatters';
import { CategoryIcon } from '../common/CategoryIcon';

interface RecentTransactionsProps {
  transactions: Transaction[];
  categories: Category[];
  onViewAll: () => void;
  onEditTransaction: (tx: Transaction) => void;
}

export const RecentTransactions: React.FC<RecentTransactionsProps> = ({
  transactions,
  categories,
  onViewAll,
  onEditTransaction,
}) => {
  const catMap = new Map(categories.map((c) => [c.id, c]));

  const recent = [...transactions]
    .sort((a, b) => {
      const cmp = b.date.localeCompare(a.date);
      if (cmp !== 0) return cmp;
      return b.createdAt.localeCompare(a.createdAt);
    })
    .slice(0, 6);

  return (
    <div className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 p-5 shadow-sm flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Riwayat Transaksi Terakhir
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Klik transaksi untuk mengedit atau melihat detail
          </p>
        </div>
        <button
          type="button"
          onClick={onViewAll}
          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
        >
          <span>Lihat Semua</span>
          <ArrowRight size={14} />
        </button>
      </div>

      {recent.length === 0 ? (
        <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
          Belum ada transaksi yang tercatat.
        </div>
      ) : (
        <div className="divide-y divide-slate-100 dark:divide-slate-700/70">
          {recent.map((tx) => {
            const cat = catMap.get(tx.categoryId);
            const isIncome = tx.type === 'income';
            return (
              <button
                key={tx.id}
                type="button"
                onClick={() => onEditTransaction(tx)}
                className="w-full py-3 first:pt-1 last:pb-1 flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-700/40 rounded-xl px-2 -mx-2 transition-colors text-left cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-white"
                    style={{ backgroundColor: cat?.color || '#64748B' }}
                  >
                    <CategoryIcon name={cat?.icon || 'tag'} size={18} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {tx.note || cat?.name || 'Transaksi'}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      <span className="truncate">{cat?.name || 'Lainnya'}</span>
                      <span>•</span>
                      <span className="shrink-0">{formatDateID(tx.date)}</span>
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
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
                    className={`inline-block mt-0.5 text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                      isIncome
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                        : 'bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-300'
                    }`}
                  >
                    {isIncome ? 'Pemasukan' : 'Pengeluaran'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
