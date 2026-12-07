import { forwardRef, useId } from 'react';
import { ChevronDown, AlertCircle } from 'lucide-react';

export const Select = forwardRef(function Select(
  {
    id,
    label,
    hint,
    error,
    required = false,
    options = [],
    placeholder,
    className = '',
    containerClassName = '',
    children,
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

      <div className="relative">
        <select
          ref={ref}
          id={fieldId}
          required={required}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={describedBy}
          className={`w-full appearance-none rounded-lg border bg-input-bg pl-3 pr-9 py-2 min-h-[38px] text-xs font-medium text-ink transition-colors focus:bg-card focus:outline-none cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${
            error
              ? 'border-danger focus:border-danger focus:ring-2 focus:ring-danger/20'
              : 'border-input-border focus:border-accent focus:ring-2 focus:ring-accent/15'
          } ${className}`}
          {...props}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.length > 0
            ? options.map((opt) =>
                typeof opt === 'string' ? (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ) : (
                  <option key={opt.value} value={opt.value} disabled={opt.disabled}>
                    {opt.label}
                  </option>
                )
              )
            : children}
        </select>

        <ChevronDown
          className="w-4 h-4 text-muted absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
          aria-hidden="true"
        />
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

export default Select;
