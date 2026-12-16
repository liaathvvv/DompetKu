import React from 'react';
import {
  CheckCircle2,
  Download,
  Monitor,
  PlusSquare,
  Share,
  Smartphone,
  X,
} from 'lucide-react';

interface InstallGuideModalProps {
  open: boolean;
  isIOS: boolean;
  hasNativePrompt: boolean;
  isInstalled: boolean;
  onTriggerNative: () => void;
  onClose: () => void;
}

export const InstallGuideModal: React.FC<InstallGuideModalProps> = ({
  open,
  isIOS,
  hasNativePrompt,
  isInstalled,
  onTriggerNative,
  onClose,
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-[#0F172A] px-6 py-4 flex items-center justify-between text-white">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400">
              <Download size={20} />
            </div>
            <div>
              <h3 className="font-bold text-base">Install Aplikasi DompetKu</h3>
              <p className="text-xs text-slate-300">
                Akses lebih cepat & berjalan 100% offline
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1.5 rounded-lg"
            aria-label="Tutup modal"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          {isInstalled ? (
            <div className="flex items-center gap-3 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-300 text-sm">
              <CheckCircle2 size={20} className="shrink-0" />
              <span>
                DompetKu sudah ter-install di perangkat ini dan berjalan dalam mode
                aplikasi mandiri.
              </span>
            </div>
          ) : (
            <>
              {hasNativePrompt && (
                <div className="p-4 rounded-xl bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/30 flex items-center justify-between gap-4">
                  <div className="text-sm text-blue-900 dark:text-blue-200">
                    Browser Anda mendukung instalasi satu klik.
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onTriggerNative();
                      onClose();
                    }}
                    className="shrink-0 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors"
                  >
                    Install Sekarang
                  </button>
                </div>
              )}

              {/* iOS Safari Guide */}
              <div
                className={`p-4 rounded-xl border ${
                  isIOS
                    ? 'bg-slate-50 dark:bg-slate-900/60 border-blue-400 dark:border-blue-500'
                    : 'bg-slate-50 dark:bg-slate-900/40 border-slate-200 dark:border-slate-700'
                }`}
              >
                <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white text-sm mb-3">
                  <Smartphone size={18} className="text-blue-500" />
                  <span>Pengguna iPhone / iPad (Safari iOS)</span>
                  {isIOS && (
                    <span className="ml-auto text-[11px] font-semibold px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300">
                      Perangkat Anda
                    </span>
                  )}
                </div>
                <ol className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
                  <li className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-slate-200 dark:bg-slate-700 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      1
                    </span>
                    <span>
                      Buka DompetKu menggunakan browser <strong>Safari</strong>.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-slate-200 dark:bg-slate-700 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      2
                    </span>
                    <span className="flex flex-wrap items-center gap-1">
                      Ketuk tombol <strong>Share</strong>
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-xs font-medium">
                        <Share size={12} /> Bagikan
                      </span>
                      di bilah bawah/atas Safari.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-slate-200 dark:bg-slate-700 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      3
                    </span>
                    <span className="flex flex-wrap items-center gap-1">
                      Gulir ke bawah lalu pilih{' '}
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-xs font-medium">
                        <PlusSquare size={12} /> Add to Home Screen
                      </span>{' '}
                      (Tambah ke Layar Utama), kemudian ketuk <strong>Add / Tambah</strong>.
                    </span>
                  </li>
                </ol>
              </div>

              {/* Android & Desktop Guide */}
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-700">
                <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white text-sm mb-2.5">
                  <Monitor size={18} className="text-emerald-500" />
                  <span>Android (Chrome) & Desktop (Chrome / Edge)</span>
                </div>
                <ul className="space-y-1.5 text-sm text-slate-600 dark:text-slate-300 list-disc list-inside">
                  <li>
                    Klik tombol <strong>Install Aplikasi</strong> di header saat muncul
                    prompt instalasi otomatis.
                  </li>
                  <li>
                    Atau buka menu browser (ikon titik tiga ⋮) lalu pilih{' '}
                    <strong>Install DompetKu / Add to Home Screen</strong>.
                  </li>
                </ul>
              </div>
            </>
          )}
        </div>

        <div className="px-6 py-3.5 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-200 dark:border-slate-700 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-sm font-semibold bg-slate-900 text-white dark:bg-slate-700 hover:bg-slate-800 dark:hover:bg-slate-600 transition-colors"
          >
            Mengerti
          </button>
        </div>
      </div>
    </div>
  );
};
