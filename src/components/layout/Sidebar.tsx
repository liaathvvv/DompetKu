import React from 'react';
import {
  BarChart3,
  LayoutDashboard,
  PieChart,
  Plus,
  ReceiptText,
  Settings,
  Tags,
  Wallet,
} from 'lucide-react';
import { NavTab } from '../../types/finance';
import { useFinanceStore } from '../../hooks/useFinanceStore';

interface SidebarProps {
  onAddTransaction: () => void;
}

const NAV_ITEMS: { id: NavTab; label: string; icon: React.ReactNode }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={19} /> },
  { id: 'transactions', label: 'Transaksi', icon: <ReceiptText size={19} /> },
  { id: 'budgets', label: 'Anggaran', icon: <PieChart size={19} /> },
  { id: 'reports', label: 'Laporan', icon: <BarChart3 size={19} /> },
  { id: 'categories', label: 'Kategori', icon: <Tags size={19} /> },
  { id: 'settings', label: 'Pengaturan', icon: <Settings size={19} /> },
];

export const Sidebar: React.FC<SidebarProps> = ({ onAddTransaction }) => {
  const { activeTab, setActiveTab, budgetAlerts } = useFinanceStore();

  return (
    <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-[#0F172A] text-white border-r border-slate-800 z-30">
      {/* Logo */}
      <div className="h-16 px-6 flex items-center gap-3 border-b border-slate-800/80">
        <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-400">
          <Wallet size={20} />
        </div>
        <div>
          <span className="text-lg font-bold tracking-tight text-white">DompetKu</span>
          <p className="text-[11px] text-slate-400 leading-none mt-0.5">
            Keuangan Pribadi
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto" aria-label="Menu Utama">
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                isActive
                  ? 'bg-[#1E293B] text-white shadow-sm ring-1 ring-slate-700'
                  : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3">
                <span className={isActive ? 'text-emerald-400' : 'text-slate-400'}>
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </span>
              {item.id === 'budgets' && budgetAlerts.length > 0 && (
                <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-amber-500/20 text-amber-300">
                  {budgetAlerts.length}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Primary Action Button */}
      <div className="p-4 border-t border-slate-800/80">
        <button
          type="button"
          onClick={onAddTransaction}
          className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-600 active:scale-[0.99] text-white font-semibold text-sm shadow-lg shadow-emerald-950/40 transition-all cursor-pointer"
        >
          <Plus size={18} strokeWidth={2.5} />
          <span>Tambah Transaksi</span>
        </button>
      </div>
    </aside>
  );
};
