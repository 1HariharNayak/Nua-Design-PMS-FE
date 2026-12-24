import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  FolderKanban,
  LoaderCircle,
  Plus,
  Search,
} from 'lucide-react';
import { Button } from '../components/common/Button';
import { DataTable } from '../components/common/Table';
import { Input, Textarea } from '../components/common/Input';
import { Modal } from '../components/common/Modal';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { Dropdown } from '../components/common/Dropdown';
import { Select } from '../components/common/Select';
import { StatusBadge, TypeBadge } from '../components/common/Badge';
import { EmptyState } from '../components/common/EmptyState';
import { PROJECT_STATUSES, PROJECT_TYPES } from '../constants/domain';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { extractApiError } from '../services/apiClient';
import { projectService } from '../services/projectService';
import { ProjectFormModal } from '../components/projects/ProjectFormModal';

const NEXT_PROJECT_STATUSES = Object.freeze({
  Approved: ['Active', 'Cancelled'],
  Active: ['On Hold', 'Completed', 'Cancelled'],
  'On Hold': ['Active', 'Cancelled'],
});
const PROJECT_STATUS_ACTION_VARIANTS = Object.freeze({
  Active: 'success',
  'On Hold': 'warning',
  Completed: 'success',
  Cancelled: 'danger',
});

const userId = (user) => String(user?.id || user?._id || user || '');
const memberName = (member) => member?.fullName || member?.name || 'Unassigned';

export function Projects() {
  const navigate = useNavigate();
  const { currentUser, canCreateProject, canEditProject, canDeleteProject, canAssignProjectAdmins, canAssignProjectEmployees, isSuperAdmin, isAdminOnly, isDevPreviewSession } = useAuth();
  const { showToast } = useToast();
  const [projects, setProjects] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 12, totalPages: 0 });
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [sortBy, setSortBy] = useState('updatedAt');
  const [sortDirection, setSortDirection] = useState('desc');
  const [viewMode, setViewMode] = useState('table');
  const [isLoading, setIsLoading] = useState(true);
  const [isFiltering, setIsFiltering] = useState(false);
  const hasLoadedProjects = useRef(false);
  const activeFilterRequests = useRef(0);
  const [loadError, setLoadError] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [approvalTarget, setApprovalTarget] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [actionRemark, setActionRemark] = useState('');
  const [actionId, setActionId] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [statusConfirmTarget, setStatusConfirmTarget] = useState(null);
  const [reopenTarget, setReopenTarget] = useState(null);

  const loadProjects = useCallback(async () => {
    if (isDevPreviewSession) {
      setProjects([]);
      setPagination({ total: 0, page: 1, limit: 12, totalPages: 0 });
      setLoadError('Sign in with a backend account to load database-backed projects.');
      setIsLoading(false);
      hasLoadedProjects.current = true;
      return;
    }
    const initialRequest = !hasLoadedProjects.current;
    if (initialRequest) {
      hasLoadedProjects.current = true;
      setIsLoading(true);
    } else {
      activeFilterRequests.current += 1;
      setIsFiltering(true);
    }
    setLoadError('');
    try {
      const response = await projectService.list({
        q: searchQuery.trim() || undefined,
        status: statusFilter === 'All' ? undefined : statusFilter,
        type: typeFilter === 'All' ? undefined : typeFilter,
        sortBy,
        sortDirection,
        page: pagination.page,
        limit: pagination.limit,
      });
      setProjects(response?.data || []);
      setPagination((current) => ({ ...current, ...(response?.meta || {}) }));
    } catch (error) {
      setLoadError(extractApiError(error, 'Could not load projects.'));
    } finally {
      if (initialRequest) {
        setIsLoading(false);
      } else {
        activeFilterRequests.current = Math.max(0, activeFilterRequests.current - 1);
        if (activeFilterRequests.current === 0) setIsFiltering(false);
      }
    }
  }, [isDevPreviewSession, searchQuery, statusFilter, typeFilter, sortBy, sortDirection, pagination.page, pagination.limit]);

  useEffect(() => { loadProjects(); }, [loadProjects]);

  const canManage = useCallback((project) => {
    if (isSuperAdmin) return true;
    if (!isAdminOnly) return false;
    const actorId = userId(currentUser);
    return userId(project.projectManager) === actorId || (project.admins || []).some((admin) => userId(admin) === actorId);
  }, [currentUser, isAdminOnly, isSuperAdmin]);

  const summary = useMemo(() => ({
    total: pagination.total || 0,
    active: projects.filter((project) => project.status === 'Active').length,
    pending: projects.filter((project) => project.status === 'Pending Approval').length,
  }), [pagination.total, projects]);

  const runAction = async (project, action, operation, successMessage) => {
    const id = project.id || project._id;
    setActionId(id);
    try {
      await operation(id);
      showToast(successMessage);
      await loadProjects();
      return true;
    } catch (error) {
      showToast(extractApiError(error, 'Project action failed.'), 'error');
      return false;
    } finally {
      setActionId('');
    }
  };

  const confirmApproval = async () => {
    if (!approvalTarget) return;
    const approved = await runAction(approvalTarget, 'approve', projectService.approve, 'Project approved');
    if (approved) setApprovalTarget(null);
  };

  const handleReject = async () => {
    if (!rejectTarget || rejectionReason.trim().length < 3) return;
    await runAction(rejectTarget, 'reject', (id) => projectService.reject(id, rejectionReason.trim()), 'Project rejected and returned for correction');
    setRejectTarget(null);
    setRejectionReason('');
  };

  const requestStatusChange = (project, status) => {
    if (['Active', 'On Hold', 'Completed', 'Cancelled'].includes(status)) {
      setActionRemark('');
      setStatusConfirmTarget({ project, status });
      return;
    }
    return runAction(project, 'status', (id) => projectService.updateStatus(id, status), `Project moved to ${status}`);
  };

  const requestDelete = (project) => {
    setActionRemark('');
    setDeleteTarget(project);
  };

  const columns = [
    {
      key: 'name', header: 'Project', sortable: true,
      render: (project) => (
        <button type="button" onClick={() => navigate(`/projects/${project.id || project._id}`)} className="text-left group">
          <span className="block font-semibold text-ink group-hover:text-accent">{project.name}</span>
          <span className="mt-0.5 block font-mono text-[11px] text-muted">{project.code}</span>
        </button>
      ),
    },
    { key: 'type', header: 'Type', render: (project) => <TypeBadge type={project.type} /> },
    { key: 'location', header: 'Location' },
    { key: 'projectManager', header: 'Project Manager', render: (project) => memberName(project.projectManager) },
    { key: 'status', header: 'Status', sortable: true, render: (project) => <StatusBadge status={project.status} size="project" /> },
    {
      key: 'actions', header: 'Actions', render: (project) => (
        <ProjectActions
          project={project}
          canManage={canManage(project)}
          canEditProject={canEditProject}
          canDeleteProject={canDeleteProject}
          isAdminOnly={isAdminOnly}
          isSuperAdmin={isSuperAdmin}
          isBusy={actionId === (project.id || project._id)}
          onViewDetails={() => navigate(`/projects/${project.id || project._id}`)}
          onEdit={() => { setEditingProject(project); setFormOpen(true); }}
          onSubmit={() => runAction(project, 'submit', projectService.submitForApproval, 'Project submitted for approval')}
          onApprove={() => setApprovalTarget(project)}
          onReject={() => { setRejectTarget(project); setRejectionReason(''); }}
          onStatus={(status) => requestStatusChange(project, status)}
          onDelete={() => requestDelete(project)}
          onReopen={() => setReopenTarget(project)}
        />
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-4 rounded-xl border border-hairline bg-card p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-1 flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-accent"><FolderKanban className="h-3.5 w-3.5" /> Project portfolio</div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">All Projects</h1>
          <p className="mt-1 text-xs text-muted">Database-backed project details, assignments, and approvals.</p>
        </div>
        {canCreateProject && <Button icon={Plus} onClick={() => { setEditingProject(null); setFormOpen(true); }}>Create Project</Button>}
      </header>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <SummaryCard label="Projects in scope" value={summary.total} tone="accent" />
        <SummaryCard label="Active on this page" value={summary.active} tone="success" />
        <SummaryCard label="Awaiting approval" value={summary.pending} tone="warning" />
      </div>

      <section className="space-y-3 rounded-xl border border-hairline bg-card p-3.5 shadow-xs">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted" aria-hidden="true" />
            <input type="search" value={searchQuery} onChange={(event) => { setSearchQuery(event.target.value); setPagination((current) => ({ ...current, page: 1 })); }} placeholder="Search by project, code, or location" aria-label="Search projects" className="w-full rounded-lg border border-input-border bg-input-bg py-2 pl-9 pr-3 text-xs text-ink placeholder:text-input-placeholder focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15" />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Select aria-label="Filter project type" value={typeFilter} onChange={(event) => { setTypeFilter(event.target.value); setPagination((current) => ({ ...current, page: 1 })); }} options={[{ value: 'All', label: 'All Types' }, ...PROJECT_TYPES.map((type) => ({ value: type, label: type }))]} containerClassName="min-w-[145px]" />
            <Select aria-label="Filter project status" value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value); setPagination((current) => ({ ...current, page: 1 })); }} options={[{ value: 'All', label: 'All Statuses' }, ...PROJECT_STATUSES.map((status) => ({ value: status, label: status }))]} containerClassName="min-w-[150px]" />
            <Select aria-label="Sort projects" value={`${sortBy}:${sortDirection}`} onChange={(event) => { const [field, direction] = event.target.value.split(':'); setSortBy(field); setSortDirection(direction); }} options={[{ value: 'updatedAt:desc', label: 'Recently updated' }, { value: 'name:asc', label: 'Name A–Z' }, { value: 'name:desc', label: 'Name Z–A' }, { value: 'startDate:asc', label: 'Start date' }, { value: 'expectedCompletionDate:asc', label: 'Completion date' }, { value: 'status:asc', label: 'Status' }]} containerClassName="min-w-[155px]" />
            <div className="flex rounded-lg border border-hairline bg-canvas p-0.5">
              <button type="button" onClick={() => setViewMode('grid')} aria-pressed={viewMode === 'grid'} className={`rounded-md px-2 py-1.5 text-xs ${viewMode === 'grid' ? 'bg-card text-accent shadow-xs' : 'text-muted'}`}>Grid</button>
              <button type="button" onClick={() => setViewMode('table')} aria-pressed={viewMode === 'table'} className={`rounded-md px-2 py-1.5 text-xs ${viewMode === 'table' ? 'bg-card text-accent shadow-xs' : 'text-muted'}`}>Table</button>
            </div>
          </div>
        </div>

        {loadError && <div role="alert" className="flex items-center justify-between gap-3 rounded-lg border border-danger-border bg-danger-soft p-3 text-xs text-danger-text"><span className="flex items-center gap-2"><AlertCircle className="h-4 w-4 shrink-0" />{loadError}</span><Button size="xs" variant="outline" onClick={loadProjects}>Retry</Button></div>}

        <div className="relative" aria-busy={isLoading || isFiltering}>
          {isFiltering && (
            <div className="absolute inset-0 z-20 flex min-h-56 items-center justify-center rounded-lg bg-card/75 backdrop-blur-[1px]" role="status" aria-live="polite">
              <span className="flex items-center gap-2 rounded-full border border-hairline bg-card px-4 py-2.5 text-sm font-medium text-ink shadow-md">
                <LoaderCircle className="h-5 w-5 animate-spin text-accent" aria-hidden="true" />
                Loading projects...
              </span>
            </div>
          )}
          {viewMode === 'table' ? (
          <DataTable columns={columns} data={projects} isLoading={isLoading} sortBy={sortBy} sortDirection={sortDirection} onSort={(field) => { setSortDirection(sortBy === field && sortDirection === 'asc' ? 'desc' : 'asc'); setSortBy(field); }} emptyIcon={FolderKanban} emptyTitle="No projects found" emptyDescription="Create a project or adjust the filters." />
        ) : isLoading ? (
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 6 }, (_, index) => <div key={index} className="h-44 animate-pulse rounded-xl border border-hairline bg-canvas" />)}</div>
        ) : projects.length ? (
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {projects.map((project) => (
              <article key={project.id || project._id} className="flex min-w-0 flex-col rounded-xl border border-hairline bg-card p-4 shadow-xs transition-colors hover:border-accent/40">
                <button type="button" className="min-w-0 text-left" onClick={() => navigate(`/projects/${project.id || project._id}`)}>
                  <span className="flex items-start justify-between gap-3">
                    <span className="min-w-0"><span className="block truncate text-sm font-bold text-ink">{project.name}</span><span className="mt-1 block font-mono text-[11px] text-muted">{project.code}</span></span>
                    <StatusBadge status={project.status} size="project" />
                  </span>
                  <span className="mt-3 flex items-center justify-between gap-2"><TypeBadge type={project.type} /><span className="truncate text-xs text-muted">{project.location}</span></span>
                  <span className="mt-3 block text-xs text-muted">Project Manager <strong className="font-semibold text-ink">{memberName(project.projectManager)}</strong></span>
                  <span className="mt-1 block text-[11px] text-muted">{project.teamMembers?.length || 0} team members · due {project.expectedCompletionDate ? new Date(project.expectedCompletionDate).toLocaleDateString() : '—'}</span>
                </button>
                <div className="mt-3 border-t border-divider pt-3">
                  <ProjectActions
                    project={project}
                    canManage={canManage(project)}
                    canEditProject={canEditProject}
                    canDeleteProject={canDeleteProject}
                    isAdminOnly={isAdminOnly}
                    isSuperAdmin={isSuperAdmin}
                    isBusy={actionId === (project.id || project._id)}
                    onViewDetails={() => navigate(`/projects/${project.id || project._id}`)}
                    onEdit={() => { setEditingProject(project); setFormOpen(true); }}
                    onSubmit={() => runAction(project, 'submit', projectService.submitForApproval, 'Project submitted for approval')}
                    onApprove={() => setApprovalTarget(project)}
                    onReject={() => { setRejectTarget(project); setRejectionReason(''); }}
                    onStatus={(status) => requestStatusChange(project, status)}
                    onDelete={() => requestDelete(project)}
                    onReopen={() => setReopenTarget(project)}
                  />
                </div>
              </article>
            ))}
          </div>
        ) : <EmptyState icon={FolderKanban} title="No projects found" description="Create a project or adjust the filters." />}
        </div>

        <div className="flex items-center justify-between border-t border-divider pt-3 text-xs text-muted">
          <span>{pagination.total || 0} project{pagination.total === 1 ? '' : 's'} · Page {pagination.page || 1} of {Math.max(1, pagination.totalPages || 1)}</span>
          <div className="flex gap-1">
            <button type="button" aria-label="Previous page" disabled={pagination.page <= 1 || isLoading} onClick={() => setPagination((current) => ({ ...current, page: current.page - 1 }))} className="rounded-md border border-hairline p-1.5 disabled:opacity-40"><ChevronLeft className="h-4 w-4" /></button>
            <button type="button" aria-label="Next page" disabled={!pagination.totalPages || pagination.page >= pagination.totalPages || isLoading} onClick={() => setPagination((current) => ({ ...current, page: current.page + 1 }))} className="rounded-md border border-hairline p-1.5 disabled:opacity-40"><ChevronRight className="h-4 w-4" /></button>
          </div>
        </div>
      </section>

      <ProjectFormModal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        project={editingProject}
        currentUser={currentUser}
        canAssignProjectAdmins={canAssignProjectAdmins}
        canAssignProjectEmployees={canAssignProjectEmployees}
        onSaved={loadProjects}
      />

      <Modal
        isOpen={Boolean(approvalTarget)}
        onClose={() => setApprovalTarget(null)}
        title="Review Project Before Approval"
        subtitle="Review the project information before confirming approval."
        maxWidth="max-w-xl"
        footer={(
          <>
            <Button size="sm" variant="secondary" onClick={() => setApprovalTarget(null)}>Cancel</Button>
            <Button size="sm" variant="success" isLoading={actionId === (approvalTarget?.id || approvalTarget?._id)} loadingText="Approving..." onClick={confirmApproval}>Confirm Approval</Button>
          </>
        )}
      >
        {approvalTarget && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3 rounded-lg border border-hairline bg-canvas p-3.5">
              <div className="min-w-0">
                <h2 className="text-sm font-bold text-ink">{approvalTarget.name}</h2>
                <p className="mt-1 font-mono text-[11px] text-muted">{approvalTarget.code}</p>
              </div>
              <StatusBadge status={approvalTarget.status} size="project" />
            </div>
            <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <ReviewDetail label="Project type" value={approvalTarget.type} />
              <ReviewDetail label="Location" value={approvalTarget.location} />
              <ReviewDetail label="Project Manager" value={memberName(approvalTarget.projectManager)} />
              <ReviewDetail label="Employee team" value={`${approvalTarget.teamMembers?.length || 0} assigned`} />
              <ReviewDetail label="Start date" value={formatProjectDate(approvalTarget.startDate)} />
              <ReviewDetail label="Expected completion" value={formatProjectDate(approvalTarget.expectedCompletionDate)} />
            </dl>
            <div className="rounded-lg border border-divider p-3.5">
              <h3 className="text-xs font-semibold text-ink">Project description</h3>
              <p className="mt-1.5 whitespace-pre-wrap text-xs leading-relaxed text-muted">
                {approvalTarget.description?.trim() || 'No description provided.'}
              </p>
            </div>
            <p className="text-xs leading-relaxed text-muted">Confirm only after reviewing the scope, team, location, and schedule. Approval will move this project to Approved.</p>
          </div>
        )}
      </Modal>

      <Modal
        isOpen={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        title="Review and Confirm Rejection"
        subtitle="Give the Admin a clear reason for the correction request."
        footer={<><Button size="sm" variant="secondary" onClick={() => setRejectTarget(null)}>Cancel</Button><Button size="sm" variant="danger" disabled={rejectionReason.trim().length < 3 || actionId === (rejectTarget?.id || rejectTarget?._id)} isLoading={actionId === (rejectTarget?.id || rejectTarget?._id)} onClick={handleReject}>Confirm Rejection</Button></>}
      >
        <Textarea label="Rejection reason" required rows={4} value={rejectionReason} onChange={(event) => setRejectionReason(event.target.value)} maxLength={1000} />
      </Modal>
      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete project?"
        subtitle="A remark is required and will be recorded in the project activity history."
        footer={<><Button size="sm" variant="secondary" onClick={() => setDeleteTarget(null)}>Cancel</Button><Button size="sm" variant="danger" disabled={actionRemark.trim().length < 3 || actionId === (deleteTarget?.id || deleteTarget?._id)} isLoading={actionId === (deleteTarget?.id || deleteTarget?._id)} onClick={async () => { const success = await runAction(deleteTarget, 'delete', (id) => projectService.delete(id, actionRemark.trim()), 'Project deleted'); if (success) setDeleteTarget(null); }}>Delete Project</Button></>}
      >
        <Textarea label="Remark" required rows={4} value={actionRemark} onChange={(event) => setActionRemark(event.target.value)} maxLength={1000} placeholder="Explain why this project is being deleted" />
      </Modal>
      <Modal
        isOpen={Boolean(statusConfirmTarget)}
        onClose={() => setStatusConfirmTarget(null)}
        title={`Move project to ${statusConfirmTarget?.status || 'new status'}?`}
        subtitle={`Confirm changing “${statusConfirmTarget?.project?.name || 'this project'}” to ${statusConfirmTarget?.status || 'the selected status'}.`}
        footer={<><Button size="sm" variant="secondary" onClick={() => setStatusConfirmTarget(null)}>Cancel</Button><Button size="sm" variant={PROJECT_STATUS_ACTION_VARIANTS[statusConfirmTarget?.status] || 'primary'} disabled={(['On Hold', 'Completed', 'Cancelled'].includes(statusConfirmTarget?.status) && actionRemark.trim().length < 3) || actionId === (statusConfirmTarget?.project?.id || statusConfirmTarget?.project?._id)} isLoading={actionId === (statusConfirmTarget?.project?.id || statusConfirmTarget?.project?._id)} onClick={async () => { const { project, status } = statusConfirmTarget; const success = await runAction(project, 'status', (id) => projectService.updateStatus(id, status, actionRemark.trim()), `Project moved to ${status}`); if (success) setStatusConfirmTarget(null); }}>Confirm</Button></>}
      >
        {['On Hold', 'Completed', 'Cancelled'].includes(statusConfirmTarget?.status) && <Textarea label="Remark" required rows={4} value={actionRemark} onChange={(event) => setActionRemark(event.target.value)} maxLength={1000} placeholder={`Explain why this project is being moved to ${statusConfirmTarget.status}`} />}
      </Modal>
      <ConfirmDialog
        isOpen={Boolean(reopenTarget)}
        onClose={() => setReopenTarget(null)}
        onConfirm={() => runAction(reopenTarget, 'reopen', projectService.reopen, 'Project reopened and moved to Active')}
        title="Reopen project?"
        message={`“${reopenTarget?.name || 'This project'}” will return to Active and become available for ongoing project work.`}
        confirmText="Reopen Project"
        type="info"
        isLoading={actionId === (reopenTarget?.id || reopenTarget?._id)}
      />
    </div>
  );
}

function SummaryCard({ label, value, tone }) {
  const toneClasses = {
    accent: { card: 'border-accent bg-accent', text: 'text-white' },
    success: { card: 'border-success-text bg-success-text', text: 'text-white' },
    warning: { card: 'border-warning bg-warning', text: 'text-sidebar' },
  }[tone] || { card: 'border-accent bg-accent', text: 'text-white' };

  return (
    <div className={`rounded-xl border p-4 shadow-xs ${toneClasses.card}`}>
      <p className={`text-[11px] font-semibold uppercase tracking-wider opacity-90 ${toneClasses.text}`}>{label}</p>
      <p className={`mt-1 text-2xl font-bold ${toneClasses.text}`}>{value}</p>
    </div>
  );
}

function ReviewDetail({ label, value }) {
  return (
    <div className="min-w-0 rounded-lg border border-divider p-3">
      <dt className="text-[11px] font-medium text-muted">{label}</dt>
      <dd className="mt-1 break-words text-xs font-semibold text-ink">{value || 'Not provided'}</dd>
    </div>
  );
}

function formatProjectDate(value) {
  if (!value) return 'Not provided';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Not provided' : date.toLocaleDateString();
}

function ProjectActions({ project, canManage, canEditProject, canDeleteProject, isAdminOnly, isSuperAdmin, isBusy, onViewDetails, onEdit, onSubmit, onApprove, onReject, onStatus, onDelete, onReopen }) {
  const moreActions = [{ label: 'View Details', action: onViewDetails }];
  if (canEditProject && canManage && project.status !== 'Pending Approval') moreActions.push({ label: 'Edit', action: onEdit });
  if (isAdminOnly && canManage && project.status === 'Draft') moreActions.push({ label: 'Submit for approval', action: onSubmit });
  if (isSuperAdmin && project.status === 'Pending Approval') {
    moreActions.push({ label: 'Approve', action: onApprove, className: 'text-success-text' });
    moreActions.push({ label: 'Reject', action: onReject, className: 'text-danger-text' });
  }
  if ((isAdminOnly || isSuperAdmin) && canManage && NEXT_PROJECT_STATUSES[project.status]) {
    moreActions.push(...NEXT_PROJECT_STATUSES[project.status].map((status) => ({
      label: status,
      action: () => onStatus(status),
      className: status === 'Cancelled' ? 'text-danger-text' : status === 'On Hold' ? 'text-warning-text' : 'text-success-text',
    })));
  }
  if ((isAdminOnly || isSuperAdmin) && canManage && ['Completed', 'Cancelled'].includes(project.status)) {
    moreActions.push({ label: 'Reopen', action: onReopen });
  }
  if (canDeleteProject && canManage) moreActions.push({ label: 'Delete', action: onDelete, className: 'text-danger-text' });

  return (
    <Dropdown
      align="right"
      widthClass="w-48"
      portal
      trigger={({ open, toggle }) => (
        <Button size="xs" variant="secondary" disabled={isBusy} aria-label={`${project.name} actions`} title="Project actions" aria-expanded={open} onClick={toggle}>
          <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
        </Button>
      )}
    >
      {({ close }) => (
        <div className="p-1.5" role="menu" aria-label={`${project.name} actions`}>
          {moreActions.map(({ label, action, className = '' }, index) => (
            <button
              key={`${label}-${index}`}
              type="button"
              role="menuitem"
              disabled={isBusy}
              onClick={() => { close(); action(); }}
              className={`w-full rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors hover:bg-row-hover disabled:opacity-50 ${className || 'text-ink'}`}
            >
              {label}
            </button>
          ))}
        </div>
      )}
    </Dropdown>
  );
}

export default Projects;
