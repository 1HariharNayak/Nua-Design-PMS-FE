import { Loader2 } from 'lucide-react';

const SIZE_CLASSES = {
  xs: 'text-xs px-2.5 py-1.5 gap-1 min-h-[28px]',
  sm: 'text-xs px-3 py-1.5 gap-1.5 font-medium min-h-[32px]',
  md: 'text-xs sm:text-sm px-3.5 py-2 gap-2 font-medium min-h-[38px]',
  lg: 'text-sm sm:text-base px-4.5 py-2.5 gap-2.5 font-medium min-h-[44px]',
};

const VARIANT_CLASSES = {
  primary:
    'bg-accent hover:bg-accent-hover text-white shadow-xs border border-transparent active:scale-[0.98]',
  secondary:
    'bg-card hover:bg-row-hover text-ink border border-hairline shadow-2xs',
  outline:
    'bg-transparent border border-accent text-accent hover:bg-accent-soft',
  dark:
    'bg-sidebar hover:bg-sidebar-hover text-white shadow-xs border border-sidebar-border',
  ghost:
    'bg-transparent text-muted hover:bg-subtle hover:text-ink border border-transparent',
  danger:
    'bg-danger hover:bg-danger-hover text-white shadow-xs border border-transparent active:scale-[0.98]',
  success:
    'bg-success hover:bg-success-hover text-white shadow-xs border border-transparent active:scale-[0.98]',
  warning:
    'bg-warning-soft hover:brightness-95 text-warning-text border border-warning-border shadow-xs active:scale-[0.98]',
  subtle:
    'bg-accent-soft hover:bg-accent-hover-soft text-accent border border-accent-border',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  icon: Icon,
  iconPosition = 'left',
  isLoading = false,
  loadingText,
  className = '',
  disabled = false,
  onClick,
  type = 'button',
  ...props
}) {
  const isDisabled = disabled || isLoading;
  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;
  const variantClass = VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary;

  return (
    <button
      type={type}
      disabled={isDisabled}
      onClick={onClick}
      className={`inline-flex items-center justify-center font-medium rounded-lg transition-all select-none disabled:opacity-55 disabled:cursor-not-allowed cursor-pointer ${sizeClass} ${variantClass} ${className}`}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="w-4 h-4 shrink-0 animate-spin" aria-hidden="true" />
      ) : (
        Icon && iconPosition === 'left' && <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
      )}
      <span>{isLoading && loadingText ? loadingText : children}</span>
      {!isLoading && Icon && iconPosition === 'right' && (
        <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
      )}
    </button>
  );
}

export default Button;
