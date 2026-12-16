import React from 'react';
import { ArrowDownLeft, ArrowUpRight, Wallet } from 'lucide-react';
import { formatIDR, formatMonthLabel } from '../../utils/formatters';

interface MobileHeroCardProps {
  totalBalance: number;
  monthlyIncome: number;
  monthlyExpense: number;
  selectedMonth: string;
}

export const MobileHeroCard: React.FC<MobileHeroCardProps> = ({
  totalBalance,
  monthlyIncome,
  monthlyExpense,
  selectedMonth,
}) => {
  const monthLabel = formatMonthLabel(selectedMonth, true);

  return (
    <div className="lg:hidden rounded-2xl bg-gradient-to-br from-[#0F172A] to-[#1E293B] text-white p-5 shadow-lg border border-slate-800">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-slate-300 uppercase tracking-wider">
          Total Saldo
        </span>
        <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-200 border border-slate-700">
          <Wallet size={12} className="text-emerald-400" />
          {monthLabel}
        </span>
      </div>

      <p className="mt-2 text-3xl font-extrabold tracking-tight tabular-nums">
        {formatIDR(totalBalance)}
      </p>

      <div className="mt-5 pt-4 border-t border-slate-700/70 grid grid-cols-2 gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
            <ArrowDownLeft size={16} />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] text-slate-300">Pemasukan</p>
            <p className="text-sm font-bold text-emerald-400 truncate tabular-nums">
              {formatIDR(monthlyIncome)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-red-500/20 text-red-400 flex items-center justify-center shrink-0">
            <ArrowUpRight size={16} />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] text-slate-300">Pengeluaran</p>
            <p className="text-sm font-bold text-red-400 truncate tabular-nums">
              {formatIDR(monthlyExpense)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
