import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef(new Map());

  const removeToast = useCallback((id) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const scheduleDismiss = useCallback(
    (id, duration) => {
      if (duration <= 0) return;
      const existing = timersRef.current.get(id);
      if (existing) clearTimeout(existing);
      const timer = setTimeout(() => {
        removeToast(id);
      }, duration);
      timersRef.current.set(id, timer);
    },
    [removeToast]
  );

  const showToast = useCallback(
    (message, type = 'success', duration = 3800) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      setToasts((prev) => [...prev, { id, message, type, duration }]);
      if (duration > 0) {
        scheduleDismiss(id, duration);
      }
    },
    [scheduleDismiss]
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
    };
  }, []);

  const pauseTimer = (id) => {
    const existing = timersRef.current.get(id);
    if (existing) {
      clearTimeout(existing);
      timersRef.current.delete(id);
    }
  };

  return (
    <ToastContext.Provider value={{ showToast, removeToast }}>
      {children}
      <div
        role="region"
        aria-label="Notifications"
        aria-live="polite"
        className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2 max-w-sm w-[calc(100%-2.5rem)] sm:w-auto pointer-events-none"
      >
        {toasts.map((toast) => {
          let Icon = CheckCircle2;
          let iconColor = 'text-success';
          let borderClass = 'border-l-4 border-l-success';

          if (toast.type === 'error' || toast.type === 'danger') {
            Icon = AlertCircle;
            iconColor = 'text-danger';
            borderClass = 'border-l-4 border-l-danger';
          } else if (toast.type === 'warning') {
            Icon = AlertTriangle;
            iconColor = 'text-warning';
            borderClass = 'border-l-4 border-l-warning';
          } else if (toast.type === 'info') {
            Icon = Info;
            iconColor = 'text-info';
            borderClass = 'border-l-4 border-l-info';
          }

          return (
            <div
              key={toast.id}
              onMouseEnter={() => pauseTimer(toast.id)}
              onMouseLeave={() => scheduleDismiss(toast.id, toast.duration)}
              onFocus={() => pauseTimer(toast.id)}
              onBlur={() => scheduleDismiss(toast.id, toast.duration)}
              className={`pointer-events-auto flex items-start gap-3 p-3.5 rounded-xl bg-card shadow-lg border border-hairline ${borderClass} transition-all duration-200`}
            >
              <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${iconColor}`} aria-hidden="true" />
              <div className="flex-1 text-xs font-medium text-ink leading-relaxed">
                {toast.message}
              </div>
              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                className="text-muted hover:text-ink p-0.5 rounded transition-colors cursor-pointer"
                aria-label="Close notification"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}
