import { createContext, useContext, useState, useCallback } from 'react';
import { FiCheckCircle, FiAlertCircle, FiInfo, FiX } from 'react-icons/fi';

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = 'success', duration = 4000) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, message, type }]);

      if (duration > 0) {
        setTimeout(() => {
          removeToast(id);
        }, duration);
      }
    },
    [removeToast]
  );

  const getIcon = (type) => {
    if (type === 'error') return <FiAlertCircle className="text-danger fs-5 flex-shrink-0 mt-1" />;
    if (type === 'info') return <FiInfo className="text-primary fs-5 flex-shrink-0 mt-1" />;
    return <FiCheckCircle className="text-success fs-5 flex-shrink-0 mt-1" />;
  };

  return (
    <ToastContext.Provider value={{ showToast, removeToast }}>
      {children}
      <div className="toast-region" role="region" aria-label="Notifications" aria-live="polite">
        {toasts.map((toast) => (
          <div key={toast.id} className="toast-item">
            {getIcon(toast.type)}
            <div className="flex-grow-1 small fw-medium text-dark">{toast.message}</div>
            <button
              type="button"
              className="btn btn-sm btn-link text-muted p-0 border-0"
              aria-label="Close notification"
              onClick={() => removeToast(toast.id)}
            >
              <FiX />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};
