import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useStore } from '../contexts/StoreContext.tsx';

export function ToastContainer() {
  const { toasts, dismissToast } = useStore();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)] pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const isError = toast.type === 'error';
        const isInfo = toast.type === 'info';
        return (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto flex items-start gap-3 rounded-md border px-4 py-3 shadow-warm text-sm ${
              isError
                ? 'bg-[#FFF5F5] border-[#B23B15]/40 text-[#93000A]'
                : isInfo
                ? 'bg-[#FAF5EB] border-[#E8DCC4] text-[#301102]'
                : 'bg-white border-[#556B2F]/40 text-[#301102]'
            }`}
          >
            {isError ? (
              <AlertCircle className="h-4 w-4 text-[#B23B15] shrink-0 mt-0.5" />
            ) : isInfo ? (
              <Info className="h-4 w-4 text-[#D99B26] shrink-0 mt-0.5" />
            ) : (
              <CheckCircle2 className="h-4 w-4 text-[#556B2F] shrink-0 mt-0.5" />
            )}
            <p className="flex-1 font-medium leading-snug">{toast.message}</p>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="text-[#84746D] hover:text-[#301102] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
