import React from 'react';
import { X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useStore();

  if (toasts.length === 0) return null;

  return (
    <div className="pointer-events-none fixed bottom-5 right-5 z-[60] flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="animate-modal-in pointer-events-auto flex items-start gap-3 rounded-2xl border border-[#e5e5e0] bg-[#111111] px-4 py-3.5 text-white shadow-xl shadow-black/15"
        >
          <span
            className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
              toast.type === 'success'
                ? 'bg-[#7dffa8]'
                : toast.type === 'warning'
                ? 'bg-[#ffcf5a]'
                : 'bg-[#5ad7ff]'
            }`}
          />
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-medium text-white">{toast.title}</p>
            {toast.description && (
              <p className="mt-0.5 text-[11.5px] leading-relaxed text-white/70">
                {toast.description}
              </p>
            )}
          </div>
          <button
            onClick={() => dismissToast(toast.id)}
            className="shrink-0 rounded-full p-0.5 text-white/50 hover:text-white"
            aria-label="Close notification"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
};
