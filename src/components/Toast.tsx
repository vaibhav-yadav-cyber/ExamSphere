import React, { useState, useCallback } from 'react';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastMessage {
  id: string;
  type: ToastType;
  title?: string;
  message: string;
  duration?: number;
}

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm sm:max-w-md w-full px-4 sm:px-0 pointer-events-none"
    >
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onDismiss={() => onDismiss(toast.id)} />
      ))}
    </div>
  );
};

const ToastItem: React.FC<{ toast: ToastMessage; onDismiss: () => void }> = ({ toast, onDismiss }) => {
  const { type, title, message } = toast;

  const typeConfig = {
    success: {
      border: 'border-emerald-500/40',
      bg: 'bg-slate-900/95',
      shadow: 'shadow-emerald-950/40',
      icon: <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />,
      defaultTitle: 'Success',
      titleColor: 'text-emerald-300',
    },
    error: {
      border: 'border-red-500/40',
      bg: 'bg-slate-900/95',
      shadow: 'shadow-red-950/40',
      icon: <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />,
      defaultTitle: 'Error',
      titleColor: 'text-red-300',
    },
    warning: {
      border: 'border-amber-500/40',
      bg: 'bg-slate-900/95',
      shadow: 'shadow-amber-950/40',
      icon: <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />,
      defaultTitle: 'Warning',
      titleColor: 'text-amber-300',
    },
    info: {
      border: 'border-sky-500/40',
      bg: 'bg-slate-900/95',
      shadow: 'shadow-sky-950/40',
      icon: <Info className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />,
      defaultTitle: 'Information',
      titleColor: 'text-sky-300',
    },
  }[type];

  return (
    <div
      role="alert"
      className={`pointer-events-auto rounded-2xl p-4 shadow-2xl border ${typeConfig.border} ${typeConfig.bg} ${typeConfig.shadow} backdrop-blur-md transition-all duration-300 ease-out flex items-start gap-3 text-slate-100 animate-fadeIn`}
    >
      {typeConfig.icon}
      <div className="flex-1 min-w-0 pr-1">
        <h4 className={`text-xs font-bold uppercase tracking-wider ${typeConfig.titleColor}`}>
          {title || typeConfig.defaultTitle}
        </h4>
        <p className="text-xs sm:text-sm text-slate-200 mt-0.5 whitespace-pre-line leading-relaxed break-words">
          {message}
        </p>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors shrink-0 -mr-1 -mt-1"
        aria-label="Dismiss notification"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};

export const useToast = () => {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, type: ToastType = 'info', title?: string, duration: number = 4500) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
      const newToast: ToastMessage = { id, type, title, message, duration };

      setToasts((prev) => [...prev, newToast]);

      if (duration > 0) {
        setTimeout(() => {
          dismissToast(id);
        }, duration);
      }

      return id;
    },
    [dismissToast]
  );

  return { toasts, showToast, dismissToast };
};
