import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';

export function MonthlyCompletionChart({ data = [] }) {
  const gridColor = 'var(--color-chart-grid)';
  const axisTextColor = 'var(--color-chart-axis)';
  const completedColor = 'var(--color-chart-completed)';
  const plannedColor = 'var(--color-chart-muted)';

  return (
    <div className="bg-card rounded-xl border border-hairline p-5 shadow-xs h-full flex flex-col justify-between">
      <div className="mb-4">
        <h2 className="text-sm sm:text-base font-bold text-ink">
          Monthly Deliverable Velocity
        </h2>
        <p className="text-xs text-muted mt-0.5">
          Certified completion throughput vs planned schedule targets
        </p>
      </div>

      <div className="h-64">
        {data.length === 0 ? (
          <div className="h-full flex items-center justify-center text-xs text-muted border border-dashed border-hairline rounded-lg bg-canvas/40">
            No completed task history is available for this period.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={240}>
            <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke={gridColor}
              />
              <XAxis
                dataKey="month"
                axisLine={{ stroke: gridColor }}
                tickLine={false}
                tick={{ fill: axisTextColor, fontSize: 11 }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: axisTextColor, fontSize: 11 }}
              />
              <Tooltip
                content={({ active, payload, label }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="bg-card p-3 rounded-lg border border-hairline shadow-md text-xs space-y-1.5">
                        <div className="font-bold text-ink">{label}</div>
                        <div className="flex items-center gap-2 text-accent">
                          <span className="w-2 h-2 rounded-full bg-accent" />
                          <span>Completed:</span>
                          <span className="font-mono font-bold">{payload[0]?.value}</span>
                        </div>
                        <div className="flex items-center gap-2 text-muted">
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: plannedColor }}
                          />
                          <span>Planned:</span>
                          <span className="font-mono font-bold">{payload[1]?.value}</span>
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Legend
                verticalAlign="top"
                align="right"
                iconType="circle"
                wrapperStyle={{ paddingBottom: '12px', fontSize: '11px', color: axisTextColor }}
              />
              <Bar
                dataKey="completed"
                name="Completed"
                fill={completedColor}
                radius={[4, 4, 0, 0]}
                maxBarSize={28}
              />
              <Bar
                dataKey="planned"
                name="Planned"
                fill={plannedColor}
                radius={[4, 4, 0, 0]}
                maxBarSize={28}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}

export default MonthlyCompletionChart;
