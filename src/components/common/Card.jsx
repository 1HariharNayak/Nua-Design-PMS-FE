export function Card({
  children,
  className = '',
  title,
  subtitle,
  action,
  hover = false,
  noPadding = false,
  badge,
  icon: Icon,
  onClick,
  ...props
}) {
  return (
    <div
      onClick={onClick}
      className={`bg-card rounded-xl border border-hairline shadow-xs transition-all duration-200 ${
        hover || onClick ? 'hover:border-hairline-strong hover:shadow-md cursor-pointer' : ''
      } ${className}`}
      {...props}
    >
      {(title || subtitle || action || badge || Icon) && (
        <div className="px-5 py-3.5 border-b border-divider flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            {Icon && (
              <div className="p-2 rounded-lg bg-canvas border border-hairline text-accent shrink-0">
                <Icon className="w-4 h-4" aria-hidden="true" />
              </div>
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                {title && <h2 className="font-semibold text-ink text-sm truncate">{title}</h2>}
                {badge}
              </div>
              {subtitle && <p className="text-xs text-muted mt-0.5">{subtitle}</p>}
            </div>
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      <div className={noPadding ? '' : 'p-5'}>{children}</div>
    </div>
  );
}

export function CardHeader({ title, subtitle, action, className = '' }) {
  return (
    <div className={`flex items-start justify-between pb-3.5 mb-4 border-b border-divider ${className}`}>
      <div>
        <h2 className="text-sm font-semibold text-ink tracking-tight">{title}</h2>
        {subtitle && <p className="text-xs text-muted mt-0.5 leading-relaxed">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0 ml-3">{action}</div>}
    </div>
  );
}

export default Card;
