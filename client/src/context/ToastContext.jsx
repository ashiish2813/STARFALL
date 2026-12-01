import React, { createContext, useCallback, useContext, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles, CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message, options = {}) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const type = options.type || 'info';
      const duration = options.duration ?? 4000;
      const title = options.title || null;

      setToasts((prev) => [...prev.slice(-3), { id, message, type, title }]);

      if (duration > 0) {
        setTimeout(() => {
          removeToast(id);
        }, duration);
      }
    },
    [removeToast]
  );

  const getIcon = (type) => {
    switch (type) {
      case 'success':
        return <CheckCircle2 size={18} color="#34d399" />;
      case 'error':
        return <AlertTriangle size={18} color="#fb7185" />;
      case 'star':
        return <Sparkles size={18} color="#fde68a" />;
      default:
        return <Info size={18} color="#38bdf8" />;
    }
  };

  return (
    <ToastContext.Provider value={{ showToast, removeToast }}>
      {children}
      <div
        style={{
          position: 'fixed',
          top: 86,
          right: 20,
          zIndex: 9999,
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
          maxWidth: 'calc(100vw - 32px)',
          width: 360,
          pointerEvents: 'none',
        }}
      >
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 24, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.94 }}
              transition={{ duration: 0.25 }}
              className="glass-panel"
              style={{
                pointerEvents: 'auto',
                padding: '13px 16px',
                borderRadius: 16,
                display: 'flex',
                alignItems: 'flex-start',
                gap: 12,
                borderColor:
                  toast.type === 'star'
                    ? 'rgba(251, 191, 36, 0.45)'
                    : toast.type === 'error'
                      ? 'rgba(251, 113, 133, 0.45)'
                      : 'rgba(56, 189, 248, 0.35)',
              }}
            >
              <div style={{ marginTop: 2, flexShrink: 0 }}>{getIcon(toast.type)}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                {toast.title && (
                  <div
                    style={{
                      fontSize: '0.82rem',
                      fontWeight: 700,
                      color: '#f8fafc',
                      marginBottom: 2,
                    }}
                  >
                    {toast.title}
                  </div>
                )}
                <div style={{ fontSize: '0.88rem', color: '#cbd5e1', lineHeight: 1.4 }}>
                  {toast.message}
                </div>
              </div>
              <button
                onClick={() => removeToast(toast.id)}
                aria-label="Dismiss notification"
                style={{ color: '#94a3b8', padding: 2, flexShrink: 0 }}
              >
                <X size={15} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
