import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { AlertCircle, ArrowLeft, CheckCircle2, MailCheck, RotateCw } from 'lucide-react';
import { Button } from '../common/Button';
import { LOGIN_UI_CONFIG } from '../../constants/loginUiConfig';
import { extractApiError } from '../../services/apiClient';
import { authService } from '../../services/authService';

const EASE_OUT = [0.22, 1, 0.36, 1];

/**
 * Partially masks the local-part of an email address while preserving domain clarity.
 */
function maskEmail(email = '') {
  const trimmed = String(email).trim();
  const atIndex = trimmed.indexOf('@');
  if (atIndex <= 0) return trimmed;

  const localPart = trimmed.slice(0, atIndex);
  const domainPart = trimmed.slice(atIndex + 1);

  if (localPart.length === 1) {
    return `*@${domainPart}`;
  }
  if (localPart.length === 2) {
    return `${localPart[0]}*@${domainPart}`;
  }
  if (localPart.length === 3) {
    return `${localPart[0]}*${localPart[2]}@${domainPart}`;
  }

  return `${localPart.slice(0, 2)}***${localPart.slice(-1)}@${domainPart}`;
}

/**
 * In-place confirmation state rendered only after backend forgot-password confirmation.
 */
export function PasswordResetSuccess({
  email,
  cooldownSeconds = 0,
  onResendSuccess,
  onBackToSignIn,
}) {
  const shouldReduceMotion = useReducedMotion();
  const headingRef = useRef(null);
  const [isResending, setIsResending] = useState(false);
  const [resendError, setResendError] = useState('');
  const [resentNotice, setResentNotice] = useState(false);

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  const handleResend = async () => {
    if (!email || isResending || cooldownSeconds > 0) return;
    setResendError('');
    setResentNotice(false);
    setIsResending(true);

    try {
      await authService.forgotPassword({ email });
      setResentNotice(true);
      onResendSuccess?.();
    } catch (error) {
      setResendError(
        extractApiError(
          error,
          'Unable to resend password reset instructions right now. Please try again.'
        )
      );
    } finally {
      setIsResending(false);
    }
  };

  const maskedEmail = maskEmail(email);

  return (
    <div className="space-y-4">
      <div className="flex flex-col items-start">
        <motion.div
          initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.78 }}
          animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1 }}
          transition={{ duration: 0.36, delay: 0.04, ease: EASE_OUT }}
          className="w-12 h-12 rounded-2xl bg-accent-soft border border-accent-border text-accent flex items-center justify-center mb-4"
        >
          <MailCheck className="w-6 h-6" aria-hidden="true" />
        </motion.div>

        <motion.div
          initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
          animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
          transition={{ duration: 0.34, delay: 0.08, ease: EASE_OUT }}
        >
          {LOGIN_UI_CONFIG.showHeroText ? (
            <h2
              ref={headingRef}
              tabIndex={-1}
              className="text-xl font-bold text-ink tracking-tight outline-none"
            >
              Check your inbox
            </h2>
          ) : (
            <h1
              ref={headingRef}
              tabIndex={-1}
              className="text-xl font-bold text-ink tracking-tight outline-none"
            >
              Check your inbox
            </h1>
          )}
          <p className="text-xs text-muted mt-1 leading-relaxed">
            If an account exists for this email address, password reset instructions will be sent
            to your registered email.
          </p>
        </motion.div>
      </div>

      {maskedEmail && (
        <div className="rounded-lg bg-subtle border border-hairline px-3.5 py-2.5 flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-muted">Destination email</span>
          <span className="text-xs font-mono font-semibold text-ink break-all">{maskedEmail}</span>
        </div>
      )}

      {resendError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 p-3 rounded-lg bg-danger-soft border border-danger-border text-danger-text text-xs"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{resendError}</span>
        </div>
      )}

      {resentNotice && !resendError && (
        <div
          role="status"
          className="flex items-start gap-2.5 p-3 rounded-lg bg-accent-soft border border-accent-border text-accent text-xs"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>A fresh password reset request has been submitted.</span>
        </div>
      )}

      <div className="space-y-2.5 pt-1">
        <Button
          type="button"
          variant="primary"
          size="md"
          icon={ArrowLeft}
          iconPosition="left"
          onClick={onBackToSignIn}
          className="w-full font-semibold transition-all duration-200"
        >
          Back to Sign In
        </Button>

        <Button
          type="button"
          variant="secondary"
          size="md"
          icon={RotateCw}
          iconPosition="left"
          isLoading={isResending}
          loadingText="Sending..."
          disabled={cooldownSeconds > 0}
          onClick={handleResend}
          className="w-full font-medium transition-all duration-200"
        >
          {cooldownSeconds > 0 ? `Resend Email (${cooldownSeconds}s)` : 'Resend Email'}
        </Button>
      </div>
    </div>
  );
}

export default PasswordResetSuccess;
