import { Check, Info, X } from 'lucide-react';
import { ToastMessage } from '../types/store';

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export function Toast({ toast, onDismiss }: ToastProps) {
  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 animate-modal-in max-w-sm"
    >
      <div className="flex items-center gap-3 rounded-xl bg-[#2C181E] text-[#FCF8F8] px-4 py-3 shadow-lg border border-[#4A2830]">
        {toast.kind === 'success' ? (
          <Check className="w-4 h-4 text-[#F3A9BC] shrink-0" aria-hidden="true" />
        ) : (
          <Info className="w-4 h-4 text-[#F3A9BC] shrink-0" aria-hidden="true" />
        )}
        <p className="text-sm font-medium leading-snug">{toast.text}</p>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="ml-1 p-1 rounded-md text-[#E8D5DA] hover:text-white transition-colors shrink-0"
        >
          <X className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
