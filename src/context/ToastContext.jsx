import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

const normalizeType = (type) => {
  if (type === 'danger') return 'error';
  return ['success', 'error', 'warning', 'info'].includes(type) ? type : 'success';
};

const TOAST_STYLES = Object.freeze({
  success: { Icon: CheckCircle2, icon: 'text-toast-success-icon', accent: 'border-l-toast-success-accent' },
  error: { Icon: AlertCircle, icon: 'text-toast-error-icon', accent: 'border-l-toast-error-accent' },
  warning: { Icon: AlertTriangle, icon: 'text-toast-warning-icon', accent: 'border-l-toast-warning-accent' },
  info: { Icon: Info, icon: 'text-toast-info-icon', accent: 'border-l-toast-info-accent' },
});

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef(new Map());
  const dedupeRef = useRef(new Map());
  const dedupeKeyByIdRef = useRef(new Map());
  const toastLayerRef = useRef(null);

  const removeToast = useCallback((id) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
    const dedupeKey = dedupeKeyByIdRef.current.get(id);
    if (dedupeKey && dedupeRef.current.get(dedupeKey) === id) dedupeRef.current.delete(dedupeKey);
    dedupeKeyByIdRef.current.delete(id);
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const scheduleDismiss = useCallback((id, duration) => {
    if (duration <= 0) return;
    const existing = timersRef.current.get(id);
    if (existing) clearTimeout(existing);
    const timer = setTimeout(() => removeToast(id), duration);
    timersRef.current.set(id, timer);
  }, [removeToast]);

  const showToast = useCallback((message, type = 'success', duration = 3000) => {
    const text = String(message ?? '').trim();
    if (!text) return;

    const normalizedType = normalizeType(type);
    const dedupeKey = `${normalizedType}:${text.toLocaleLowerCase()}`;
    const existingId = dedupeRef.current.get(dedupeKey);
    if (existingId) return;

    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const safeDuration = Number.isFinite(duration) ? Math.max(0, duration) : 3000;
    dedupeRef.current.set(dedupeKey, id);
    dedupeKeyByIdRef.current.set(id, dedupeKey);
    setToasts((prev) => [...prev, { id, message: text, type: normalizedType, duration: safeDuration }]);
    scheduleDismiss(id, safeDuration);
  }, [scheduleDismiss]);

  const promoteToastLayer = useCallback(() => {
    const layer = toastLayerRef.current;
    if (!layer || typeof layer.showPopover !== 'function') return;
    try {
      if (layer.matches(':popover-open')) layer.hidePopover();
      if (toasts.length) layer.showPopover();
    } catch {
      // The high-z-index fixed layer remains available if Popover API promotion is unsupported.
    }
  }, [toasts.length]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
      dedupeRef.current.clear();
      dedupeKeyByIdRef.current.clear();
    };
  }, []);

  // Popovers participate in the browser top layer without making the rest of the page inert.
  // Re-opening after a toast update keeps notifications above native dialog modals.
  useLayoutEffect(() => {
    promoteToastLayer();
  }, [promoteToastLayer]);

  useEffect(() => {
    if (!toasts.length || typeof MutationObserver === 'undefined' || !document.body) return undefined;
    const observer = new MutationObserver((records) => {
      const modalOpened = records.some(({ target }) => target?.localName === 'dialog' && target.open);
      if (modalOpened) promoteToastLayer();
    });
    observer.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] });
    return () => observer.disconnect();
  }, [toasts.length, promoteToastLayer]);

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
        ref={toastLayerRef}
        popover="manual"
        role="region"
        aria-label="Notifications"
        aria-live="polite"
        className="fixed inset-auto left-4 right-4 top-4 z-[2147483647] m-0 max-h-[calc(100dvh-2rem)] max-w-none overflow-y-auto border-0 bg-transparent p-0 pointer-events-none sm:left-auto sm:w-96"
      >
        <div className="flex flex-col gap-2">
          {toasts.map((toast) => {
            const { Icon, icon, accent } = TOAST_STYLES[toast.type];
            return (
              <div
                key={toast.id}
                onMouseEnter={() => pauseTimer(toast.id)}
                onMouseLeave={() => scheduleDismiss(toast.id, toast.duration)}
                onFocus={() => pauseTimer(toast.id)}
                onBlur={() => scheduleDismiss(toast.id, toast.duration)}
                className={`nua-toast-enter pointer-events-auto flex items-start gap-3 rounded-xl border border-white/10 border-l-4 ${accent} bg-toast p-3.5 text-white shadow-xl shadow-slate-950/25`}
              >
                <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${icon}`} aria-hidden="true" />
                <div className="flex-1 text-xs font-medium leading-relaxed text-white">{toast.message}</div>
                <button
                  type="button"
                  onClick={() => removeToast(toast.id)}
                  className="shrink-0 rounded p-0.5 text-white/65 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white/70"
                  aria-label="Close notification"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            );
          })}
        </div>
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
