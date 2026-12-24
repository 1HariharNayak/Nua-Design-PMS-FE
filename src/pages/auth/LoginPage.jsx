import { useEffect, useState } from 'react';
import { MotionConfig, motion } from 'framer-motion';
import { AuthLayout } from './AuthLayout';
import { AuthTransition } from '../../components/auth/AuthTransition';
import { SignInForm } from '../../components/auth/SignInForm';
import { ForgotPasswordForm } from '../../components/auth/ForgotPasswordForm';
import { PasswordResetSuccess } from '../../components/auth/PasswordResetSuccess';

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
      <AuthLayout variant="split" footerNote="NUA Designs Project Management Platform">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.78, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* Official studio identity. */}
          <div className="flex flex-col items-center pb-5 mb-6 border-b border-divider">
            <div className="w-full max-w-[300px] rounded-md bg-white px-3 py-2">
              <img
                src="/assets/nua-design-studio-logo.png"
                alt="NUA Design Studio — Neo Urban Architects"
                className="block h-auto w-full object-contain"
                width="640"
                height="170"
              />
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
