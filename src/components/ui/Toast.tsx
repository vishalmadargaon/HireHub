import React from 'react';
import { CheckCircle2, AlertCircle, Info, X, RotateCcw } from 'lucide-react';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  description?: string;
  onUndo?: () => void;
  undoLabel?: string;
}

interface ToastProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastProps> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 max-w-md w-full pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="pointer-events-auto glass-panel p-4 rounded-2xl border border-white/20 shadow-2xl flex items-start gap-3 backdrop-blur-2xl animate-in slide-in-from-bottom-5 duration-300"
        >
          {t.type === 'success' && <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />}
          {t.type === 'error' && <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />}
          {t.type === 'info' && <Info className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />}

          <div className="flex-1 min-w-0">
            <h4 className="text-xs font-bold text-white not-italic">{t.title}</h4>
            {t.description && <p className="text-[11px] text-white/70 mt-0.5 leading-snug">{t.description}</p>}
          </div>

          {t.onUndo && (
            <button
              onClick={() => {
                t.onUndo?.();
                onDismiss(t.id);
              }}
              className="px-2.5 py-1 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 font-bold text-xs flex items-center gap-1 transition-all active:scale-95 cursor-pointer shrink-0 not-italic"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{t.undoLabel || 'Undo'}</span>
            </button>
          )}

          <button
            onClick={() => onDismiss(t.id)}
            className="text-white/40 hover:text-white p-1 rounded hover:bg-white/10 transition-colors shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
};

export const Toast = ToastContainer;
