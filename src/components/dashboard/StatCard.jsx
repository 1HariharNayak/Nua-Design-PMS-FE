export function StatCard({
  title,
  value,
  description,
  trend,
  trendPositive = true,
  icon: Icon,
  variant = 'default',
  onClick,
}) {
  const primaryStyle = {
    surfaceBg: 'bg-accent-soft',
    iconBg: 'bg-accent-soft',
    iconColor: 'text-accent',
    iconBorder: 'border-accent-border',
    borderHover: 'hover:border-accent/50',
  };

  const variantStyles = {
    default: {
      surfaceBg: 'bg-card',
      iconBg: 'bg-canvas',
      iconColor: 'text-ink',
      iconBorder: 'border-hairline',
      borderHover: 'hover:border-input-border',
    },
    primary: primaryStyle,
    bronze: primaryStyle,
    sage: {
      surfaceBg: 'bg-info-soft',
      iconBg: 'bg-info-soft',
      iconColor: 'text-info-text',
      iconBorder: 'border-info-border',
      borderHover: 'hover:border-info/50',
    },
    success: {
      surfaceBg: 'bg-success-soft',
      iconBg: 'bg-success-soft',
      iconColor: 'text-success-text',
      iconBorder: 'border-success-border',
      borderHover: 'hover:border-success/50',
    },
    warning: {
      surfaceBg: 'bg-warning-soft',
      iconBg: 'bg-warning-soft',
      iconColor: 'text-warning-text',
      iconBorder: 'border-warning-border',
      borderHover: 'hover:border-warning/50',
    },
    danger: {
      surfaceBg: 'bg-danger-soft',
      iconBg: 'bg-danger-soft',
      iconColor: 'text-danger-text',
      iconBorder: 'border-danger-border',
      borderHover: 'hover:border-danger/50',
    },
    info: {
      surfaceBg: 'bg-info-soft',
      iconBg: 'bg-info-soft',
      iconColor: 'text-info-text',
      iconBorder: 'border-info-border',
      borderHover: 'hover:border-info/50',
    },
    purple: {
      surfaceBg: 'bg-purple-soft',
      iconBg: 'bg-purple-soft',
      iconColor: 'text-purple-text',
      iconBorder: 'border-purple-border',
      borderHover: 'hover:border-purple/50',
    },
  };

  const style = variantStyles[variant] || variantStyles.default;

  return (
    <div
      onClick={onClick}
      className={`${style.surfaceBg} rounded-xl border border-hairline p-4.5 shadow-xs transition-all duration-200 select-none flex flex-col justify-between ${
        onClick ? 'cursor-pointer hover:shadow-sm hover:-translate-y-0.5' : ''
      } ${style.borderHover}`}
    >
      <div>
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <span className="text-xs font-medium text-muted">{title}</span>
          <div
            className={`w-8 h-8 rounded-lg ${style.iconBg} ${style.iconColor} border ${style.iconBorder} flex items-center justify-center shrink-0`}
          >
            {Icon && <Icon className="w-4 h-4" aria-hidden="true" />}
          </div>
        </div>

        <div className="font-heading text-2xl sm:text-3xl font-bold text-ink tracking-tight leading-none mb-1">
          {value}
        </div>
      </div>

      {(description || trend) && (
        <div className="mt-3 pt-2.5 border-t border-divider flex items-center justify-between text-[11px] text-muted leading-none">
          <span className="truncate pr-1">{description}</span>
          {trend && (
            <span
              className={`font-medium shrink-0 ${
                trendPositive ? 'text-success' : 'text-danger'
              }`}
            >
              {trend}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export default StatCard;
