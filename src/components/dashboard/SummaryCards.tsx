import React from 'react';
import { ArrowDownLeft, ArrowUpRight, Wallet } from 'lucide-react';
import { formatIDR, formatMonthLabel } from '../../utils/formatters';

interface SummaryCardsProps {
  totalBalance: number;
  monthlyIncome: number;
  monthlyExpense: number;
  selectedMonth: string;
}

export const SummaryCards: React.FC<SummaryCardsProps> = ({
  totalBalance,
  monthlyIncome,
  monthlyExpense,
  selectedMonth,
}) => {
  const monthLabel = formatMonthLabel(selectedMonth, true);
  const netMonth = monthlyIncome - monthlyExpense;

  return (
    <div className="hidden lg:grid grid-cols-3 gap-5">
      {/* Total Saldo */}
      <div className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 p-5 shadow-sm flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Total Saldo
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {formatIDR(totalBalance)}
          </p>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Arus kas {monthLabel}:{' '}
            <span
              className={`font-semibold tabular-nums ${
                netMonth >= 0
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-red-600 dark:text-red-400'
              }`}
            >
              {formatIDR(netMonth, true)}
            </span>
          </p>
        </div>
        <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400">
          <Wallet size={22} />
        </div>
      </div>

      {/* Pemasukan */}
      <div className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 p-5 shadow-sm flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Pemasukan ({monthLabel})
          </p>
          <p className="mt-2 text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
            {formatIDR(monthlyIncome)}
          </p>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Total dana masuk bulan ini
          </p>
        </div>
        <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
          <ArrowDownLeft size={22} />
        </div>
      </div>

      {/* Pengeluaran */}
      <div className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 p-5 shadow-sm flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Pengeluaran ({monthLabel})
          </p>
          <p className="mt-2 text-2xl font-bold text-red-600 dark:text-red-400 tabular-nums">
            {formatIDR(monthlyExpense)}
          </p>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Total belanja & tagihan bulan ini
          </p>
        </div>
        <div className="p-3 rounded-xl bg-red-50 dark:bg-red-500/15 text-red-600 dark:text-red-400">
          <ArrowUpRight size={22} />
        </div>
      </div>
    </div>
  );
};
