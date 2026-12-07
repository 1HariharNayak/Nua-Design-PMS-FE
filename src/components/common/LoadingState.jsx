import { Loader2 } from 'lucide-react';

export function Spinner({ size = 'md', label = 'Loading...', className = '' }) {
  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-7 h-7',
  };

  return (
    <div role="status" className={`inline-flex items-center gap-2 text-muted ${className}`}>
      <Loader2 className={`${sizes[size] || sizes.md} animate-spin text-accent`} aria-hidden="true" />
      <span className="text-xs font-medium">{label}</span>
    </div>
  );
}

export function Skeleton({ className = 'h-4 w-full' }) {
  return <div className={`animate-pulse rounded-md bg-subtle ${className}`} aria-hidden="true" />;
}

export function CardSkeleton() {
  return (
    <div className="bg-card rounded-xl border border-hairline p-5 space-y-3 shadow-xs">
      <div className="flex items-center justify-between">
        <Skeleton className="h-3.5 w-28" />
        <Skeleton className="h-8 w-8 rounded-lg" />
      </div>
      <Skeleton className="h-7 w-20" />
      <div className="pt-2 border-t border-divider flex justify-between">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-3 w-12" />
      </div>
    </div>
  );
}

export function TableSkeleton({ columns = 5, rows = 5 }) {
  return (
    <div className="bg-card rounded-xl border border-hairline shadow-xs overflow-hidden p-4 space-y-3">
      <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
        {Array.from({ length: columns }).map((_, i) => (
          <Skeleton key={`head-${i}`} className="h-4 w-full" />
        ))}
      </div>
      <div className="divide-y divide-divider space-y-2.5 pt-2">
        {Array.from({ length: rows }).map((_, r) => (
          <div
            key={`row-${r}`}
            className="grid gap-3 pt-2.5"
            style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
          >
            {Array.from({ length: columns }).map((_, c) => (
              <Skeleton key={`cell-${r}-${c}`} className="h-4 w-full" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function PageLoader({ label = 'Preparing architectural workspace...' }) {
  return (
    <div className="min-h-[320px] flex flex-col items-center justify-center bg-card rounded-xl border border-hairline p-8">
      <Spinner size="lg" label={label} />
    </div>
  );
}
