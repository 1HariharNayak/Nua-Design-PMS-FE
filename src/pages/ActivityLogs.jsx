import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Activity, ExternalLink, LoaderCircle, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { DataTable } from '../components/common/Table';
import { Select } from '../components/common/Select';
import { Button } from '../components/common/Button';
import { activityService } from '../services/activityService';
import { projectService } from '../services/projectService';
import { extractApiError } from '../services/apiClient';
import { useAuth } from '../context/AuthContext';

const idOf = (value) => String(value?.id || value?._id || value || '');
const ACTIONS = [
  ['project.created', 'Project created'], ['project.updated', 'Project updated'], ['project.submitted', 'Project submitted'],
  ['project.approved', 'Project approved'], ['project.rejected', 'Project rejected'], ['project.status_changed', 'Project status changed'],
  ['project.assignments_changed', 'Project assignments changed'], ['project.reopened', 'Project reopened'], ['project.deleted', 'Project deleted'],
  ['task.created', 'Task created'], ['task.updated', 'Task updated'], ['task.assigned', 'Task assigned'], ['task.reassigned', 'Task reassigned'],
  ['task.status_changed', 'Task status changed'], ['task.review_approved', 'Task approved'], ['task.review_rejected', 'Task returned for rework'],
  ['task.handoff_requested', 'Reassignment requested'], ['milestone.created', 'Milestone created'], ['milestone.updated', 'Milestone updated'],
  ['milestone.deleted', 'Milestone deleted'],
];
const actionLabel = (action) => ACTIONS.find(([key]) => key === action)?.[1] || String(action || 'Activity').replaceAll('.', ' ').replaceAll('_', ' ');
const eventDetail = (entry) => {
  const details = entry.details || {};
  if (details.remark) return details.remark;
  if (details.from && details.to) return `${details.from} → ${details.to}`;
  if (details.before?.status && details.after?.status) return `${details.before.status} → ${details.after.status}`;
  if (Array.isArray(details.fields) && details.fields.length) return `Changed: ${details.fields.join(', ')}`;
  if (details.code) return `Project code: ${details.code}`;
  return '';
};

export function ActivityLogs() {
  const navigate = useNavigate();
  const { isDevPreviewSession } = useAuth();
  const [activities, setActivities] = useState([]);
  const [projects, setProjects] = useState([]);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [projectFilter, setProjectFilter] = useState('All');
  const [actionFilter, setActionFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [isFiltering, setIsFiltering] = useState(false);
  const [error, setError] = useState('');
  const hasLoaded = useRef(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search), 250);
    return () => window.clearTimeout(timer);
  }, [search]);

  const load = useCallback(async () => {
    if (isDevPreviewSession) {
      setActivities([]);
      setError('Sign in with a backend account to load database-backed activity.');
      setIsLoading(false);
      return;
    }
    if (hasLoaded.current) setIsFiltering(true);
    else setIsLoading(true);
    setError('');
    try {
      const [projectResponse, activityResponse] = await Promise.all([
        projectService.list({ limit: 100, sortBy: 'name', sortDirection: 'asc' }),
        activityService.list({
          q: debouncedSearch.trim() || undefined,
          projectId: projectFilter === 'All' ? undefined : projectFilter,
          action: actionFilter === 'All' ? undefined : actionFilter,
          page,
          limit: 25,
        }),
      ]);
      setProjects(projectResponse?.data || []);
      setActivities(activityResponse?.data || []);
      setPagination(activityResponse?.meta || { total: 0, totalPages: 0 });
      hasLoaded.current = true;
    } catch (loadError) {
      setError(extractApiError(loadError, 'Could not load activity logs.'));
    } finally {
      setIsLoading(false);
      setIsFiltering(false);
    }
  }, [actionFilter, debouncedSearch, isDevPreviewSession, page, projectFilter]);

  useEffect(() => { load(); }, [load]);

  const columns = useMemo(() => [
    {
      key: 'activity', header: 'Activity',
      render: (entry) => <div className="min-w-48"><p className="font-semibold text-ink">{actionLabel(entry.action)}</p><p className="mt-1 max-w-lg text-[11px] leading-relaxed text-muted">{eventDetail(entry) || 'Recorded in the project activity history.'}</p></div>,
    },
    { key: 'actor', header: 'Performed by', render: (entry) => <div><p className="font-medium text-ink">{entry.actor?.fullName || 'Unknown user'}</p><p className="mt-0.5 text-[10px] text-muted">{entry.actor?.employeeId || entry.actor?.role || ''}</p></div> },
    {
      key: 'project', header: 'Project',
      render: (entry) => entry.project ? <button type="button" onClick={() => navigate(`/projects/${idOf(entry.project)}`)} className="text-left text-xs font-medium text-accent hover:underline">{entry.project.name}<span className="mt-0.5 block font-mono text-[10px] text-muted">{entry.project.code}</span></button> : <span className="text-xs text-muted">Project unavailable</span>,
    },
    {
      key: 'task', header: 'Task',
      render: (entry) => entry.task ? <button type="button" onClick={() => navigate(`/tasks/${idOf(entry.task)}`)} className="inline-flex items-center gap-1 text-left text-xs font-medium text-accent hover:underline">{entry.task.title}<ExternalLink className="h-3 w-3 shrink-0" /></button> : <span className="text-xs text-muted">—</span>,
    },
    { key: 'createdAt', header: 'When', render: (entry) => <time className="whitespace-nowrap text-xs text-muted">{entry.createdAt ? new Date(entry.createdAt).toLocaleString() : '—'}</time> },
  ], [navigate]);

  const projectOptions = useMemo(() => {
    const seen = new Set();
    return [{ value: 'All', label: 'All projects' }, ...projects.filter((project) => {
      const id = idOf(project);
      if (!id || seen.has(id)) return false;
      seen.add(id);
      return true;
    }).map((project) => ({ value: idOf(project), label: `${project.code} · ${project.name}` }))];
  }, [projects]);

  return <div className="space-y-5">
    <header className="rounded-xl border border-hairline bg-card p-5 shadow-xs sm:p-6">
      <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-accent"><Activity className="h-4 w-4" /> Governance &amp; audit trail</div>
      <h1 className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">Activity Logs</h1>
      <p className="mt-1 text-sm text-muted">Review recorded project, task, and milestone changes.</p>
    </header>
    {error && <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-danger-border bg-danger-soft p-3 text-xs text-danger-text"><span>{error}</span><Button size="xs" variant="outline" onClick={load}>Retry</Button></div>}
    <section className="space-y-3 rounded-xl border border-hairline bg-card p-3.5 shadow-xs">
      <div className="grid gap-2.5 lg:grid-cols-[minmax(240px,1fr)_minmax(220px,300px)_minmax(200px,260px)]">
        <label className="relative min-w-0"><Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted" /><input type="search" aria-label="Search activity logs" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search activity, user, or remark" className="w-full rounded-lg border border-input-border bg-input-bg py-2 pl-9 pr-3 text-xs text-ink placeholder:text-input-placeholder focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15" /></label>
        <Select aria-label="Filter activity by project" value={projectFilter} onChange={(event) => { setProjectFilter(event.target.value); setPage(1); }} options={projectOptions} />
        <Select aria-label="Filter activity type" value={actionFilter} onChange={(event) => { setActionFilter(event.target.value); setPage(1); }} options={[{ value: 'All', label: 'All activity types' }, ...ACTIONS.map(([value, label]) => ({ value, label }))]} />
      </div>
      <div className="relative" aria-busy={isLoading || isFiltering}>
        {isFiltering && <div className="absolute inset-0 z-20 flex min-h-56 items-center justify-center rounded-lg bg-card/75 backdrop-blur-[1px]" role="status" aria-live="polite"><span className="flex items-center gap-2 rounded-full border border-hairline bg-card px-4 py-2.5 text-sm font-medium text-ink shadow-md"><LoaderCircle className="h-5 w-5 animate-spin text-accent" aria-hidden="true" />Loading activity...</span></div>}
        <DataTable columns={columns} data={activities} isLoading={isLoading} caption="Project and task activity logs" emptyIcon={Activity} emptyTitle="No activity found" emptyDescription={search || projectFilter !== 'All' || actionFilter !== 'All' ? 'Try changing the search or filters.' : 'Project, task, and milestone changes will appear here.'} />
      </div>
      {!isLoading && pagination.total > 0 && <div className="flex flex-wrap items-center justify-between gap-3 border-t border-divider pt-3"><p className="text-xs text-muted">{pagination.total} activities · Page {page} of {Math.max(1, pagination.totalPages)}</p><div className="flex items-center gap-2"><Button size="xs" variant="secondary" disabled={page <= 1 || isFiltering} onClick={() => setPage((current) => Math.max(1, current - 1))}>Previous</Button><Button size="xs" variant="secondary" disabled={page >= pagination.totalPages || isFiltering} onClick={() => setPage((current) => current + 1)}>Next</Button></div></div>}
    </section>
  </div>;
}

export default ActivityLogs;
