import React, { useMemo } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Transaction } from '../../types/finance';
import {
  formatCompactIDR,
  formatIDR,
  formatMonthLabel,
  getMonthKey,
  getRecentMonthKeys,
} from '../../utils/formatters';

interface CashflowChartProps {
  transactions: Transaction[];
  selectedMonth: string;
  isDark: boolean;
}

export const CashflowChart: React.FC<CashflowChartProps> = ({
  transactions,
  selectedMonth,
  isDark,
}) => {
  const data = useMemo(() => {
    const monthKeys = getRecentMonthKeys(6, selectedMonth);
    const map = new Map<string, { income: number; expense: number }>();
    for (const k of monthKeys) {
      map.set(k, { income: 0, expense: 0 });
    }

    for (const tx of transactions) {
      const mk = getMonthKey(tx.date);
      const entry = map.get(mk);
      if (!entry) continue;
      if (tx.type === 'income') entry.income += tx.amount;
      else entry.expense += tx.amount;
    }

    return monthKeys.map((k) => {
      const val = map.get(k) || { income: 0, expense: 0 };
      return {
        monthKey: k,
        label: formatMonthLabel(k, true),
        Pemasukan: val.income,
        Pengeluaran: val.expense,
      };
    });
  }, [selectedMonth, transactions]);

  const axisColor = isDark ? '#94A3B8' : '#64748B';
  const gridColor = isDark ? '#334155' : '#E2E8F0';

  return (
    <div className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 p-5 shadow-sm flex flex-col">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Arus Kas Bulanan
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Perbandingan pemasukan & pengeluaran 6 bulan terakhir
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs font-medium">
          <span className="flex items-center gap-1.5 text-slate-700 dark:text-slate-200">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            Pemasukan
          </span>
          <span className="flex items-center gap-1.5 text-slate-700 dark:text-slate-200">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
            Pengeluaran
          </span>
        </div>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
            <defs>
              <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10B981" stopOpacity={0.32} />
                <stop offset="95%" stopColor="#10B981" stopOpacity={0.02} />
              </linearGradient>
              <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#EF4444" stopOpacity={0.28} />
                <stop offset="95%" stopColor="#EF4444" stopOpacity={0.02} />
              </linearGradient>
            </defs>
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
              width={72}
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
            <Area
              type="monotone"
              dataKey="Pemasukan"
              stroke="#10B981"
              strokeWidth={2.5}
              fillOpacity={1}
              fill="url(#incomeGrad)"
            />
            <Area
              type="monotone"
              dataKey="Pengeluaran"
              stroke="#EF4444"
              strokeWidth={2.5}
              fillOpacity={1}
              fill="url(#expenseGrad)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
