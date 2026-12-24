import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, Clock, FolderKanban, Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getGreeting } from '../utils/formatters';
import { StatCard } from '../components/dashboard/StatCard';
import { ProjectProgressChart } from '../components/dashboard/ProjectProgressChart';
import { ProjectStatusChart } from '../components/dashboard/ProjectStatusChart';
import { Button } from '../components/common/Button';
import { ProjectFormModal } from '../components/projects/ProjectFormModal';
import { dashboardService } from '../services/dashboardService';
import { extractApiError } from '../services/apiClient';
import { PersonAvatar } from '../components/common/PersonAvatar';

const REPORTING_PERIODS = [
  { label: 'This Month', value: 'month' },
  { label: 'This Quarter', value: 'quarter' },
  { label: 'YTD', value: 'ytd' },
];

const EMPTY_KPIS = {
  totalProjects: 0,
  activeProjects: 0,
  completedProjects: 0,
  onHoldProjects: 0,
};
export function Dashboard() {
  const navigate = useNavigate();
  const {
    currentUser,
    isEmployee,
    isDevPreviewSession,
    canCreateProject,
    canAssignProjectAdmins,
    canAssignProjectEmployees,
  } = useAuth();
  const [selectedPeriod, setSelectedPeriod] = useState('quarter');
  const [dashboard, setDashboard] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [createProjectOpen, setCreateProjectOpen] = useState(false);

  const loadDashboard = useCallback(async () => {
    if (isDevPreviewSession) {
      setDashboard(null);
      setError('Sign in with a backend account to load live dashboard data.');
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError('');
    try {
      const response = await dashboardService.get(selectedPeriod);
      setDashboard(response?.data || null);
    } catch (loadError) {
      setError(extractApiError(loadError, 'Could not load dashboard data.'));
    } finally {
      setIsLoading(false);
    }
  }, [isDevPreviewSession, selectedPeriod]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const kpis = dashboard?.kpis || EMPTY_KPIS;
  const name = currentUser?.fullName || currentUser?.name || 'there';

  const cards = [
    { title: 'Total Projects', value: kpis.totalProjects, description: 'Started in this period', icon: FolderKanban, variant: 'info', route: '/projects' },
    { title: 'Active Projects', value: kpis.activeProjects, description: 'Currently in execution', icon: Clock, variant: 'primary', route: '/projects' },
    { title: 'Completed Projects', value: kpis.completedProjects, description: 'Marked completed', icon: CheckCircle2, variant: 'success', route: '/projects' },
    { title: 'On Hold Projects', value: kpis.onHoldProjects, description: 'Currently on hold', icon: AlertTriangle, variant: 'warning', route: '/projects' },
  ];

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 rounded-xl border border-hairline bg-card p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <div className="mb-1.5 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
            <span className="text-[11px] font-bold uppercase tracking-wider text-accent">
              {isEmployee ? 'My Project Workspace' : 'Project Portfolio Overview'}
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">{getGreeting(name)}</h1>
          <p className="mt-1 text-xs text-muted sm:text-sm">
            {isEmployee
              ? 'Track your assigned projects and completion progress.'
              : 'Monitor project delivery and completion across your portfolio.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1 rounded-lg border border-hairline bg-canvas p-0.5" aria-label="Dashboard reporting period">
            {REPORTING_PERIODS.map(({ label, value }) => (
              <button
                key={value}
                type="button"
                aria-pressed={selectedPeriod === value}
                onClick={() => setSelectedPeriod(value)}
                className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors ${selectedPeriod === value ? 'border-hairline bg-card font-semibold text-accent shadow-xs' : 'border-transparent text-muted hover:text-ink'}`}
              >
                {label}
              </button>
            ))}
          </div>
          {!isEmployee && canCreateProject && !isDevPreviewSession && (
            <Button variant="primary" size="sm" icon={Plus} onClick={() => setCreateProjectOpen(true)}>
              New Project
            </Button>
          )}
        </div>
      </header>

      {error && (
        <div role="alert" className={`flex items-center justify-between gap-3 rounded-lg border p-3 text-xs ${isDevPreviewSession ? 'border-info-border bg-info-soft text-info-text' : 'border-danger-border bg-danger-soft text-danger-text'}`}>
          <span>{error}</span>
          {!isDevPreviewSession && <Button size="xs" variant="outline" onClick={loadDashboard}>Retry</Button>}
        </div>
      )}

      <section className="grid grid-cols-2 gap-3.5 md:grid-cols-4" aria-label="Project metrics">
        {cards.map((card) => (
          <StatCard
            key={card.title}
            title={card.title}
            value={isLoading ? '—' : card.value}
            description={card.description}
            icon={card.icon}
            variant={card.variant}
            onClick={() => navigate(card.route)}
          />
        ))}
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3" aria-label="Project reports">
        <div className="lg:col-span-2">
          <ProjectProgressChart projects={dashboard?.projects || []} />
        </div>
        <div className="lg:col-span-1">
          <ProjectStatusChart summary={dashboard?.projectDistribution || []} />
        </div>
      </section>

      <section className="rounded-xl border border-hairline bg-card p-4 shadow-xs sm:p-5" aria-labelledby="celebrations-heading">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[.14em] text-accent">Studio moments</p>
            <h2 id="celebrations-heading" className="mt-1 text-lg font-bold text-ink">Birthdays &amp; Anniversaries</h2>
          </div>
          <span className="text-xs text-muted">Today and the next 30 days</span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <CelebrationGroup title="Today's birthdays" entries={dashboard?.celebrations?.todaysBirthdays || []} kind="birthday" empty="No birthdays today" loading={isLoading} />
          <CelebrationGroup title="Upcoming birthdays" entries={dashboard?.celebrations?.upcomingBirthdays || []} kind="birthday" empty="No birthdays in the next 30 days" loading={isLoading} />
          <CelebrationGroup title="Today's work anniversaries" entries={dashboard?.celebrations?.todaysAnniversaries || []} kind="anniversary" empty="No work anniversaries today" loading={isLoading} />
          <CelebrationGroup title="Upcoming work anniversaries" entries={dashboard?.celebrations?.upcomingAnniversaries || []} kind="anniversary" empty="No upcoming work anniversaries" loading={isLoading} />
        </div>
      </section>

      <ProjectFormModal
        isOpen={createProjectOpen}
        onClose={() => setCreateProjectOpen(false)}
        currentUser={currentUser}
        canAssignProjectAdmins={canAssignProjectAdmins}
        canAssignProjectEmployees={canAssignProjectEmployees}
        onSaved={loadDashboard}
      />
    </div>
  );
}

function CelebrationGroup({ title, entries, kind, empty, loading }) {
  return (
    <div className="min-h-36 rounded-lg border border-hairline bg-canvas/60 p-3">
      <h3 className="mb-2 text-xs font-bold text-ink">{title}</h3>
      {loading ? (
        <p className="rounded-md border border-dashed border-hairline px-2.5 py-3 text-[11px] text-muted">Loading celebrations…</p>
      ) : entries.length === 0 ? (
        <p className="rounded-md border border-dashed border-hairline px-2.5 py-3 text-[11px] text-muted">{empty}</p>
      ) : (
        <ul className="space-y-2">
          {entries.slice(0, 6).map((entry) => (
            <li key={`${entry.userId}:${entry.date}`} className="flex min-w-0 items-center gap-2 rounded-md border border-hairline/70 bg-card px-2 py-2">
              <PersonAvatar person={{ fullName: entry.name, profileImage: entry.profileImage }} size="sm" />
              <span className="min-w-0 flex-1"><span className="block truncate text-xs font-semibold text-ink">{entry.name}</span><span className="block text-[10px] text-muted">{kind === 'anniversary' ? `${entry.years} ${entry.years === 1 ? 'year' : 'years'}${entry.milestone ? ' · milestone' : ''}` : entry.daysUntil === 0 ? 'Today' : `In ${entry.daysUntil} days`}</span></span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default Dashboard;
