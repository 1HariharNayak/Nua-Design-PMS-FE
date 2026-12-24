import { useEffect, useSyncExternalStore } from 'react';
import { useNavigate } from 'react-router-dom';
import './PostLoginTransition.css';

let currentTransition = null;
let nextTransitionId = 0;
const listeners = new Set();

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

const getSnapshot = () => currentTransition;

const notify = () => {
  listeners.forEach((listener) => listener());
};

export function usePostLoginTransition() {
  return useSyncExternalStore(subscribe, getSnapshot, () => null);
}

export function beginPostLoginTransition(destination) {
  const id = ++nextTransitionId;
  currentTransition = { id, destination, ready: false };
  notify();
  return id;
}

export function completePostLoginTransition(id) {
  if (!currentTransition || currentTransition.id !== id) return;
  currentTransition = { ...currentTransition, ready: true };
  notify();
}

export function cancelPostLoginTransition(id) {
  if (!currentTransition || currentTransition.id !== id) return;
  currentTransition = null;
  notify();
}

export function PostLoginTransition({ transition }) {
  const navigate = useNavigate();

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    const timeout = window.setTimeout(() => {
      navigate(transition.destination, { replace: true });
      cancelPostLoginTransition(transition.id);
    }, prefersReducedMotion ? 100 : 1080);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [navigate, transition.destination, transition.id]);

  return (
    <div
      role="status"
      aria-label="Opening your workspace"
      className="fixed inset-0 z-[100] flex min-h-dvh items-center justify-center overflow-hidden bg-canvas text-ink"
    >
      <span className="sr-only" aria-live="polite">
        Authentication successful. Opening your workspace.
      </span>
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,var(--color-brand-transition-accent),transparent_58%)]"
      />
      <div className="relative flex w-full max-w-sm flex-col items-center px-8 nua-post-login-content">
        <div className="w-full max-w-[340px] rounded-lg bg-white px-5 py-4 shadow-xl shadow-[#101B31]/10 ring-1 ring-[#101B31]/5 nua-post-login-logo">
          <img
            src="/assets/nua-design-studio-logo.png"
            alt="NUA Design Studio — Neo Urban Architects"
            className="block h-auto w-full object-contain"
            width="640"
            height="170"
          />
        </div>
        <div
          aria-hidden="true"
          className="mt-8 h-px w-36 origin-center bg-gradient-to-r from-transparent via-accent to-transparent nua-post-login-rule"
        />
      </div>
    </div>
  );
}

export default PostLoginTransition;
