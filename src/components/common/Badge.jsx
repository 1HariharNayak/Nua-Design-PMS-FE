import { PRIORITY_COLORS, getStatusStyle } from '../../constants/theme';
import { ROLE_META } from '../../constants/domain';

export function StatusBadge({ status, size = 'sm' }) {
  const sizeClasses =
    size === 'project'
      ? 'h-7 w-[138px] shrink-0 justify-center px-2.5 text-xs whitespace-nowrap'
      : size === 'xs'
      ? 'px-2 py-0.5 text-[10px]'
      : size === 'sm'
      ? 'px-2.5 py-0.5 text-xs'
      : 'px-3 py-1 text-xs';

  const style = getStatusStyle(status);
  const weightClass = size === 'project' ? 'font-semibold' : 'font-medium';

  return (
    <span
      className={`inline-flex items-center ${weightClass} rounded-md border ${style.badge} ${sizeClasses} select-none`}
    >
      <span>{status}</span>
    </span>
  );
}

export function PriorityBadge({ priority, size = 'sm' }) {
  const sizeClasses =
    size === 'xs'
      ? 'px-2 py-0.5 text-[10px]'
      : size === 'sm'
      ? 'px-2.5 py-0.5 text-xs'
      : 'px-3 py-1 text-xs';

  const style = PRIORITY_COLORS[priority] || PRIORITY_COLORS.Low;

  return (
    <span
      className={`inline-flex items-center rounded-md border ${style} ${sizeClasses} select-none`}
    >
      {priority}
    </span>
  );
}

export function TypeBadge({ type }) {
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium bg-subtle text-ink border border-hairline select-none">
      {type}
    </span>
  );
}

export function RoleBadge({ role }) {
  const config = ROLE_META[role] || {
    label: role || 'Member',
    badgeClass: 'bg-subtle text-ink border-hairline',
  };

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider border ${config.badgeClass} select-none`}
    >
      {config.label}
    </span>
  );
}
