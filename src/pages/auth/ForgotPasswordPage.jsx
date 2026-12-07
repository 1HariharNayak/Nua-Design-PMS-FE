import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, ArrowLeft, CheckCircle2, Mail, Send } from 'lucide-react';
import { AuthLayout } from './AuthLayout';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { authService } from '../../services/authService';
import { extractApiError } from '../../services/apiClient';
import { isDevPreviewEnabled } from '../../services/devAuthPreview';
import { useToast } from '../../context/ToastContext';

const forgotSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Corporate email is required')
    .email('Enter a valid email address'),
});

export function ForgotPasswordPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [serverError, setServerError] = useState('');
  const [submittedEmail, setSubmittedEmail] = useState('');
  const [isDevSimulated, setIsDevSimulated] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(forgotSchema),
    mode: 'onTouched',
    defaultValues: { email: '' },
  });

  const onSubmit = async ({ email }) => {
    setServerError('');
    try {
      await authService.forgotPassword({ email });
      setSubmittedEmail(email);
      setIsDevSimulated(false);
      showToast('Password reset instructions dispatched');
    } catch (error) {
      const status = error?.response?.status;
      if ((status === 404 || error?.code === 'ERR_NETWORK') && isDevPreviewEnabled()) {
        setSubmittedEmail(email);
        setIsDevSimulated(true);
        showToast('Preview confirmation shown (backend email flow connects in Phase 3)', 'info');
        return;
      }
      setServerError(extractApiError(error, 'Unable to process reset request.'));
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
        <h1 className="text-lg sm:text-xl font-bold text-ink">Reset Account Access</h1>
        <p className="text-xs text-muted mt-1">
          Enter your corporate email to receive a password recovery link.
        </p>
      </div>

      {submittedEmail ? (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-success-soft border border-success-border text-success-text text-xs space-y-2">
            <div className="flex items-center gap-2 font-semibold text-sm">
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Recovery Request Submitted</span>
            </div>
            <p className="leading-relaxed">
              If an account exists for <strong className="font-semibold">{submittedEmail}</strong>, reset instructions have been prepared.
            </p>
            {isDevSimulated && (
              <p className="text-[11px] bg-card/80 p-2 rounded border border-success-border text-ink">
                Phase 2 UI Preview: Backend <code className="font-mono">/api/v1/auth/forgot-password</code> will connect in Phase 3.
              </p>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <Button
              variant="primary"
              size="md"
              className="flex-1"
              onClick={() => navigate('/reset-password')}
            >
              Proceed to Reset Form
            </Button>
            <Button
              variant="secondary"
              size="md"
              className="flex-1"
              onClick={() => navigate('/login')}
            >
              Return to Login
            </Button>
          </div>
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
              label="Corporate Email"
              type="email"
              autoComplete="email"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="name@nuadesigns.com"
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
              loadingText="Sending instructions..."
              icon={Send}
              className="w-full"
            >
              Send Reset Instructions
            </Button>
          </form>
        </>
      )}
    </AuthLayout>
  );
}

export default ForgotPasswordPage;
