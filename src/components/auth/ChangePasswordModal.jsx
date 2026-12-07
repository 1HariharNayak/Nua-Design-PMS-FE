import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, CheckCircle2, KeyRound, Lock } from 'lucide-react';
import { Modal } from '../common/Modal';
import { PasswordInput } from '../common/Input';
import { Button } from '../common/Button';
import { authService } from '../../services/authService';
import { extractApiError } from '../../services/apiClient';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z
      .string()
      .min(8, 'New password must be at least 8 characters')
      .regex(/[A-Z]/, 'Include at least one uppercase letter')
      .regex(/[a-z]/, 'Include at least one lowercase letter')
      .regex(/[0-9]/, 'Include at least one number'),
    confirmPassword: z.string().min(1, 'Please confirm your new password'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'New passwords do not match',
    path: ['confirmPassword'],
  });

export function ChangePasswordModal({ isOpen, onClose }) {
  const { isDevPreviewSession } = useAuth();
  const { showToast } = useToast();
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(changePasswordSchema),
    mode: 'onTouched',
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  const handleClose = () => {
    setServerError('');
    reset();
    onClose();
  };

  const onSubmit = async ({ currentPassword, newPassword }) => {
    setServerError('');
    if (isDevPreviewSession) {
      showToast('Sign in with a real database user to change password on the backend', 'info');
      handleClose();
      return;
    }

    try {
      await authService.changePassword({ currentPassword, newPassword });
      showToast('Password updated and active sessions rotated');
      handleClose();
    } catch (error) {
      setServerError(extractApiError(error, 'Failed to update password.'));
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Change Account Password"
      subtitle="Available to all roles for personal workspace security"
      maxWidth="max-w-md"
    >
      <div className="space-y-4">
        {isDevPreviewSession && (
          <div className="flex items-start gap-2.5 p-3 rounded-lg bg-info-soft border border-info-border text-info-text text-xs">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              Dev Preview session active. Sign in with a seeded account to update MongoDB credentials.
            </span>
          </div>
        )}

        {serverError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 p-3 rounded-lg bg-danger-soft border border-danger-border text-danger-text text-xs"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{serverError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-3.5">
          <PasswordInput
            label="Current Password"
            autoComplete="current-password"
            placeholder="Enter current password"
            leftIcon={KeyRound}
            required
            error={errors.currentPassword?.message}
            {...register('currentPassword')}
          />

          <PasswordInput
            label="New Password"
            autoComplete="new-password"
            placeholder="Minimum 8 chars (upper, lower, number)"
            leftIcon={Lock}
            required
            error={errors.newPassword?.message}
            {...register('newPassword')}
          />

          <PasswordInput
            label="Confirm New Password"
            autoComplete="new-password"
            placeholder="Re-enter new password"
            leftIcon={Lock}
            required
            error={errors.confirmPassword?.message}
            {...register('confirmPassword')}
          />

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" size="sm" onClick={handleClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              isLoading={isSubmitting}
              loadingText="Updating..."
            >
              Update Password
            </Button>
          </div>
        </form>
      </div>
    </Modal>
  );
}

export default ChangePasswordModal;
