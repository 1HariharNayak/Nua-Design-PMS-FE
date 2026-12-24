import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';
import { ROUTE_LABELS } from '../../constants/navigation';
import { useAuth } from '../../context/AuthContext';

export function Breadcrumbs() {
  const location = useLocation();
  const { isAdmin } = useAuth();
  const pathnames = location.pathname.split('/').filter(Boolean);

  if (pathnames.length === 0) {
    return (
      <nav aria-label="Breadcrumb" className="flex items-center text-xs text-muted font-medium">
        <span className="flex items-center gap-1.5 text-ink font-semibold">
          <Home className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
          <span>Dashboard Overview</span>
        </span>
      </nav>
    );
  }

  const getLabel = (segment, index) => {
    if (segment === 'tasks' && isAdmin) return 'All Tasks';
    if (ROUTE_LABELS[segment]) return ROUTE_LABELS[segment];
    if (index > 0 && pathnames[index - 1] === 'projects') {
      return `Project ${decodeURIComponent(segment)}`;
    }
    return segment.charAt(0).toUpperCase() + segment.slice(1);
  };

  return (
    <nav
      aria-label="Breadcrumb"
      className="flex items-center text-xs text-muted font-medium space-x-1.5 overflow-hidden"
    >
      <Link
        to="/"
        className="flex items-center gap-1 hover:text-ink transition-colors shrink-0 p-1 rounded"
        aria-label="Dashboard Overview"
      >
        <Home className="w-3.5 h-3.5 text-muted hover:text-accent" aria-hidden="true" />
      </Link>

      {pathnames.map((segment, index) => {
        const routeTo = `/${pathnames.slice(0, index + 1).join('/')}`;
        const isLast = index === pathnames.length - 1;
        const label = getLabel(segment, index);

        return (
          <React.Fragment key={routeTo}>
            <ChevronRight className="w-3.5 h-3.5 text-muted/70 shrink-0" aria-hidden="true" />
            {isLast ? (
              <span
                aria-current="page"
                className="text-ink font-semibold truncate max-w-[200px] sm:max-w-xs"
              >
                {label}
              </span>
            ) : (
              <Link
                to={routeTo}
                className="hover:text-accent transition-colors truncate shrink-0"
              >
                {label}
              </Link>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}

export default Breadcrumbs;
