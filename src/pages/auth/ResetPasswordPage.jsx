import { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, ArrowLeft, CheckCircle2, KeyRound, Lock } from 'lucide-react';
import { AuthLayout } from './AuthLayout';
import { Input, PasswordInput } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { authService } from '../../services/authService';
import { extractApiError } from '../../services/apiClient';
import { isDevPreviewEnabled } from '../../services/devAuthPreview';
import { useToast } from '../../context/ToastContext';

const resetSchema = z
  .object({
    token: z.string().trim().min(6, 'Valid recovery token is required (at least 6 characters)'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Include at least one uppercase letter')
      .regex(/[a-z]/, 'Include at least one lowercase letter')
      .regex(/[0-9]/, 'Include at least one number'),
    confirmPassword: z.string().min(1, 'Confirm your new password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export function ResetPasswordPage() {
  const { token: paramToken } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const initialToken = paramToken || searchParams.get('token') || '';
  const [serverError, setServerError] = useState('');
  const [resetDone, setResetDone] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(resetSchema),
    mode: 'onTouched',
    defaultValues: {
      token: initialToken,
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async ({ token, password }) => {
    setServerError('');
    try {
      await authService.resetPassword({ token, password });
      setResetDone(true);
      showToast('Password updated successfully');
    } catch (error) {
      const status = error?.response?.status;
      if ((status === 404 || error?.code === 'ERR_NETWORK') && isDevPreviewEnabled()) {
        setResetDone(true);
        showToast('Preview reset validated (backend endpoint connects in Phase 3)', 'info');
        return;
      }
      setServerError(extractApiError(error, 'Failed to reset password. Check your recovery token.'));
    }
  };

  return (
    <AuthLayout>
      <div className="mb-5">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-ink transition-colors mb-3"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Back to Sign In</span>
        </Link>
        <h1 className="text-lg sm:text-xl font-bold text-ink">Set New Password</h1>
        <p className="text-xs text-muted mt-1">
          Choose a strong password for your NUA-PM workspace account.
        </p>
      </div>

      {resetDone ? (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-success-soft border border-success-border text-success-text text-xs space-y-2">
            <div className="flex items-center gap-2 font-semibold text-sm">
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Password Reset Complete</span>
            </div>
            <p className="leading-relaxed">
              Your password validation succeeded. You can now sign in with your updated credentials.
            </p>
          </div>
          <Button
            variant="primary"
            size="md"
            className="w-full"
            onClick={() => navigate('/login')}
          >
            Continue to Sign In
          </Button>
        </div>
      ) : (
        <>
          {serverError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3 rounded-lg bg-danger-soft border border-danger-border text-danger-text text-xs mb-4"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{serverError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
            <Input
              label="Recovery Token"
              type="text"
              autoComplete="one-time-code"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="Paste recovery token from email"
              leftIcon={KeyRound}
              required
              error={errors.token?.message}
              {...register('token')}
            />

            <PasswordInput
              label="New Password"
              hint="Minimum 8 characters with uppercase, lowercase, and a number."
              autoComplete="new-password"
              placeholder="Create a strong password"
              leftIcon={Lock}
              required
              error={errors.password?.message}
              {...register('password')}
            />

            <PasswordInput
              label="Confirm New Password"
              autoComplete="new-password"
              placeholder="Re-enter your new password"
              leftIcon={Lock}
              required
              error={errors.confirmPassword?.message}
              {...register('confirmPassword')}
            />

            <Button
              type="submit"
              variant="primary"
              size="md"
              isLoading={isSubmitting}
              loadingText="Updating password..."
              className="w-full"
            >
              Update Password
            </Button>
          </form>
        </>
      )}
    </AuthLayout>
  );
}

export default ResetPasswordPage;
