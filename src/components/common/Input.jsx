import { forwardRef, useId, useState } from 'react';
import { Eye, EyeOff, AlertCircle } from 'lucide-react';

const baseFieldStyles =
  'w-full rounded-lg border bg-input-bg text-sm sm:text-[13px] text-ink placeholder:text-input-placeholder transition-colors focus:bg-card focus:outline-none disabled:opacity-60 disabled:cursor-not-allowed';

export const Input = forwardRef(function Input(
  {
    id,
    label,
    labelRight,
    hint,
    error,
    required = false,
    type,
    onClick,
    leftIcon: LeftIcon,
    rightAdornment,
    className = '',
    containerClassName = '',
    ...props
  },
  ref
) {
  const generatedId = useId();
  const fieldId = id || generatedId;
  const hintId = hint ? `${fieldId}-hint` : undefined;
  const errorId = error ? `${fieldId}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <div className={`space-y-1.5 ${containerClassName}`}>
      {(label || labelRight) && (
        <div className="flex items-center justify-between gap-2">
          {label ? (
            <label htmlFor={fieldId} className="block text-xs font-semibold text-input-label">
              {label}
              {required && (
                <span className="text-danger ml-0.5" aria-hidden="true">
                  *
                </span>
              )}
            </label>
          ) : (
            <span />
          )}
          {labelRight && <div className="shrink-0">{labelRight}</div>}
        </div>
      )}

      {hint && (
        <p id={hintId} className="text-[11px] text-muted">
          {hint}
        </p>
      )}

      <div className="relative flex items-center">
        {LeftIcon && (
          <LeftIcon
            className="w-4 h-4 text-muted absolute left-3 z-10 pointer-events-none"
            aria-hidden="true"
          />
        )}

        <input
          ref={ref}
          id={fieldId}
          type={type}
          required={required}
          onClick={(event) => {
            onClick?.(event);
            if (type === 'date' && !event.defaultPrevented) {
              try {
                event.currentTarget.showPicker?.();
              } catch {
                // The browser may already have opened its native date picker.
              }
            }
          }}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={describedBy}
          className={`${baseFieldStyles} ${LeftIcon ? 'pl-9' : 'px-3'} ${
            rightAdornment ? 'pr-11' : 'pr-3'
          } py-2.5 min-h-[40px] ${
            error
              ? 'border-danger focus:border-danger focus:ring-2 focus:ring-danger/20'
              : 'border-input-border focus:border-accent focus:ring-2 focus:ring-accent/15'
          } ${type === 'date' ? 'cursor-pointer' : ''} ${className}`}
          {...props}
        />

        {rightAdornment && (
          <div className="absolute right-1.5 z-10 flex items-center">{rightAdornment}</div>
        )}
      </div>

      {error && (
        <p id={errorId} className="flex items-center gap-1 text-[11px] font-medium text-danger-text" role="alert">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
});

export const PasswordInput = forwardRef(function PasswordInput(
  { label = 'Password', ...props },
  ref
) {
  const [visible, setVisible] = useState(false);

  return (
    <Input
      ref={ref}
      type={visible ? 'text' : 'password'}
      label={label}
      rightAdornment={
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => setVisible((v) => !v)}
          aria-pressed={visible}
          aria-label={visible ? 'Hide password' : 'Show password'}
          className="w-8 h-8 flex items-center justify-center rounded-md text-muted hover:text-ink hover:bg-subtle transition-colors cursor-pointer"
        >
          {visible ? (
            <EyeOff className="w-4 h-4" aria-hidden="true" />
          ) : (
            <Eye className="w-4 h-4" aria-hidden="true" />
          )}
        </button>
      }
      {...props}
    />
  );
});

export const Textarea = forwardRef(function Textarea(
  { id, label, hint, error, required = false, rows = 3, className = '', containerClassName = '', ...props },
  ref
) {
  const generatedId = useId();
  const fieldId = id || generatedId;
  const hintId = hint ? `${fieldId}-hint` : undefined;
  const errorId = error ? `${fieldId}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <div className={`space-y-1.5 ${containerClassName}`}>
      {label && (
        <label htmlFor={fieldId} className="block text-xs font-semibold text-input-label">
          {label}
          {required && (
            <span className="text-danger ml-0.5" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      {hint && (
        <p id={hintId} className="text-[11px] text-muted">
          {hint}
        </p>
      )}
      <textarea
        ref={ref}
        id={fieldId}
        rows={rows}
        required={required}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy}
        className={`${baseFieldStyles} px-3 py-2.5 ${
          error
            ? 'border-danger focus:border-danger focus:ring-2 focus:ring-danger/20'
            : 'border-input-border focus:border-accent focus:ring-2 focus:ring-accent/15'
        } ${className}`}
        {...props}
      />
      {error && (
        <p id={errorId} className="flex items-center gap-1 text-[11px] font-medium text-danger-text" role="alert">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
});
