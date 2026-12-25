import React from 'react';
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';
import { ToastNotification } from '../../types';

interface ToastProps {
  toasts: ToastNotification[];
  onClose: (id: string) => void;
}

export const Toast: React.FC<ToastProps> = ({ toasts, onClose }) => {
  if (toasts.length === 0) return null;

  return (
    <div className="toast-container">
      {toasts.map((toast) => {
        const getIcon = () => {
          switch (toast.type) {
            case 'success':
              return <CheckCircle2 size={20} className="text-success" />;
            case 'error':
              return <AlertCircle size={20} className="text-danger" />;
            case 'warning':
              return <AlertTriangle size={20} className="text-warning" />;
            default:
              return <Info size={20} className="text-primary" />;
          }
        };

        return (
          <div key={toast.id} className={`toast toast-${toast.type}`}>
            <div style={{ flexShrink: 0, marginTop: '2px' }}>{getIcon()}</div>
            <div style={{ flex: 1 }}>
              {toast.title && <div className="font-semibold text-sm">{toast.title}</div>}
              <div className="text-sm text-secondary">{toast.message}</div>
            </div>
            <button
              onClick={() => onClose(toast.id)}
              className="btn-icon btn-outline"
              style={{ width: '24px', height: '24px', border: 'none' }}
            >
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
};
