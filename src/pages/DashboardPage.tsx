import React, { useMemo } from 'react';
import { Calendar } from 'lucide-react';
import { Transaction } from '../types/finance';
import { useFinanceStore } from '../hooks/useFinanceStore';
import { formatMonthLabel, getMonthKey, getRecentMonthKeys } from '../utils/formatters';
import { SummaryCards } from '../components/dashboard/SummaryCards';
import { MobileHeroCard } from '../components/dashboard/MobileHeroCard';
import { CashflowChart } from '../components/dashboard/CashflowChart';
import { ExpenseDonutChart } from '../components/dashboard/ExpenseDonutChart';
import { RecentTransactions } from '../components/dashboard/RecentTransactions';
import { BudgetProgressList } from '../components/dashboard/BudgetProgressList';

interface DashboardPageProps {
  onEditTransaction: (tx: Transaction) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  onEditTransaction,
}) => {
  const {
    transactions,
    categories,
    budgets,
    selectedMonth,
    setSelectedMonth,
    setActiveTab,
    theme,
  } = useFinanceStore();

  const isDark = theme === 'dark';

  const availableMonths = useMemo(() => {
    const set = new Set<string>(getRecentMonthKeys(6));
    for (const tx of transactions) {
      set.add(getMonthKey(tx.date));
    }
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [transactions]);

  const { totalBalance, monthlyIncome, monthlyExpense } = useMemo(() => {
    let totalIn = 0;
    let totalOut = 0;
    let mIn = 0;
    let mOut = 0;

    for (const tx of transactions) {
      if (tx.type === 'income') {
        totalIn += tx.amount;
        if (getMonthKey(tx.date) === selectedMonth) mIn += tx.amount;
      } else {
        totalOut += tx.amount;
        if (getMonthKey(tx.date) === selectedMonth) mOut += tx.amount;
      }
    }

    return {
      totalBalance: totalIn - totalOut,
      monthlyIncome: mIn,
      monthlyExpense: mOut,
    };
  }, [selectedMonth, transactions]);

  return (
    <div className="space-y-5">
      {/* Top Bar of Dashboard */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
            Ringkasan Keuangan
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Pantau arus kas, kategori pengeluaran, dan batas anggaran secara lokal.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 shadow-xs">
          <Calendar size={16} className="text-slate-400" />
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="bg-transparent text-sm font-semibold text-slate-800 dark:text-slate-100 focus:outline-none cursor-pointer"
            aria-label="Pilih bulan ringkasan"
          >
            {availableMonths.map((mk) => (
              <option key={mk} value={mk} className="bg-white dark:bg-slate-800">
                {formatMonthLabel(mk)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Row 1: Desktop Summary Cards & Mobile Dark Slate Hero Card */}
      <SummaryCards
        totalBalance={totalBalance}
        monthlyIncome={monthlyIncome}
        monthlyExpense={monthlyExpense}
        selectedMonth={selectedMonth}
      />

      <MobileHeroCard
        totalBalance={totalBalance}
        monthlyIncome={monthlyIncome}
        monthlyExpense={monthlyExpense}
        selectedMonth={selectedMonth}
      />

      {/* Mobile Order: Donut -> Recent Transactions -> Budget Progress -> Cashflow */}
      {/* Desktop Row 2 (2 Columns): Left = Cashflow, Right = Donut */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="order-2 lg:order-1">
          <CashflowChart
            transactions={transactions}
            selectedMonth={selectedMonth}
            isDark={isDark}
          />
        </div>
        <div className="order-1 lg:order-2">
          <ExpenseDonutChart
            transactions={transactions}
            categories={categories}
            selectedMonth={selectedMonth}
            isDark={isDark}
          />
        </div>
      </div>

      {/* Desktop Row 3 (2 Columns): Left = Recent Transactions, Right = Budget Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <RecentTransactions
          transactions={transactions}
          categories={categories}
          onViewAll={() => setActiveTab('transactions')}
          onEditTransaction={onEditTransaction}
        />
        <BudgetProgressList
          budgets={budgets}
          categories={categories}
          transactions={transactions}
          selectedMonth={selectedMonth}
          onManageBudgets={() => setActiveTab('budgets')}
        />
      </div>
    </div>
  );
};
