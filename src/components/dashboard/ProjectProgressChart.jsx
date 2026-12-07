import { useNavigate } from 'react-router-dom';
import { ArrowUpRight, Building2 } from 'lucide-react';
import { StatusBadge } from '../common/Badge';
import { EmptyState } from '../common/EmptyState';

export function ProjectProgressChart({ projects = [] }) {
  const navigate = useNavigate();

  return (
    <div className="bg-card rounded-xl border border-hairline p-5 shadow-xs flex flex-col justify-between h-full">
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="flex items-center gap-1.5 mb-0.5">
            <Building2 className="w-4 h-4 text-accent" aria-hidden="true" />
            <h2 className="text-sm sm:text-base font-bold text-ink">
              Project Progress Overview
            </h2>
          </div>
          <p className="text-xs text-muted">
            Active construction phases and architectural deliverable completion rates
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/projects')}
          className="text-xs font-semibold text-accent hover:text-accent-hover flex items-center gap-1 cursor-pointer shrink-0"
        >
          <span>All Projects</span>
          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>

      {projects.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No projects loaded yet"
          description="Live project progress metrics will populate automatically once Phase 5 & Phase 7 APIs are connected."
        />
      ) : (
        <div className="space-y-3">
          {projects.slice(0, 5).map((proj) => {
            let barColor = 'bg-accent';
            if (proj.status === 'Delayed' || proj.status === 'Overdue') barColor = 'bg-danger';
            else if (proj.status === 'On Hold') barColor = 'bg-warning';
            else if (proj.status === 'Completed') barColor = 'bg-success';
            else if (proj.status === 'Under Review') barColor = 'bg-purple';
            else if (proj.status === 'Pending' || proj.status === 'Not Started') barColor = 'bg-slate-token';

            return (
              <div
                key={proj.id}
                onClick={() => navigate(`/projects/${proj.id}`)}
                className="p-3 rounded-lg hover:bg-row-hover border border-divider hover:border-hairline transition-all cursor-pointer group"
              >
                <div className="flex items-center justify-between text-xs mb-1.5 gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-semibold text-ink group-hover:text-accent truncate">
                      {proj.name}
                    </span>
                    {proj.code && (
                      <span className="text-[10px] font-mono text-muted hidden sm:inline">
                        ({proj.code})
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <StatusBadge status={proj.status} size="xs" />
                    <span className="font-mono font-bold text-ink w-10 text-right">
                      {proj.progress}%
                    </span>
                  </div>
                </div>

                <div className="w-full bg-subtle h-2 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                    style={{ width: `${proj.progress}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-[11px] text-muted mt-1.5">
                  <span className="truncate">Site: {proj.location}</span>
                  <span className="font-mono text-[10px]">Target: {proj.targetDate || '—'}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default ProjectProgressChart;
