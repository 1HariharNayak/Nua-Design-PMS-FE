import { Layers } from 'lucide-react';
import { Button } from './Button';

export function EmptyState({
  icon: Icon = Layers,
  title = 'No records found',
  description = 'There are currently no items matching your criteria in this view.',
  actionText,
  onAction,
}) {
  return (
    <div className="flex flex-col items-center justify-center p-10 sm:p-12 text-center bg-card rounded-xl border border-dashed border-hairline">
      <div className="w-12 h-12 rounded-full bg-canvas border border-hairline flex items-center justify-center text-accent mb-4">
        <Icon className="w-6 h-6" aria-hidden="true" />
      </div>
      <h2 className="text-sm font-semibold text-ink mb-1">{title}</h2>
      <p className="text-xs text-muted max-w-sm mb-5 leading-relaxed">{description}</p>
      {actionText && onAction && (
        <Button onClick={onAction} size="sm" variant="primary">
          {actionText}
        </Button>
      )}
    </div>
  );
}

export default EmptyState;
