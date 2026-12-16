import React from 'react';
import {
  BarChart3,
  Home,
  PieChart,
  Plus,
  ReceiptText,
} from 'lucide-react';
import { NavTab } from '../../types/finance';
import { useFinanceStore } from '../../hooks/useFinanceStore';

interface MobileNavProps {
  onAddTransaction: () => void;
}

export const MobileNav: React.FC<MobileNavProps> = ({ onAddTransaction }) => {
  const { activeTab, setActiveTab } = useFinanceStore();

  const navButton = (id: NavTab, label: string, icon: React.ReactNode) => {
    const active = activeTab === id;
    return (
      <button
        key={id}
        type="button"
        onClick={() => setActiveTab(id)}
        className={`flex flex-col items-center justify-center gap-1 py-2 px-2 flex-1 transition-colors ${
          active
            ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
            : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
        }`}
      >
        {icon}
        <span className="text-[11px] leading-none">{label}</span>
      </button>
    );
  };

  return (
    <nav
      className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 dark:bg-[#0F172A]/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 pb-safe"
      aria-label="Navigasi Mobile"
    >
      <div className="flex items-center justify-around h-16 px-2 relative">
        {navButton('dashboard', 'Beranda', <Home size={20} />)}
        {navButton('transactions', 'Transaksi', <ReceiptText size={20} />)}

        {/* Center Floating Circular + Button */}
        <div className="flex items-center justify-center px-2 -mt-6">
          <button
            type="button"
            onClick={onAddTransaction}
            aria-label="Tambah Transaksi"
            className="w-14 h-14 rounded-full bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-white shadow-lg shadow-emerald-500/35 ring-4 ring-[#F8FAFC] dark:ring-[#0B1120] flex items-center justify-center transition-all"
          >
            <Plus size={26} strokeWidth={2.6} />
          </button>
        </div>

        {navButton('budgets', 'Anggaran', <PieChart size={20} />)}
        {navButton('reports', 'Laporan', <BarChart3 size={20} />)}
      </div>
    </nav>
  );
};
