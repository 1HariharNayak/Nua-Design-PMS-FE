import { useEffect, useState } from 'react';
import { MotionConfig, motion } from 'framer-motion';
import { Building2 } from 'lucide-react';
import { AuthLayout } from './AuthLayout';
import { AuthTransition } from '../../components/auth/AuthTransition';
import { SignInForm } from '../../components/auth/SignInForm';
import { ForgotPasswordForm } from '../../components/auth/ForgotPasswordForm';
import { PasswordResetSuccess } from '../../components/auth/PasswordResetSuccess';
import { APP_CONFIG } from '../../constants/theme';

export const AUTH_VIEW = Object.freeze({
  SIGN_IN: 'sign-in',
  FORGOT_PASSWORD: 'forgot-password',
  EMAIL_SENT: 'email-sent',
});

const RESEND_COOLDOWN_SECONDS = 45;

/**
 * Integrated split-screen authentication experience housing Sign In,
 * Forgot Password, and Password Reset confirmation inside one persistent shell.
 */
export function LoginPage() {
  const [authView, setAuthView] = useState(AUTH_VIEW.SIGN_IN);
  const [direction, setDirection] = useState(1);
  const [draftEmail, setDraftEmail] = useState(undefined);
  const [submittedResetEmail, setSubmittedResetEmail] = useState('');
  const [cooldownSeconds, setCooldownSeconds] = useState(0);

  useEffect(() => {
    if (cooldownSeconds <= 0) return undefined;

    const timer = window.setInterval(() => {
      setCooldownSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [cooldownSeconds]);

  const handleOpenForgotPassword = (currentEmail) => {
    if (currentEmail !== undefined) {
      setDraftEmail(currentEmail);
    }
    setDirection(1);
    setAuthView(AUTH_VIEW.FORGOT_PASSWORD);
  };

  const handleForgotPasswordSuccess = (email) => {
    setDraftEmail(email);
    setSubmittedResetEmail(email);
    setCooldownSeconds(RESEND_COOLDOWN_SECONDS);
    setDirection(1);
    setAuthView(AUTH_VIEW.EMAIL_SENT);
  };

  const handleResendSuccess = () => {
    setCooldownSeconds(RESEND_COOLDOWN_SECONDS);
  };

  const handleBackToSignIn = (currentEmail) => {
    if (currentEmail !== undefined) {
      setDraftEmail(currentEmail);
    }
    setDirection(-1);
    setAuthView(AUTH_VIEW.SIGN_IN);
  };

  return (
    <MotionConfig reducedMotion="user">
      <AuthLayout variant="split">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.78, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* Stationary Brand Lockup preserved across all in-place auth states */}
          <div className="flex items-center gap-3 pb-5 mb-5 border-b border-divider">
            <div className="w-10 h-10 rounded-xl bg-accent text-white flex items-center justify-center shadow-xs shrink-0">
              <Building2 className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <div className="font-heading text-lg font-extrabold text-ink tracking-tight leading-none">
                {APP_CONFIG.name}
              </div>
              <div className="text-[11px] text-muted font-medium mt-0.5">
                {APP_CONFIG.subtitle}
              </div>
            </div>
          </div>

          <AuthTransition viewKey={authView} direction={direction}>
            {authView === AUTH_VIEW.SIGN_IN && (
              <SignInForm
                initialEmail={draftEmail}
                onForgotPassword={handleOpenForgotPassword}
              />
            )}

            {authView === AUTH_VIEW.FORGOT_PASSWORD && (
              <ForgotPasswordForm
                initialEmail={draftEmail}
                onSuccess={handleForgotPasswordSuccess}
                onBackToSignIn={handleBackToSignIn}
              />
            )}

            {authView === AUTH_VIEW.EMAIL_SENT && (
              <PasswordResetSuccess
                email={submittedResetEmail}
                cooldownSeconds={cooldownSeconds}
                onResendSuccess={handleResendSuccess}
                onBackToSignIn={() => handleBackToSignIn(submittedResetEmail)}
              />
            )}
          </AuthTransition>
        </motion.div>
      </AuthLayout>
    </MotionConfig>
  );
}

export default LoginPage;
