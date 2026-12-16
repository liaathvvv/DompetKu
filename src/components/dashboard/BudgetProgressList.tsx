import React, { useMemo } from 'react';
import { ArrowRight } from 'lucide-react';
import { Budget, Category, Transaction } from '../../types/finance';
import { formatIDR, formatMonthLabel, getMonthKey } from '../../utils/formatters';
import { CategoryIcon } from '../common/CategoryIcon';

interface BudgetProgressListProps {
  budgets: Budget[];
  categories: Category[];
  transactions: Transaction[];
  selectedMonth: string;
  onManageBudgets: () => void;
}

export const BudgetProgressList: React.FC<BudgetProgressListProps> = ({
  budgets,
  categories,
  transactions,
  selectedMonth,
  onManageBudgets,
}) => {
  const items = useMemo(() => {
    const catMap = new Map(categories.map((c) => [c.id, c]));
    const spentMap = new Map<string, number>();

    for (const tx of transactions) {
      if (tx.type === 'expense' && getMonthKey(tx.date) === selectedMonth) {
        spentMap.set(tx.categoryId, (spentMap.get(tx.categoryId) || 0) + tx.amount);
      }
    }

    return budgets
      .map((b) => {
        const cat = catMap.get(b.categoryId);
        const spent = spentMap.get(b.categoryId) || 0;
        const pct = b.limit > 0 ? Math.round((spent / b.limit) * 100) : 0;
        return {
          id: b.id,
          categoryName: cat?.name || 'Kategori',
          categoryColor: cat?.color || '#64748B',
          categoryIcon: cat?.icon || 'tag',
          spent,
          limit: b.limit,
          pct,
        };
      })
      .sort((a, b) => b.pct - a.pct);
  }, [budgets, categories, selectedMonth, transactions]);

  return (
    <div className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 p-5 shadow-sm flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Anggaran Kategori
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Pemakaian anggaran bulan {formatMonthLabel(selectedMonth, true)}
          </p>
        </div>
        <button
          type="button"
          onClick={onManageBudgets}
          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
        >
          <span>Atur Anggaran</span>
          <ArrowRight size={14} />
        </button>
      </div>

      {items.length === 0 ? (
        <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
          Belum ada batas anggaran bulanan yang diatur.
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((item) => {
            const barColor =
              item.pct >= 100
                ? 'bg-red-500'
                : item.pct >= 75
                  ? 'bg-amber-500'
                  : 'bg-emerald-500';

            const badgeClass =
              item.pct >= 100
                ? 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-500/15'
                : item.pct >= 75
                  ? 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/15'
                  : 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/15';

            return (
              <div key={item.id} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-white shrink-0"
                      style={{ backgroundColor: item.categoryColor }}
                    >
                      <CategoryIcon name={item.categoryIcon} size={14} />
                    </span>
                    <span className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate">
                      {item.categoryName}
                    </span>
                  </div>
                  <span
                    className={`text-xs font-bold px-2 py-0.5 rounded-full tabular-nums ${badgeClass}`}
                  >
                    {item.pct}%
                  </span>
                </div>

                <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                    style={{ width: `${Math.min(item.pct, 100)}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  <span>Terpakai: {formatIDR(item.spent)}</span>
                  <span>Batas: {formatIDR(item.limit)}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
