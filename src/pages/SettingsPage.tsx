import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  Database,
  Download,
  FileJson,
  FileSpreadsheet,
  Moon,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import { useFinanceStore } from '../hooks/useFinanceStore';
import { ConfirmModal } from '../components/common/ConfirmModal';

interface SettingsPageProps {
  isInstalled: boolean;
  onOpenInstallGuide: () => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  isInstalled,
  onOpenInstallGuide,
}) => {
  const {
    theme,
    toggleTheme,
    transactions,
    categories,
    budgets,
    lastBackupAt,
    exportCSV,
    exportJSON,
    importJSON,
    resetToSampleData,
    clearAllData,
    showToast,
  } = useFinanceStore();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importMode, setImportMode] = useState<'replace' | 'merge'>('replace');
  const [confirmAction, setConfirmAction] = useState<'reset' | 'clear' | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      await importJSON(text, importMode);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Gagal membaca file backup JSON',
        'error'
      );
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-5 max-w-4xl">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
          Pengaturan & Backup Data
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Kelola ekspor, restore backup lokal, tema tampilan, dan instalasi PWA.
        </p>
      </div>

      {/* Privacy & Local Storage Info */}
      <div className="rounded-2xl bg-[#0F172A] text-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-400 shrink-0">
            <ShieldCheck size={22} />
          </div>
          <div>
            <h2 className="font-bold text-base">100% Privasi & Offline-First</h2>
            <p className="text-xs text-slate-300 mt-1 leading-relaxed">
              Seluruh catatan keuangan disimpan secara lokal di IndexedDB browser
              perangkat Anda ({transactions.length} transaksi, {categories.length}{' '}
              kategori, {budgets.length} anggaran). Tidak ada data yang dikirim ke
              server luar.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenInstallGuide}
          className="shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
        >
          {isInstalled ? <CheckCircle2 size={16} /> : <Smartphone size={16} />}
          <span>{isInstalled ? 'Aplikasi Ter-install' : 'Panduan Install PWA'}</span>
        </button>
      </div>

      {/* Export & Restore Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Export */}
        <div className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5">
            <Download size={19} className="text-blue-500" />
            <h2 className="font-bold text-base text-slate-900 dark:text-white">
              Ekspor & Backup Data
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Unduh salinan transaksi ke CSV untuk Excel/Google Sheets, atau cadangkan
            seluruh database ke format JSON.
          </p>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => exportCSV()}
              className="w-full flex items-center justify-between px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-3 text-sm font-semibold text-slate-800 dark:text-slate-100">
                <FileSpreadsheet size={18} className="text-emerald-500" />
                <span>Ekspor Transaksi (CSV)</span>
              </span>
              <span className="text-xs text-slate-400">.csv</span>
            </button>

            <button
              type="button"
              onClick={exportJSON}
              className="w-full flex items-center justify-between px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-3 text-sm font-semibold text-slate-800 dark:text-slate-100">
                <FileJson size={18} className="text-blue-500" />
                <span>Backup Lengkap (JSON)</span>
              </span>
              <span className="text-xs text-slate-400">.json</span>
            </button>
          </div>

          {lastBackupAt && (
            <p className="text-[11px] text-slate-400">
              Backup terakhir: {new Date(lastBackupAt).toLocaleString('id-ID')}
            </p>
          )}
        </div>

        {/* Restore */}
        <div className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5">
            <Upload size={19} className="text-emerald-500" />
            <h2 className="font-bold text-base text-slate-900 dark:text-white">
              Restore / Impor Backup JSON
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Pulihkan data dari file backup <code>.json</code> DompetKu. Pilih mode
            pemulihan sebelum memilih file.
          </p>

          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setImportMode('replace')}
              className={`py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                importMode === 'replace'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              Ganti Semua Data
            </button>
            <button
              type="button"
              onClick={() => setImportMode('merge')}
              className={`py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                importMode === 'merge'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              Gabungkan Data
            </button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            <Upload size={16} />
            <span>Pilih File Backup (.json)</span>
          </button>
        </div>
      </div>

      {/* Appearance & Data Reset */}
      <div className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {theme === 'dark' ? (
              <Moon size={19} className="text-amber-400" />
            ) : (
              <Sun size={19} className="text-amber-500" />
            )}
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                Tampilan Tema ({theme === 'dark' ? 'Dark Mode' : 'Light Mode'})
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Sesuaikan kenyamanan tampilan siang atau malam
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-xs font-semibold text-slate-800 dark:text-white transition-colors cursor-pointer"
          >
            Ganti ke {theme === 'dark' ? 'Light' : 'Dark'} Mode
          </button>
        </div>

        <hr className="border-slate-100 dark:border-slate-700" />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Database size={19} className="text-slate-400" />
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                Manajemen Data Lokal
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Muat ulang data contoh atau bersihkan seluruh catatan keuangan.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setConfirmAction('reset')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
            >
              <RefreshCw size={14} />
              <span>Muat Data Contoh</span>
            </button>
            <button
              type="button"
              onClick={() => setConfirmAction('clear')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-50 dark:bg-red-500/15 hover:bg-red-100 dark:hover:bg-red-500/25 text-xs font-semibold text-red-600 dark:text-red-400 transition-colors cursor-pointer"
            >
              <Trash2 size={14} />
              <span>Kosongkan Semua Data</span>
            </button>
          </div>
        </div>
      </div>

      <ConfirmModal
        open={confirmAction !== null}
        title={
          confirmAction === 'reset'
            ? 'Muat Ulang Data Contoh?'
            : 'Kosongkan Seluruh Data?'
        }
        description={
          confirmAction === 'reset'
            ? 'Data transaksi dan anggaran saat ini akan digantikan dengan data contoh awal DompetKu.'
            : 'Seluruh transaksi dan anggaran akan dihapus permanen dari browser ini. Pastikan Anda sudah membuat backup JSON terlebih dahulu.'
        }
        confirmLabel={confirmAction === 'reset' ? 'Muat Data Contoh' : 'Hapus Semua'}
        danger={confirmAction === 'clear'}
        onCancel={() => setConfirmAction(null)}
        onConfirm={async () => {
          if (confirmAction === 'reset') {
            await resetToSampleData();
          } else if (confirmAction === 'clear') {
            await clearAllData();
          }
          setConfirmAction(null);
        }}
      />
    </div>
  );
};
