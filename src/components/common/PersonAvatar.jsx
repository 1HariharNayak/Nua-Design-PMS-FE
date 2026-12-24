import { useEffect, useState } from 'react';

const displayName = (person) => String(person?.fullName || person?.name || '').trim() || 'Unnamed member';

function initials(name) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length > 1) return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  return (parts[0] || '?').slice(0, 2).toUpperCase();
}

const avatarTones = [
  'bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/40 dark:text-blue-200 dark:border-blue-700',
  'bg-teal-100 text-teal-700 border-teal-200 dark:bg-teal-900/40 dark:text-teal-200 dark:border-teal-700',
  'bg-violet-100 text-violet-700 border-violet-200 dark:bg-violet-900/40 dark:text-violet-200 dark:border-violet-700',
  'bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/40 dark:text-amber-200 dark:border-amber-700',
  'bg-rose-100 text-rose-700 border-rose-200 dark:bg-rose-900/40 dark:text-rose-200 dark:border-rose-700',
  'bg-cyan-100 text-cyan-700 border-cyan-200 dark:bg-cyan-900/40 dark:text-cyan-200 dark:border-cyan-700',
  'bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-900/40 dark:text-emerald-200 dark:border-emerald-700',
  'bg-indigo-100 text-indigo-700 border-indigo-200 dark:bg-indigo-900/40 dark:text-indigo-200 dark:border-indigo-700',
];

function toneFor(name) {
  return avatarTones[[...initials(name)].reduce((hash, letter) => (hash * 31 + letter.charCodeAt(0)) >>> 0, 7) % avatarTones.length];
}

export function PersonAvatar({ person, size = 'sm', className = '', style }) {
  const name = displayName(person);
  const source = person?.avatarUrl || person?.profileImageUrl || person?.profileImage || person?.photoUrl || '';
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => setImageFailed(false), [source]);

  const sizeClass = size === 'xs' ? 'h-6 w-6 text-[9px]' : size === 'md' ? 'h-9 w-9 text-xs' : size === 'lg' ? 'h-10 w-10 text-xs' : 'h-7 w-7 text-[10px]';
  const toneClass = source && !imageFailed ? 'bg-accent-soft text-accent border-accent-border' : toneFor(name);

  return (
    <span
      title={name}
      aria-label={name}
      style={style}
      className={`inline-grid shrink-0 place-items-center overflow-hidden rounded-full border font-semibold ${toneClass} ${sizeClass} ${className}`}
    >
      {source && !imageFailed ? <img src={source} alt={name} className="h-full w-full object-cover" onError={() => setImageFailed(true)} /> : initials(name)}
    </span>
  );
}

export default PersonAvatar;
