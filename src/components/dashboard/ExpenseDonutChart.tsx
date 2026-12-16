import React, { useMemo } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { Category, Transaction } from '../../types/finance';
import { formatIDR, formatMonthLabel, getMonthKey } from '../../utils/formatters';

interface ExpenseDonutChartProps {
  transactions: Transaction[];
  categories: Category[];
  selectedMonth: string;
  isDark: boolean;
}

export const ExpenseDonutChart: React.FC<ExpenseDonutChartProps> = ({
  transactions,
  categories,
  selectedMonth,
  isDark,
}) => {
  const { slices, totalExpense } = useMemo(() => {
    const catMap = new Map(categories.map((c) => [c.id, c]));
    const totals = new Map<string, number>();

    for (const tx of transactions) {
      if (tx.type === 'expense' && getMonthKey(tx.date) === selectedMonth) {
        totals.set(tx.categoryId, (totals.get(tx.categoryId) || 0) + tx.amount);
      }
    }

    const total = Array.from(totals.values()).reduce((sum, n) => sum + n, 0);

    const list = Array.from(totals.entries())
      .map(([catId, amount]) => {
        const cat = catMap.get(catId);
        return {
          id: catId,
          name: cat?.name || 'Lainnya',
          color: cat?.color || '#64748B',
          value: amount,
          percentage: total > 0 ? Math.round((amount / total) * 100) : 0,
        };
      })
      .sort((a, b) => b.value - a.value);

    return { slices: list, totalExpense: total };
  }, [categories, selectedMonth, transactions]);

  return (
    <div className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 p-5 shadow-sm flex flex-col">
      <div className="mb-4">
        <h3 className="text-base font-bold text-slate-900 dark:text-white">
          Pengeluaran per Kategori
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Distribusi belanja bulan {formatMonthLabel(selectedMonth)}
        </p>
      </div>

      {slices.length === 0 ? (
        <div className="flex-1 min-h-[240px] flex flex-col items-center justify-center text-center text-sm text-slate-500 dark:text-slate-400">
          Belum ada pengeluaran pada bulan ini.
        </div>
      ) : (
        <div className="flex-1 flex flex-col sm:flex-row items-center gap-4">
          <div className="relative w-48 h-48 shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={slices}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={56}
                  outerRadius={82}
                  paddingAngle={3}
                  stroke="none"
                >
                  {slices.map((entry) => (
                    <Cell key={entry.id} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
                    borderColor: isDark ? '#334155' : '#E2E8F0',
                    borderRadius: '12px',
                    fontSize: '12px',
                    color: isDark ? '#F8FAFC' : '#0F172A',
                  }}
                  formatter={(value: number) => formatIDR(value)}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none px-4 text-center">
              <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                Total
              </span>
              <span className="text-xs font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                {formatIDR(totalExpense)}
              </span>
            </div>
          </div>

          {/* Legend */}
          <div className="flex-1 w-full space-y-2.5 max-h-56 overflow-y-auto pr-1">
            {slices.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-2 text-xs"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-3 h-3 rounded-full shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="truncate font-medium text-slate-700 dark:text-slate-200">
                    {item.name}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0 tabular-nums">
                  <span className="text-slate-500 dark:text-slate-400">
                    {formatIDR(item.value)}
                  </span>
                  <span className="font-bold text-slate-900 dark:text-white w-9 text-right">
                    {item.percentage}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
