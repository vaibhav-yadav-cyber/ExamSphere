import React, { useEffect } from 'react';
import { Trash2, AlertTriangle, AlertCircle, Loader2, X } from 'lucide-react';

export type ConfirmVariant = 'danger' | 'warning' | 'info';

export interface ConfirmModalProps {
  isOpen: boolean;
  title?: string;
  itemTitle?: string;
  message: string;
  subMessage?: string;
  variant?: ConfirmVariant;
  confirmText?: string;
  cancelText?: string;
  isLoading?: boolean;
  onConfirm: () => void | Promise<void>;
  onClose: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  title = 'Confirm Removal',
  itemTitle,
  message,
  subMessage,
  variant = 'warning',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  isLoading = false,
  onConfirm,
  onClose,
}) => {
  // Close on Escape key press
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isLoading) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isLoading, onClose]);

  if (!isOpen) return null;

  const variantStyles = {
    danger: {
      badge: 'bg-gradient-to-br from-red-500/20 to-red-600/10 border-red-500/40 text-red-400 shadow-[0_0_25px_rgba(239,68,68,0.25)]',
      icon: <Trash2 className="w-6 h-6 text-red-400" />,
      button: 'bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white shadow-red-950/40',
      titleColor: 'text-white',
    },
    warning: {
      badge: 'bg-gradient-to-br from-amber-500/20 to-amber-600/10 border-amber-500/40 text-amber-400 shadow-[0_0_25px_rgba(245,158,11,0.25)]',
      icon: <AlertTriangle className="w-6 h-6 text-amber-400" />,
      button: 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-navy-950 font-bold shadow-amber-950/40',
      titleColor: 'text-white',
    },
    info: {
      badge: 'bg-gradient-to-br from-sky-500/20 to-sky-600/10 border-sky-500/40 text-sky-400 shadow-[0_0_25px_rgba(14,165,233,0.25)]',
      icon: <AlertCircle className="w-6 h-6 text-sky-400" />,
      button: 'bg-gradient-to-r from-sky-500 to-sky-600 hover:from-sky-400 hover:to-sky-500 text-white shadow-sky-950/40',
      titleColor: 'text-white',
    },
  }[variant];

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn transition-opacity duration-200"
      onClick={() => {
        if (!isLoading) onClose();
      }}
    >
      <div
        className="bg-slate-900/90 backdrop-blur-xl border border-slate-700/60 rounded-2xl shadow-2xl max-w-md w-full p-6 text-slate-100 transform transition-all duration-200 scale-100 relative space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header Row */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center shrink-0 ${variantStyles.badge}`}>
              {variantStyles.icon}
            </div>
            <div>
              <h3 className={`text-base sm:text-lg font-bold tracking-tight ${variantStyles.titleColor}`}>
                {title}
              </h3>
              <p className="text-[11px] text-slate-400">
                Action confirmation requested
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors disabled:opacity-50"
            aria-label="Close dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Highlighted Item Title Box (if provided) */}
        {itemTitle && (
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl px-3.5 py-2.5 flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" />
            <p className="text-xs sm:text-sm font-semibold text-white truncate" title={itemTitle}>
              {itemTitle}
            </p>
          </div>
        )}

        {/* Message Content */}
        <div className="space-y-1.5 text-xs sm:text-sm text-slate-300 leading-relaxed">
          <p className="whitespace-pre-line">{message}</p>
          {subMessage && (
            <p className="text-[11px] text-slate-400 italic">
              {subMessage}
            </p>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-800/80">
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="px-4 py-2 rounded-xl text-xs sm:text-sm font-medium text-slate-300 hover:text-white bg-slate-800/60 hover:bg-slate-800 border border-slate-700/60 transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
          >
            {cancelText}
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm transition-all active:scale-95 shadow-md flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer ${variantStyles.button}`}
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Processing...</span>
              </>
            ) : (
              confirmText
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

