import React, { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Download, PiggyBank, TrendingDown, TrendingUp } from 'lucide-react';
import { useFinanceStore } from '../hooks/useFinanceStore';
import {
  formatCompactIDR,
  formatIDR,
  formatMonthLabel,
  getMonthKey,
  getRecentMonthKeys,
} from '../utils/formatters';
import { CategoryIcon } from '../components/common/CategoryIcon';

export const ReportsPage: React.FC = () => {
  const {
    transactions,
    categories,
    selectedMonth,
    setSelectedMonth,
    theme,
    exportCSV,
  } = useFinanceStore();

  const isDark = theme === 'dark';

  const availableMonths = useMemo(() => {
    const set = new Set<string>(getRecentMonthKeys(6));
    for (const tx of transactions) {
      set.add(getMonthKey(tx.date));
    }
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [transactions]);

  const monthlyBarData = useMemo(() => {
    const keys = getRecentMonthKeys(6, selectedMonth);
    const map = new Map<string, { income: number; expense: number }>();
    for (const k of keys) map.set(k, { income: 0, expense: 0 });

    for (const tx of transactions) {
      const mk = getMonthKey(tx.date);
      const entry = map.get(mk);
      if (!entry) continue;
      if (tx.type === 'income') entry.income += tx.amount;
      else entry.expense += tx.amount;
    }

    return keys.map((k) => {
      const val = map.get(k) || { income: 0, expense: 0 };
      return {
        label: formatMonthLabel(k, true),
        Pemasukan: val.income,
        Pengeluaran: val.expense,
      };
    });
  }, [selectedMonth, transactions]);

  const monthStats = useMemo(() => {
    let income = 0;
    let expense = 0;
    const catTotals = new Map<string, number>();

    for (const tx of transactions) {
      if (getMonthKey(tx.date) !== selectedMonth) continue;
      if (tx.type === 'income') {
        income += tx.amount;
      } else {
        expense += tx.amount;
        catTotals.set(
          tx.categoryId,
          (catTotals.get(tx.categoryId) || 0) + tx.amount
        );
      }
    }

    const savings = income - expense;
    const savingsRate = income > 0 ? Math.round((savings / income) * 100) : 0;

    const catMap = new Map(categories.map((c) => [c.id, c]));
    const breakdown = Array.from(catTotals.entries())
      .map(([catId, amount]) => {
        const cat = catMap.get(catId);
        return {
          id: catId,
          name: cat?.name || 'Lainnya',
          color: cat?.color || '#64748B',
          icon: cat?.icon || 'tag',
          amount,
          pct: expense > 0 ? Math.round((amount / expense) * 100) : 0,
        };
      })
      .sort((a, b) => b.amount - a.amount);

    return { income, expense, savings, savingsRate, breakdown };
  }, [categories, selectedMonth, transactions]);

  const axisColor = isDark ? '#94A3B8' : '#64748B';
  const gridColor = isDark ? '#334155' : '#E2E8F0';

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
            Laporan Keuangan
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Analisis arus kas, rasio tabungan, dan rincian pengeluaran per kategori.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-800 dark:text-white"
            aria-label="Pilih bulan laporan"
          >
            {availableMonths.map((mk) => (
              <option key={mk} value={mk}>
                {formatMonthLabel(mk)}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => exportCSV()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-slate-700 hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
          >
            <Download size={15} />
            <span className="hidden sm:inline">Unduh CSV</span>
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 p-5 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase text-slate-400">
              Pemasukan {formatMonthLabel(selectedMonth, true)}
            </p>
            <p className="mt-1.5 text-xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
              {formatIDR(monthStats.income)}
            </p>
          </div>
          <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
            <TrendingUp size={20} />
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 p-5 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase text-slate-400">
              Pengeluaran {formatMonthLabel(selectedMonth, true)}
            </p>
            <p className="mt-1.5 text-xl font-bold text-red-600 dark:text-red-400 tabular-nums">
              {formatIDR(monthStats.expense)}
            </p>
          </div>
          <div className="p-2.5 rounded-xl bg-red-50 dark:bg-red-500/15 text-red-600 dark:text-red-400">
            <TrendingDown size={20} />
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 p-5 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase text-slate-400">
              Rasio Tabungan (Surplus)
            </p>
            <p className="mt-1.5 text-xl font-bold text-blue-600 dark:text-blue-400 tabular-nums">
              {monthStats.savingsRate}% ({formatIDR(monthStats.savings, true)})
            </p>
          </div>
          <div className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400">
            <PiggyBank size={20} />
          </div>
        </div>
      </div>

      {/* Bar Chart 6 Bulan */}
      <div className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 p-5 shadow-sm">
        <h2 className="text-base font-bold text-slate-900 dark:text-white mb-1">
          Perbandingan Pemasukan vs Pengeluaran
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
          Tren 6 bulan hingga {formatMonthLabel(selectedMonth)}
        </p>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={monthlyBarData}
              margin={{ top: 8, right: 8, left: -10, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: axisColor, fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tickFormatter={(v: number) => formatCompactIDR(v)}
                tick={{ fill: axisColor, fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={74}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
                  borderColor: isDark ? '#334155' : '#E2E8F0',
                  borderRadius: '12px',
                  fontSize: '12px',
                  color: isDark ? '#F8FAFC' : '#0F172A',
                }}
                formatter={(value: number, name: string) => [formatIDR(value), name]}
              />
              <Bar dataKey="Pemasukan" fill="#10B981" radius={[6, 6, 0, 0]} />
              <Bar dataKey="Pengeluaran" fill="#EF4444" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Rincian Pengeluaran per Kategori */}
      <div className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 p-5 shadow-sm">
        <h2 className="text-base font-bold text-slate-900 dark:text-white mb-4">
          Rincian Pengeluaran — {formatMonthLabel(selectedMonth)}
        </h2>
        {monthStats.breakdown.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
            Tidak ada pengeluaran tercatat pada bulan ini.
          </p>
        ) : (
          <div className="space-y-3.5">
            {monthStats.breakdown.map((row) => (
              <div key={row.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-white"
                      style={{ backgroundColor: row.color }}
                    >
                      <CategoryIcon name={row.icon} size={14} />
                    </span>
                    <span className="font-semibold text-slate-800 dark:text-slate-100">
                      {row.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 tabular-nums">
                    <span className="font-bold text-slate-900 dark:text-white">
                      {formatIDR(row.amount)}
                    </span>
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 w-9 text-right">
                      {row.pct}%
                    </span>
                  </div>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${row.pct}%`,
                      backgroundColor: row.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
