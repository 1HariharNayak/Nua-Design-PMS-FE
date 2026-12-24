import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';

const PROJECT_CHART_COLORS = {
  Draft: 'var(--color-slate)',
  'Pending Approval': 'var(--color-warning)',
  Approved: 'var(--color-info)',
  Rejected: 'var(--color-danger)',
  Active: 'var(--color-primary)',
  Completed: 'var(--color-success)',
  'On Hold': 'var(--color-warning)',
  Cancelled: 'var(--color-danger)',
};

export function ProjectStatusChart({ summary = [] }) {
  const allData = summary.map((item) => ({
    ...item,
    name: item.status,
    color: PROJECT_CHART_COLORS[item.status] || PROJECT_CHART_COLORS.Draft,
  }));
  const data = allData.filter((item) => item.value > 0);
  const totalProjects = data.reduce((sum, item) => sum + item.value, 0);
  const completedProjects = allData.find((item) => item.status === 'Completed')?.value || 0;

  return (
    <section className="flex h-full flex-col justify-between rounded-xl border border-hairline bg-card p-5 shadow-xs">
      <div>
        <div className="mb-1 flex items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-ink sm:text-base">Project Completion Overview</h2>
          <span className="rounded border border-hairline bg-canvas px-2 py-0.5 font-mono text-xs font-semibold text-ink">
            {totalProjects} total
          </span>
        </div>
        <p className="text-xs text-muted">Portfolio breakdown by current project status</p>
      </div>

      <div className="relative my-2 h-56">
        {!data.length ? (
          <div className="flex h-full items-center justify-center rounded-lg border border-dashed border-hairline bg-canvas/40 px-4 text-center text-xs text-muted">
            No projects were started in this reporting period.
          </div>
        ) : (
          <>
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={200}>
              <PieChart>
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const item = payload[0].payload;
                    const percentage = totalProjects ? Math.round((item.value / totalProjects) * 100) : 0;
                    return (
                      <div className="rounded-lg border border-hairline bg-card p-2.5 text-xs shadow-md">
                        <p className="font-semibold text-ink">{item.name}</p>
                        <p className="mt-1 font-mono text-muted">{item.value} projects ({percentage}%)</p>
                      </div>
                    );
                  }}
                />
                <Pie data={data} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="value">
                  {data.map((entry) => (
                  <Cell key={entry.status} fill={entry.color} stroke="var(--color-surface)" strokeWidth={2} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-heading text-2xl font-bold text-ink">{completedProjects}</span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted">Completed</span>
            </div>
          </>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2 border-t border-divider pt-2 text-xs">
        {allData.map((item) => (
          <div key={item.status} className="flex min-w-0 items-center gap-1.5">
            <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: item.color }} aria-hidden="true" />
            <span className="truncate text-[11px] text-muted">{item.name}:</span>
            <span className="font-mono text-[11px] font-semibold text-ink">{item.value}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

export default ProjectStatusChart;
