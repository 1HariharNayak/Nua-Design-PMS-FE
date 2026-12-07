import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, ArrowLeft, ArrowRight, Mail } from 'lucide-react';
import { Input } from '../common/Input';
import { Button } from '../common/Button';
import { LOGIN_UI_CONFIG } from '../../constants/loginUiConfig';
import { extractApiError } from '../../services/apiClient';
import { authService } from '../../services/authService';

const forgotPasswordSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Corporate email is required')
    .email('Enter a valid email address'),
});

/**
 * In-place password recovery request form inside the split-screen LoginPage card.
 */
export function ForgotPasswordForm({ initialEmail = '', onSuccess, onBackToSignIn }) {
  const headingRef = useRef(null);
  const [serverError, setServerError] = useState('');

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(forgotPasswordSchema),
    mode: 'onTouched',
    defaultValues: {
      email: initialEmail,
    },
  });

  const onSubmit = async (values) => {
    setServerError('');
    const submittedEmail = values.email.trim();
    try {
      await authService.forgotPassword({ email: submittedEmail });
      onSuccess?.(submittedEmail);
    } catch (error) {
      setServerError(
        extractApiError(
          error,
          'Unable to process password reset request. Please check your connection and try again.'
        )
      );
    }
  };

  return (
    <div>
      <div className="mb-5">
        {LOGIN_UI_CONFIG.showHeroText ? (
          <h2
            ref={headingRef}
            tabIndex={-1}
            className="text-xl font-bold text-ink tracking-tight outline-none"
          >
            Forgot your password?
          </h2>
        ) : (
          <h1
            ref={headingRef}
            tabIndex={-1}
            className="text-xl font-bold text-ink tracking-tight outline-none"
          >
            Forgot your password?
          </h1>
        )}
        <p className="text-xs text-muted mt-1 leading-relaxed">
          Don&apos;t worry. Enter your registered corporate email address and we&apos;ll help you
          reset your password.
        </p>
      </div>

      {serverError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 p-3 rounded-lg bg-danger-soft border border-danger-border text-danger-text text-xs mb-5"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{serverError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <Input
          id="forgot-email"
          label="Corporate Email"
          type="email"
          autoComplete="email"
          spellCheck={false}
          enterKeyHint="send"
          placeholder="name@nuadesigns.local"
          leftIcon={Mail}
          required
          error={errors.email?.message}
          {...register('email')}
        />

        <Button
          type="submit"
          variant="primary"
          size="md"
          isLoading={isSubmitting}
          loadingText="Sending Reset Link..."
          icon={ArrowRight}
          iconPosition="right"
          className="w-full font-semibold transition-all duration-200"
        >
          Send Reset Link
        </Button>
      </form>

      <div className="mt-5 pt-4 border-t border-divider flex items-center justify-center gap-1.5 text-xs text-muted">
        <span>Remember your password?</span>
        <button
          type="button"
          onClick={() => onBackToSignIn?.(getValues('email')?.trim() || '')}
          className="inline-flex items-center gap-1 font-semibold text-accent hover:text-accent-hover hover:underline cursor-pointer rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 focus-visible:ring-offset-1 transition-colors duration-200"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Back to Sign In</span>
        </button>
      </div>
    </div>
  );
}

export default ForgotPasswordForm;
