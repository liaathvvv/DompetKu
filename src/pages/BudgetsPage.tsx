import React, { useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Plus, Trash2 } from 'lucide-react';
import { useFinanceStore } from '../hooks/useFinanceStore';
import {
  formatIDR,
  formatMonthLabel,
  formatNominalInput,
  getMonthKey,
  getRecentMonthKeys,
  parseNominalInput,
} from '../utils/formatters';
import { CategoryIcon } from '../components/common/CategoryIcon';

export const BudgetsPage: React.FC = () => {
  const {
    categories,
    budgets,
    transactions,
    selectedMonth,
    setSelectedMonth,
    upsertBudget,
    deleteBudget,
  } = useFinanceStore();

  const expenseCategories = useMemo(
    () => categories.filter((c) => c.type === 'expense'),
    [categories]
  );

  const [categoryId, setCategoryId] = useState<string>(
    () => expenseCategories[0]?.id || ''
  );
  const [limitText, setLimitText] = useState<string>('');

  const availableMonths = useMemo(() => {
    const set = new Set<string>(getRecentMonthKeys(6));
    for (const tx of transactions) {
      set.add(getMonthKey(tx.date));
    }
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [transactions]);

  const spentByCategory = useMemo(() => {
    const map = new Map<string, number>();
    for (const tx of transactions) {
      if (tx.type === 'expense' && getMonthKey(tx.date) === selectedMonth) {
        map.set(tx.categoryId, (map.get(tx.categoryId) || 0) + tx.amount);
      }
    }
    return map;
  }, [selectedMonth, transactions]);

  const budgetItems = useMemo(() => {
    const catMap = new Map(categories.map((c) => [c.id, c]));
    return budgets
      .map((b) => {
        const cat = catMap.get(b.categoryId);
        const spent = spentByCategory.get(b.categoryId) || 0;
        const pct = b.limit > 0 ? Math.round((spent / b.limit) * 100) : 0;
        const remaining = b.limit - spent;
        return {
          ...b,
          categoryName: cat?.name || 'Kategori',
          categoryColor: cat?.color || '#64748B',
          categoryIcon: cat?.icon || 'tag',
          spent,
          pct,
          remaining,
        };
      })
      .sort((a, b) => b.pct - a.pct);
  }, [budgets, categories, spentByCategory]);

  const totalBudget = budgetItems.reduce((s, i) => s + i.limit, 0);
  const totalSpentInBudgets = budgetItems.reduce((s, i) => s + i.spent, 0);

  const handleSaveBudget = async (e: React.FormEvent) => {
    e.preventDefault();
    const limit = parseNominalInput(limitText);
    if (!categoryId || limit <= 0) return;
    await upsertBudget(categoryId, limit);
    setLimitText('');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
            Manajemen Anggaran
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Tetapkan batas pengeluaran bulanan per kategori dan pantau pemakaiannya.
          </p>
        </div>

        <select
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
          className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-800 dark:text-white"
          aria-label="Pilih bulan anggaran"
        >
          {availableMonths.map((mk) => (
            <option key={mk} value={mk}>
              {formatMonthLabel(mk)}
            </option>
          ))}
        </select>
      </div>

      {/* Form Tambah / Perbarui Anggaran */}
      <form
        onSubmit={handleSaveBudget}
        className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 p-5 shadow-sm"
      >
        <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
          Atur atau Perbarui Batas Anggaran Bulanan
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <select
            value={categoryId}
            onChange={(e) => {
              const cid = e.target.value;
              setCategoryId(cid);
              const existing = budgets.find((b) => b.categoryId === cid);
              setLimitText(
                existing ? formatNominalInput(String(existing.limit)) : ''
              );
            }}
            className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white"
          >
            {expenseCategories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
              Rp
            </span>
            <input
              type="text"
              inputMode="numeric"
              value={limitText}
              onChange={(e) => setLimitText(formatNominalInput(e.target.value))}
              placeholder="Batas maksimal (misal 2.500.000)"
              className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm font-semibold tabular-nums text-slate-900 dark:text-white"
              required
            />
          </div>

          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            <Plus size={16} />
            <span>Simpan Anggaran</span>
          </button>
        </div>
      </form>

      {/* Ringkasan Total Anggaran */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-[#0F172A] text-white p-5">
          <p className="text-xs text-slate-300 uppercase tracking-wider font-semibold">
            Total Anggaran Terdaftar
          </p>
          <p className="mt-1.5 text-2xl font-bold tabular-nums">
            {formatIDR(totalBudget)}
          </p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">
            Terpakai Bulan {formatMonthLabel(selectedMonth, true)}
          </p>
          <p className="mt-1.5 text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {formatIDR(totalSpentInBudgets)}
          </p>
        </div>
      </div>

      {/* Daftar Anggaran */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {budgetItems.length === 0 ? (
          <div className="md:col-span-2 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-10 text-center text-sm text-slate-500 dark:text-slate-400">
            Belum ada anggaran yang diatur. Gunakan formulir di atas untuk membuat
            batas anggaran kategori.
          </div>
        ) : (
          budgetItems.map((item) => {
            const isOver = item.pct >= 100;
            const isWarn = item.pct >= 75 && item.pct < 100;
            const barClass = isOver
              ? 'bg-red-500'
              : isWarn
                ? 'bg-amber-500'
                : 'bg-emerald-500';

            return (
              <div
                key={item.id}
                className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 p-5 shadow-sm space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-white"
                      style={{ backgroundColor: item.categoryColor }}
                    >
                      <CategoryIcon name={item.categoryIcon} size={18} />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 dark:text-white text-sm">
                        {item.categoryName}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        Batas: {formatIDR(item.limit)}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => deleteBudget(item.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/15 transition-colors cursor-pointer"
                    aria-label="Hapus anggaran"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <div className="w-full h-3 rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${barClass}`}
                    style={{ width: `${Math.min(item.pct, 100)}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-xs tabular-nums">
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    Terpakai: {formatIDR(item.spent)} ({item.pct}%)
                  </span>
                  {isOver ? (
                    <span className="inline-flex items-center gap-1 font-semibold text-red-600 dark:text-red-400">
                      <AlertCircle size={13} />
                      Lewat {formatIDR(Math.abs(item.remaining))}
                    </span>
                  ) : isWarn ? (
                    <span className="inline-flex items-center gap-1 font-semibold text-amber-600 dark:text-amber-400">
                      <AlertCircle size={13} />
                      Sisa {formatIDR(item.remaining)}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 size={13} />
                      Sisa {formatIDR(item.remaining)}
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
