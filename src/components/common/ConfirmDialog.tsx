import React from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  variant?: 'danger' | 'primary';
  children?: React.ReactNode;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = 'Cancelar',
  variant = 'primary',
  children,
  onConfirm,
  onCancel,
}) => {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#152B47]/50 p-4 backdrop-blur-[1px]"
    >
      <div className="w-full max-w-lg rounded-xl border border-[#E2E8F0] bg-white shadow-xl">
        <div className="flex items-start justify-between border-b border-[#E2E8F0] px-6 py-4">
          <div className="flex items-center gap-2.5">
            {variant === 'danger' && (
              <AlertTriangle className="h-5 w-5 text-[#C24141]" aria-hidden="true" />
            )}
            <h2 id="confirm-dialog-title" className="text-lg font-bold text-[#152B47]">
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Cerrar diálogo"
            className="rounded-md p-1 text-[#64748B] hover:bg-[#F5F7FA] hover:text-[#152B47]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="space-y-4 px-6 py-5 text-sm text-[#172B4D]">
          <p className="leading-relaxed">{description}</p>
          {children}
        </div>
        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#E2E8F0] bg-[#F8FAFC] px-6 py-4 rounded-b-xl">
          <button type="button" onClick={onCancel} className="btn-secondary">
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={
              variant === 'danger'
                ? 'inline-flex items-center justify-center gap-2 rounded-lg bg-[#C24141] px-4 py-2 text-sm font-semibold text-white hover:bg-[#A63333] transition-colors cursor-pointer'
                : 'btn-primary'
            }
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
