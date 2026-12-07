import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { THEME_COLORS } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';

export function TaskStatusChart({ summary = [] }) {
  const { isDark } = useTheme();
  const data = summary.filter((item) => item.value > 0);
  const totalTasks = data.reduce((sum, item) => sum + item.value, 0);
  const completedCount = data.find((item) => item.name === 'Completed')?.value || 0;

  return (
    <div className="bg-card rounded-xl border border-hairline p-5 shadow-xs flex flex-col justify-between h-full">
      <div>
        <div className="flex items-center justify-between mb-1">
          <h2 className="text-sm sm:text-base font-bold text-ink">
            Task Status Distribution
          </h2>
          <span className="text-xs font-mono font-semibold bg-canvas text-ink px-2 py-0.5 rounded border border-hairline">
            {totalTasks} total
          </span>
        </div>
        <p className="text-xs text-muted">
          Deliverable workflow breakdown across active sites
        </p>
      </div>

      <div className="h-56 relative my-2">
        {data.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-xs text-muted border border-dashed border-hairline rounded-lg bg-canvas/40">
            <span>Awaiting task distribution telemetry</span>
          </div>
        ) : (
          <>
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={200}>
              <PieChart>
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const item = payload[0].payload;
                      const pct = totalTasks > 0 ? Math.round((item.value / totalTasks) * 100) : 0;
                      return (
                        <div className="bg-card p-2.5 rounded-lg border border-hairline shadow-md text-xs">
                          <div className="font-semibold text-ink flex items-center gap-1.5">
                            <span
                              className="w-2 h-2 rounded-full"
                              style={{ backgroundColor: item.color }}
                            />
                            {item.name}
                          </div>
                          <div className="text-muted mt-1 font-mono">
                            {item.value} deliverables ({pct}%)
                          </div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {data.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.color}
                      stroke={isDark ? '#131D31' : THEME_COLORS.surface}
                      strokeWidth={2}
                    />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>

            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="font-heading text-2xl font-bold text-ink">{completedCount}</span>
              <span className="text-[10px] uppercase font-bold text-muted tracking-wider">
                Completed
              </span>
            </div>
          </>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2 border-t border-divider text-xs text-muted">
        {data.map((item) => (
          <div key={item.name} className="flex items-center gap-1.5">
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: item.color }}
            />
            <span className="text-muted truncate text-[11px]">{item.name}:</span>
            <span className="font-semibold text-ink font-mono text-[11px]">{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default TaskStatusChart;
