import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CalendarDays, Flag, MoreHorizontal, Plus, Search } from 'lucide-react';
import { Button } from '../components/common/Button';
import { DataTable } from '../components/common/Table';
import { Input } from '../components/common/Input';
import { Select } from '../components/common/Select';
import { StatusBadge } from '../components/common/Badge';
import { Dropdown } from '../components/common/Dropdown';
import { EmptyState } from '../components/common/EmptyState';
import { Modal } from '../components/common/Modal';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { MILESTONE_STATUSES } from '../constants/domain';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { extractApiError } from '../services/apiClient';
import { milestoneService } from '../services/milestoneService';
import { projectService } from '../services/projectService';
import { MilestoneFormModal } from '../components/projects/MilestoneFormModal';

const idOf = (value) => String(value?.id || value?._id || value || '');
const formatDate = (value) => value ? new Date(value).toLocaleDateString() : '—';
const isOverdue = (milestone) => milestone.status !== 'Completed' && milestone.dueDate && new Date(milestone.dueDate) < new Date(new Date().toDateString());

export function Milestones() {
  const { currentUser, canManageMilestones, isAdminOnly, isSuperAdmin, isDevPreviewSession } = useAuth();
  const { showToast } = useToast();
  const [milestones, setMilestones] = useState([]);
  const [projects, setProjects] = useState([]);
  const [search, setSearch] = useState('');
  const [projectFilter, setProjectFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isFiltering, setIsFiltering] = useState(false);
  const [error, setError] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingMilestone, setEditingMilestone] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [completeTarget, setCompleteTarget] = useState(null);
  const [isCompleting, setIsCompleting] = useState(false);
  const hasLoaded = useRef(false);

  const load = useCallback(async (filtering = false) => {
    if (isDevPreviewSession) {
      setMilestones([]);
      setProjects([]);
      setError('Sign in with a backend account to load database-backed milestones.');
      setIsLoading(false);
      setIsFiltering(false);
      return;
    }
    setError('');
    if (filtering && hasLoaded.current) setIsFiltering(true);
    else setIsLoading(true);
    try {
      const [projectResponse, milestoneResponse] = await Promise.all([
        projectService.list({ limit: 100, sortBy: 'updatedAt', sortDirection: 'desc' }),
        milestoneService.list({
          q: debouncedSearch.trim() || undefined,
          projectId: projectFilter === 'All' ? undefined : projectFilter,
          status: statusFilter === 'All' ? undefined : statusFilter,
          limit: 100,
          sortBy: 'dueDate',
          sortDirection: 'asc',
        }),
      ]);
      setProjects(projectResponse?.data || []);
      setMilestones(milestoneResponse?.data || []);
      hasLoaded.current = true;
    } catch (loadError) {
      setError(extractApiError(loadError, 'Could not load milestones.'));
    } finally {
      setIsLoading(false);
      setIsFiltering(false);
    }
  }, [isDevPreviewSession, debouncedSearch, projectFilter, statusFilter]);

  useEffect(() => {
    const timeout = window.setTimeout(() => setDebouncedSearch(search), 250);
    return () => window.clearTimeout(timeout);
  }, [search]);

  useEffect(() => { load(hasLoaded.current); }, [load]);

  const canManageProject = useCallback((project) => {
    if (isSuperAdmin) return true;
    if (!isAdminOnly) return false;
    const userId = idOf(currentUser);
    return idOf(project.projectManager) === userId || (project.admins || []).some((admin) => idOf(admin) === userId);
  }, [currentUser, isAdminOnly, isSuperAdmin]);

  const manageableProjects = useMemo(
    () => canManageMilestones ? projects.filter(canManageProject) : [],
    [canManageMilestones, canManageProject, projects]
  );
  const summary = useMemo(() => ({
    total: milestones.length,
    inProgress: milestones.filter((item) => item.status === 'In Progress').length,
    completed: milestones.filter((item) => item.status === 'Completed').length,
    overdue: milestones.filter(isOverdue).length,
  }), [milestones]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await milestoneService.delete(idOf(deleteTarget));
      showToast('Milestone deleted');
      setDeleteTarget(null);
      await load(true);
    } catch (deleteError) {
      showToast(extractApiError(deleteError, 'Could not delete milestone.'), 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleComplete = async () => {
    if (!completeTarget) return;
    setIsCompleting(true);
    try {
      await milestoneService.complete(idOf(completeTarget));
      showToast('Milestone completed');
      setCompleteTarget(null);
      await load(true);
    } catch (completeError) {
      showToast(extractApiError(completeError, 'Could not complete milestone.'), 'error');
    } finally {
      setIsCompleting(false);
    }
  };

  const columns = useMemo(() => [
    {
      key: 'title', header: 'Milestone', sortable: true,
      render: (item) => <div className="min-w-48"><p className="font-semibold text-ink">{item.title}</p><p className="mt-1 max-w-lg truncate text-[11px] text-muted">{item.description || 'No description'}</p></div>,
    },
    {
      key: 'project', header: 'Project',
      render: (item) => <div><p className="font-medium text-ink">{item.project?.name || 'Project'}</p><p className="mt-1 font-mono text-[10px] text-muted">{item.project?.code || ''}</p></div>,
    },
    { key: 'dueDate', header: 'Target date', sortable: true, render: (item) => <span className={isOverdue(item) ? 'font-semibold text-danger-text' : 'text-ink'}>{formatDate(item.dueDate)}{isOverdue(item) ? ' · Overdue' : ''}</span> },
    {
      key: 'progress', header: 'Progress', sortable: true,
      render: (item) => <div className="min-w-28"><div className="mb-1 flex justify-between gap-2 text-[10px] text-muted"><span>{item.progress || 0}%</span><span>{item.taskSummary?.completed || 0}/{item.taskSummary?.total || 0} tasks</span></div><div className="h-1.5 overflow-hidden rounded-full bg-subtle"><div className="h-full rounded-full bg-accent transition-[width]" style={{ width: `${item.progress || 0}%` }} /></div></div>,
    },
    { key: 'status', header: 'Status', sortable: true, render: (item) => <StatusBadge status={item.status} /> },
    {
      key: 'actions', header: 'Actions', headerClassName: 'w-16', cellClassName: 'w-16',
      render: (item) => canManageProject(item.project) ? (
        <Dropdown portal widthClass="w-40" trigger={({ toggle }) => <Button variant="secondary" size="xs" aria-label={`Actions for ${item.title}`} onClick={toggle}><MoreHorizontal className="h-4 w-4" /></Button>}>
          {({ close }) => <div className="p-1">{item.status !== 'Completed' && <button type="button" onClick={() => { setCompleteTarget(item); close(); }} className="w-full rounded-lg px-3 py-2 text-left text-xs text-success-text hover:bg-success-soft">Complete milestone</button>}<button type="button" onClick={() => { setEditingMilestone(item); setFormOpen(true); close(); }} className="w-full rounded-lg px-3 py-2 text-left text-xs text-ink hover:bg-row-hover">Edit milestone</button><button type="button" onClick={() => { setDeleteTarget(item); close(); }} className="w-full rounded-lg px-3 py-2 text-left text-xs text-danger-text hover:bg-danger-soft">Delete milestone</button></div>}
        </Dropdown>
      ) : <span className="text-xs text-muted">—</span>,
    },
  ], [canManageProject]);

  return (
    <div className="space-y-5">
      <section className="flex flex-col gap-4 rounded-xl border border-hairline bg-card p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div><p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-accent"><Flag className="h-4 w-4" /> Project delivery</p><h1 className="mt-2 text-2xl font-bold tracking-tight text-ink">Milestones</h1><p className="mt-1 text-sm text-muted">Track project stage gates, target dates, and delivery progress.</p></div>
        {canManageMilestones && manageableProjects.length > 0 && <Button icon={Plus} onClick={() => { setEditingMilestone(null); setFormOpen(true); }}>Create Milestone</Button>}
      </section>

      {error && <div role="alert" className="rounded-lg border border-danger-border bg-danger-soft p-3 text-xs text-danger-text">{error}<button type="button" className="ml-2 underline" onClick={() => load(false)}>Retry</button></div>}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard label="Milestones in view" value={summary.total} tone="accent" />
        <SummaryCard label="In progress" value={summary.inProgress} tone="info" />
        <SummaryCard label="Completed" value={summary.completed} tone="success" />
        <SummaryCard label="Overdue" value={summary.overdue} tone="danger" />
      </div>

      <section className="space-y-4 rounded-xl border border-hairline bg-card p-4 shadow-xs">
        <div className="grid gap-3 lg:grid-cols-[minmax(220px,1fr)_minmax(180px,260px)_minmax(160px,220px)]">
          <div className="relative"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" /><Input aria-label="Search milestones" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search milestone title or description" className="pl-9" /></div>
          <Select aria-label="Filter by project" value={projectFilter} onChange={(event) => setProjectFilter(event.target.value)} options={[{ value: 'All', label: 'All projects' }, ...projects.map((item) => ({ value: idOf(item), label: `${item.code} · ${item.name}` }))]} />
          <Select aria-label="Filter by status" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} options={[{ value: 'All', label: 'All statuses' }, ...MILESTONE_STATUSES]} />
        </div>
        <DataTable
          columns={columns}
          data={milestones}
          isLoading={isLoading || isFiltering}
          caption="Project milestones"
          emptyIcon={CalendarDays}
          emptyTitle="No milestones found"
          emptyDescription={search || projectFilter !== 'All' || statusFilter !== 'All' ? 'Try adjusting your search or filters.' : 'Create milestones from a project workspace to track planned delivery stages.'}
        />
      </section>

      <MilestoneFormModal isOpen={formOpen} onClose={() => setFormOpen(false)} projects={manageableProjects} milestone={editingMilestone} onSaved={() => load(true)} />
      <ConfirmDialog isOpen={Boolean(completeTarget)} onClose={() => { if (!isCompleting) setCompleteTarget(null); }} onConfirm={handleComplete} title="Complete milestone?" message={`${completeTarget?.title || 'This milestone'} can be completed only when all linked tasks are completed. ${completeTarget?.taskSummary?.incomplete ? `${completeTarget.taskSummary.incomplete} task${completeTarget.taskSummary.incomplete === 1 ? '' : 's'} currently remain incomplete.` : 'The server will verify all linked tasks before saving.'}`} confirmText="Complete Milestone" type="info" isLoading={isCompleting} />
      <ConfirmDialog isOpen={Boolean(deleteTarget)} onClose={() => { if (!isDeleting) setDeleteTarget(null); }} onConfirm={handleDelete} title="Delete milestone?" message={`“${deleteTarget?.title || 'This milestone'}” will be removed from the project timeline.`} confirmText="Delete Milestone" type="danger" isLoading={isDeleting} />
    </div>
  );
}

function SummaryCard({ label, value, tone }) {
  const tones = {
    accent: 'border-accent-border bg-accent-soft text-accent',
    info: 'border-info-border bg-info-soft text-info-text',
    success: 'border-success-border bg-success-soft text-success-text',
    danger: 'border-danger-border bg-danger-soft text-danger-text',
  };
  return <div className={`rounded-xl border p-4 shadow-xs ${tones[tone]}`}><p className="text-[11px] font-semibold uppercase tracking-wider">{label}</p><p className="mt-1 text-2xl font-bold text-ink">{value}</p></div>;
}

export default Milestones;
