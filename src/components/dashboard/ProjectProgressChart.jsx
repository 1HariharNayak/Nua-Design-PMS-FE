import { useNavigate } from 'react-router-dom';
import { ArrowUpRight, Building2, CalendarDays, MapPin } from 'lucide-react';
import { StatusBadge } from '../common/Badge';
import { EmptyState } from '../common/EmptyState';

export function ProjectProgressChart({ projects = [] }) {
  const navigate = useNavigate();

  return (
    <section className="h-full rounded-2xl border border-hairline bg-card p-5 shadow-xs sm:p-6">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <div className="mb-1 flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-accent-border bg-accent-soft text-accent">
              <Building2 className="h-4 w-4" aria-hidden="true" />
            </span>
            <h2 className="text-sm font-bold text-ink sm:text-base">Project Progress</h2>
          </div>
          <p className="text-xs text-muted">
            Progress across projects in this reporting period
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/projects')}
          className="flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-2 text-xs font-semibold text-accent transition-colors hover:bg-accent-soft"
        >
          <span>All Projects</span>
          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>

      {projects.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No projects in this period"
          description="Projects with a start date in the selected reporting period will appear here."
        />
      ) : (
        <div className="space-y-3">
          {projects.slice(0, 5).map((proj) => {
            const barColor = proj.status === 'On Hold'
              ? 'bg-warning'
              : proj.status === 'Completed'
                ? 'bg-success'
                : proj.status === 'Cancelled' || proj.status === 'Rejected'
                  ? 'bg-danger'
                  : 'bg-accent';
            const projectId = proj.id || proj._id;

            return (
              <div
                key={projectId}
                role="link"
                tabIndex={0}
                onClick={() => navigate(`/projects/${projectId}`)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    navigate(`/projects/${projectId}`);
                  }
                }}
                className="rounded-xl border border-divider bg-card p-3.5 transition-colors hover:border-accent-border hover:bg-row-hover group sm:p-4"
              >
                <div className="mb-3 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <span className="block truncate text-xs font-semibold text-ink transition-colors group-hover:text-accent">{proj.name}</span>
                    {proj.code && (
                      <span className="mt-1 block truncate font-mono text-[10px] text-muted">{proj.code}</span>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-2.5">
                    <StatusBadge status={proj.status} size="project" />
                    <span className="min-w-10 text-right font-mono text-sm font-bold text-ink">{proj.progress}%</span>
                  </div>
                </div>

                <div className="h-2 w-full overflow-hidden rounded-full bg-subtle">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                    style={{ width: `${proj.progress}%` }}
                  />
                </div>

                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[11px] text-muted">
                  <span className="flex min-w-0 items-center gap-1.5 truncate"><MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />{proj.location}</span>
                  <span className="font-mono text-[10px]">Target: {proj.expectedCompletionDate ? new Date(proj.expectedCompletionDate).toLocaleDateString() : '—'}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default ProjectProgressChart;
