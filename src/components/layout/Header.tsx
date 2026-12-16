import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  Download,
  Menu,
  Moon,
  Search,
  Settings,
  Sun,
  Tags,
  Wallet,
  X,
} from 'lucide-react';
import { useFinanceStore } from '../../hooks/useFinanceStore';
import { formatIDR } from '../../utils/formatters';

interface HeaderProps {
  canShowInstall: boolean;
  onInstallClick: () => void;
}

export const Header: React.FC<HeaderProps> = ({ canShowInstall, onInstallClick }) => {
  const {
    theme,
    toggleTheme,
    searchQuery,
    setSearchQuery,
    setActiveTab,
    budgetAlerts,
  } = useFinanceStore();

  const [notifOpen, setNotifOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (
        mobileMenuRef.current &&
        !mobileMenuRef.current.contains(e.target as Node)
      ) {
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setActiveTab('transactions');
    }
  };

  return (
    <header className="sticky top-0 z-20 h-16 bg-[#0F172A] lg:bg-[#1E293B] text-white border-b border-slate-800 px-4 lg:px-8 flex items-center justify-between gap-3">
      {/* Mobile Brand Logo */}
      <div className="flex items-center gap-2.5 lg:hidden">
        <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-400">
          <Wallet size={17} />
        </div>
        <span className="font-bold text-base tracking-tight">DompetKu</span>
      </div>

      {/* Desktop Quick Search */}
      <form
        onSubmit={handleSearchSubmit}
        className="hidden lg:flex items-center flex-1 max-w-md relative"
      >
        <Search
          size={17}
          className="absolute left-3.5 text-slate-400 pointer-events-none"
        />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => handleSearchChange(e.target.value)}
          placeholder="Cari transaksi, catatan, atau kategori..."
          className="w-full pl-10 pr-9 py-2 rounded-xl bg-[#0F172A] border border-slate-700/80 text-sm text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="absolute right-3 text-slate-400 hover:text-white"
            aria-label="Hapus pencarian"
          >
            <X size={15} />
          </button>
        )}
      </form>

      {/* Right Actions */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Install App Button (auto shown if not installed) */}
        {canShowInstall && (
          <button
            type="button"
            onClick={onInstallClick}
            className="flex items-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs sm:text-sm font-semibold transition-colors shadow-sm cursor-pointer"
          >
            <Download size={15} />
            <span className="hidden sm:inline">Install Aplikasi</span>
            <span className="sm:hidden">Install</span>
          </button>
        )}

        {/* Notification Bell */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            className="relative p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 transition-colors cursor-pointer"
            aria-label="Notifikasi anggaran"
          >
            <Bell size={18} />
            {budgetAlerts.length > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-amber-400 ring-2 ring-[#1E293B]" />
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xl text-slate-800 dark:text-slate-100 overflow-hidden z-40">
              <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
                <span className="font-semibold text-sm">Peringatan Anggaran</span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Bulan ini
                </span>
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-700/70">
                {budgetAlerts.length === 0 ? (
                  <div className="px-4 py-6 text-center text-sm text-slate-500 dark:text-slate-400">
                    Semua anggaran kategori masih dalam batas aman.
                  </div>
                ) : (
                  budgetAlerts.map((alert) => (
                    <button
                      key={alert.categoryId}
                      type="button"
                      onClick={() => {
                        setActiveTab('budgets');
                        setNotifOpen(false);
                      }}
                      className="w-full text-left px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-sm">
                          {alert.categoryName}
                        </span>
                        <span
                          className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                            alert.status === 'exceeded'
                              ? 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300'
                              : 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300'
                          }`}
                        >
                          {alert.percentage}%
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                        Terpakai {formatIDR(alert.spent)} dari batas{' '}
                        {formatIDR(alert.limit)}
                      </p>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Theme Toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 transition-colors cursor-pointer"
          aria-label={theme === 'dark' ? 'Aktifkan Light Mode' : 'Aktifkan Dark Mode'}
          title={theme === 'dark' ? 'Beralih ke Light Mode' : 'Beralih ke Dark Mode'}
        >
          {theme === 'dark' ? <Sun size={18} className="text-amber-400" /> : <Moon size={18} />}
        </button>

        {/* Mobile Secondary Menu (Kategori & Pengaturan) */}
        <div className="relative lg:hidden" ref={mobileMenuRef}>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 transition-colors"
            aria-label="Menu lainnya"
          >
            <Menu size={18} />
          </button>

          {mobileMenuOpen && (
            <div className="absolute right-0 mt-2 w-48 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xl py-1.5 text-slate-800 dark:text-slate-100 z-40">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('categories');
                  setMobileMenuOpen(false);
                }}
                className="w-full px-4 py-2.5 text-left text-sm font-medium flex items-center gap-2.5 hover:bg-slate-50 dark:hover:bg-slate-700/60"
              >
                <Tags size={16} className="text-blue-500" />
                <span>Kategori</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('settings');
                  setMobileMenuOpen(false);
                }}
                className="w-full px-4 py-2.5 text-left text-sm font-medium flex items-center gap-2.5 hover:bg-slate-50 dark:hover:bg-slate-700/60"
              >
                <Settings size={16} className="text-slate-500 dark:text-slate-400" />
                <span>Pengaturan & Backup</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
