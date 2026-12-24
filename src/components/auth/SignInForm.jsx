import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, ArrowRight, Lock, Mail, ShieldCheck } from 'lucide-react';
import { Input, PasswordInput } from '../common/Input';
import { Button } from '../common/Button';
import {
  beginPostLoginTransition,
  cancelPostLoginTransition,
  completePostLoginTransition,
} from './PostLoginTransition';
import { ROLES } from '../../constants/domain';
import { LOGIN_UI_CONFIG } from '../../constants/loginUiConfig';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const REMEMBER_EMAIL_KEY = 'nua_pm_remember_email';

const getRememberedEmail = () => {
  try {
    return localStorage.getItem(REMEMBER_EMAIL_KEY) || '';
  } catch {
    return '';
  }
};

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Corporate email is required')
    .email('Enter a valid email address'),
  password: z
    .string()
    .min(1, 'Password is required')
    .min(6, 'Password must be at least 6 characters'),
});

/**
 * Corporate credential sign-in form rendered inside LoginPage's in-place auth card.
 */
export function SignInForm({ initialEmail, onForgotPassword }) {
  const { login, enterDevPreview, devPreviewAvailable } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [serverError, setServerError] = useState('');
  const [rememberMe, setRememberMe] = useState(() => Boolean(getRememberedEmail()));

  const redirectTo = location.state?.from?.pathname || '/';
  const defaultEmail = initialEmail !== undefined ? initialEmail : getRememberedEmail();

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    mode: 'onTouched',
    defaultValues: {
      email: defaultEmail,
      password: '',
    },
  });

  const onSubmit = async (values) => {
    setServerError('');
    try {
      if (rememberMe) {
        localStorage.setItem(REMEMBER_EMAIL_KEY, values.email.trim());
      } else {
        localStorage.removeItem(REMEMBER_EMAIL_KEY);
      }
    } catch {
      // Ignore storage access errors in strict privacy modes
    }

    const transitionId = beginPostLoginTransition(redirectTo);
    const result = await login(values);
    if (result.success) {
      completePostLoginTransition(transitionId);
      showToast(`Signed in as ${result.user?.name || values.email}`);
    } else {
      cancelPostLoginTransition(transitionId);
      setServerError(result.error);
    }
  };

  const handleDevPreview = (role, label) => {
    setServerError('');
    const result = enterDevPreview(role);
    if (result.success) {
      showToast(`Entered ${label} UI preview`, 'info');
      navigate(redirectTo, { replace: true });
    }
  };

  return (
    <div>
      <div className="mb-6">
        {LOGIN_UI_CONFIG.showHeroText ? (
          <h2 className="text-[1.35rem] sm:text-2xl font-bold text-ink tracking-tight leading-tight">Welcome back</h2>
        ) : (
          <h1 className="text-[1.35rem] sm:text-2xl font-bold text-ink tracking-tight leading-tight">Welcome back</h1>
        )}
        <p className="text-[13px] text-muted mt-1.5 leading-relaxed">
          Sign in with your corporate credentials to access projects and milestones.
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
          id="login-email"
          label="Corporate Email"
          type="email"
          autoComplete="username"
          spellCheck={false}
          enterKeyHint="next"
          placeholder="name@nuadesigns.local"
          leftIcon={Mail}
          required
          error={errors.email?.message}
          {...register('email')}
        />

        <PasswordInput
          id="login-password"
          label="Password"
          autoComplete="current-password"
          enterKeyHint="done"
          placeholder="Enter your password"
          leftIcon={Lock}
          required
          error={errors.password?.message}
          {...register('password')}
        />

        <div className="flex items-center justify-between gap-3 pt-0.5">
          <label
            htmlFor="remember-me"
            className="inline-flex items-center gap-2 text-xs text-muted hover:text-ink cursor-pointer select-none min-h-9 rounded-md pr-2 transition-colors"
          >
            <input
              id="remember-me"
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 rounded border-input-border text-accent accent-accent cursor-pointer"
            />
            <span>Remember me</span>
          </label>

          <button
            type="button"
            onClick={() => onForgotPassword?.(getValues('email')?.trim() || '')}
            className="inline-flex min-h-9 items-center text-xs font-semibold text-accent hover:text-accent-hover hover:underline cursor-pointer rounded-md px-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 focus-visible:ring-offset-1 transition-colors duration-200"
          >
            Forgot password?
          </button>
        </div>

        <Button
          type="submit"
          variant="primary"
          size="md"
          isLoading={isSubmitting}
          loadingText="Authenticating..."
          icon={ArrowRight}
          iconPosition="right"
          className="w-full min-h-12 rounded-xl text-sm font-semibold mt-1 shadow-md shadow-accent/20 hover:shadow-lg hover:shadow-accent/25 active:scale-[0.99] focus-visible:ring-4 focus-visible:ring-accent/20 transition-all duration-200"
        >
          Sign In
        </Button>
      </form>

      {/* Isolated Development UI Preview (disabled in production builds and temporarily hidden via LOGIN_UI_CONFIG) */}
      {LOGIN_UI_CONFIG.showDevelopmentRolePreview && devPreviewAvailable && (
        <div className="mt-6 pt-5 border-t border-divider">
          <div className="text-[10px] uppercase font-bold tracking-wider text-muted mb-2 flex items-center justify-between">
            <span>Development Role Preview</span>
            <ShieldCheck className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
          </div>
          <p className="text-[11px] text-muted mb-2.5">
            Inspect role-scoped views locally during development.
          </p>

          <div className="space-y-1.5">
            {[
              {
                role: ROLES.SUPER_ADMIN,
                title: 'Super Admin Preview',
                desc: 'Full portfolio, team & governance controls',
              },
              {
                role: ROLES.ADMIN,
                title: 'Admin PM Preview',
                desc: 'Assigned sites, task assignment & deliverable review',
              },
              {
                role: ROLES.EMPLOYEE,
                title: 'Employee Preview',
                desc: 'Assigned deliverables, progress & drawing uploads',
              },
            ].map((item) => (
              <button
                key={item.role}
                type="button"
                onClick={() => handleDevPreview(item.role, item.title)}
                className="w-full flex items-center justify-between px-3 py-2 rounded-lg border border-hairline hover:border-accent hover:bg-row-hover text-left transition-colors duration-200 group cursor-pointer"
              >
                <div>
                  <div className="text-xs font-semibold text-ink group-hover:text-accent">
                    {item.title}
                  </div>
                  <div className="text-[10px] text-muted">{item.desc}</div>
                </div>
                <span className="text-xs font-semibold text-accent opacity-80 group-hover:opacity-100">
                  Open →
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default SignInForm;
