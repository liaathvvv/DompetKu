import React, { useState } from 'react';
import { Edit3, Plus, Trash2 } from 'lucide-react';
import { Category, CategoryIconName, TransactionType } from '../types/finance';
import { useFinanceStore } from '../hooks/useFinanceStore';
import { CATEGORY_COLOR_PALETTE, CATEGORY_ICONS } from '../utils/constants';
import { CategoryIcon } from '../components/common/CategoryIcon';

export const CategoriesPage: React.FC = () => {
  const { categories, transactions, addCategory, updateCategory, deleteCategory } =
    useFinanceStore();

  const [name, setName] = useState('');
  const [type, setType] = useState<TransactionType>('expense');
  const [color, setColor] = useState(CATEGORY_COLOR_PALETTE[0]);
  const [icon, setIcon] = useState<CategoryIconName>('tag');
  const [editingId, setEditingId] = useState<string | null>(null);

  const resetForm = () => {
    setName('');
    setType('expense');
    setColor(CATEGORY_COLOR_PALETTE[0]);
    setIcon('tag');
    setEditingId(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;

    if (editingId) {
      await updateCategory(editingId, { name: trimmed, type, color, icon });
    } else {
      await addCategory({ name: trimmed, type, color, icon });
    }
    resetForm();
  };

  const handleStartEdit = (cat: Category) => {
    setEditingId(cat.id);
    setName(cat.name);
    setType(cat.type);
    setColor(cat.color);
    setIcon(cat.icon);
  };

  const countTx = (catId: string) =>
    transactions.filter((t) => t.categoryId === catId).length;

  const expenseCats = categories.filter((c) => c.type === 'expense');
  const incomeCats = categories.filter((c) => c.type === 'income');

  const renderCategoryList = (title: string, list: Category[]) => (
    <div className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 p-5 shadow-sm">
      <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
        {title} ({list.length})
      </h2>
      <div className="divide-y divide-slate-100 dark:divide-slate-700/70">
        {list.map((cat) => {
          const used = countTx(cat.id);
          return (
            <div
              key={cat.id}
              className="py-3 first:pt-1 last:pb-1 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-white shrink-0"
                  style={{ backgroundColor: cat.color }}
                >
                  <CategoryIcon name={cat.icon} size={16} />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                    {cat.name}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {used} transaksi
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => handleStartEdit(cat)}
                  className="p-2 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-500/15 transition-colors cursor-pointer"
                  aria-label={`Edit ${cat.name}`}
                >
                  <Edit3 size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => deleteCategory(cat.id)}
                  className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/15 transition-colors cursor-pointer"
                  aria-label={`Hapus ${cat.name}`}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
          Kelola Kategori
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Tambah atau sesuaikan kategori pemasukan dan pengeluaran Anda.
        </p>
      </div>

      {/* Add / Edit Category Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 p-5 shadow-sm space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
            {editingId ? 'Edit Kategori' : 'Tambah Kategori Baru'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-white"
            >
              Batal Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nama kategori (misal: Investasi Emas)"
            className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white"
            required
          />

          <select
            value={type}
            onChange={(e) => setType(e.target.value as TransactionType)}
            className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white"
          >
            <option value="expense">Pengeluaran</option>
            <option value="income">Pemasukan</option>
          </select>

          <select
            value={icon}
            onChange={(e) => setIcon(e.target.value as CategoryIconName)}
            className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white"
          >
            {CATEGORY_ICONS.map((ic) => (
              <option key={ic.name} value={ic.name}>
                Ikon: {ic.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mr-1">
              Warna:
            </span>
            {CATEGORY_COLOR_PALETTE.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                className={`w-7 h-7 rounded-full border-2 transition-transform cursor-pointer ${
                  color === c
                    ? 'border-slate-900 dark:border-white scale-110'
                    : 'border-transparent'
                }`}
                style={{ backgroundColor: c }}
                aria-label={`Warna ${c}`}
              />
            ))}
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            <Plus size={16} />
            <span>{editingId ? 'Simpan Perubahan' : 'Tambah Kategori'}</span>
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {renderCategoryList('Kategori Pengeluaran', expenseCats)}
        {renderCategoryList('Kategori Pemasukan', incomeCats)}
      </div>
    </div>
  );
};
