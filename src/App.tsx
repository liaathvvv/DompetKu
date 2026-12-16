import React, { useState } from 'react';
import { Transaction } from './types/finance';
import { FinanceProvider, useFinanceStore } from './hooks/useFinanceStore';
import { usePWAInstall } from './hooks/usePWAInstall';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { MobileNav } from './components/layout/MobileNav';
import { TransactionModal } from './components/transactions/TransactionModal';
import { InstallGuideModal } from './components/pwa/InstallGuideModal';
import { ToastContainer } from './components/common/Toast';
import { DashboardPage } from './pages/DashboardPage';
import { TransactionsPage } from './pages/TransactionsPage';
import { BudgetsPage } from './pages/BudgetsPage';
import { ReportsPage } from './pages/ReportsPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { SettingsPage } from './pages/SettingsPage';

const AppShell: React.FC = () => {
  const { activeTab, isLoading } = useFinanceStore();
  const {
    isInstalled,
    isIOS,
    hasNativePrompt,
    canShowInstallButton,
    triggerInstall,
  } = usePWAInstall();

  const [txModalOpen, setTxModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [installGuideOpen, setInstallGuideOpen] = useState(false);

  const openAddModal = () => {
    setEditingTx(null);
    setTxModalOpen(true);
  };

  const openEditModal = (tx: Transaction) => {
    setEditingTx(tx);
    setTxModalOpen(true);
  };

  const handleInstallClick = async () => {
    const result = await triggerInstall();
    if (result === 'manual') {
      setInstallGuideOpen(true);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 flex">
      <Sidebar onAddTransaction={openAddModal} />

      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        <Header
          canShowInstall={canShowInstallButton}
          onInstallClick={handleInstallClick}
        />

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-5 pb-28 lg:pb-8 max-w-7xl w-full mx-auto">
          {isLoading ? (
            <div className="py-20 flex flex-col items-center justify-center gap-3 text-slate-500 dark:text-slate-400">
              <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
              <p className="text-sm font-medium">Memuat data DompetKu...</p>
            </div>
          ) : (
            <>
              {activeTab === 'dashboard' && (
                <DashboardPage onEditTransaction={openEditModal} />
              )}
              {activeTab === 'transactions' && (
                <TransactionsPage
                  onAddTransaction={openAddModal}
                  onEditTransaction={openEditModal}
                />
              )}
              {activeTab === 'budgets' && <BudgetsPage />}
              {activeTab === 'reports' && <ReportsPage />}
              {activeTab === 'categories' && <CategoriesPage />}
              {activeTab === 'settings' && (
                <SettingsPage
                  isInstalled={isInstalled}
                  onOpenInstallGuide={() => setInstallGuideOpen(true)}
                />
              )}
            </>
          )}
        </main>
      </div>

      <MobileNav onAddTransaction={openAddModal} />

      <TransactionModal
        open={txModalOpen}
        editingTransaction={editingTx}
        onClose={() => {
          setTxModalOpen(false);
          setEditingTx(null);
        }}
      />

      <InstallGuideModal
        open={installGuideOpen}
        isIOS={isIOS}
        hasNativePrompt={hasNativePrompt}
        isInstalled={isInstalled}
        onTriggerNative={triggerInstall}
        onClose={() => setInstallGuideOpen(false)}
      />

      <ToastContainer />
    </div>
  );
};

export function App() {
  return (
    <FinanceProvider>
      <AppShell />
    </FinanceProvider>
  );
}

export default App;
