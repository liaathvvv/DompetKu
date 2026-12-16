import React from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useFinanceStore } from '../../hooks/useFinanceStore';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useFinanceStore();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)] pointer-events-none">
      {toasts.map((toast) => {
        const icon =
          toast.variant === 'error' ? (
            <AlertCircle size={18} className="text-red-500 shrink-0" />
          ) : toast.variant === 'info' ? (
            <Info size={18} className="text-blue-500 shrink-0" />
          ) : (
            <CheckCircle2 size={18} className="text-emerald-500 shrink-0" />
          );

        return (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-center gap-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-4 py-3 shadow-lg text-sm text-slate-800 dark:text-slate-100 animate-[fadeIn_0.2s_ease-out]"
          >
            {icon}
            <span className="flex-1 font-medium">{toast.text}</span>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              aria-label="Tutup notifikasi"
            >
              <X size={16} />
            </button>
          </div>
        );
      })}
    </div>
  );
};
