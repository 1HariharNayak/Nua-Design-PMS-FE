import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckSquare, LoaderCircle, MoreHorizontal, Plus, Search } from 'lucide-react';
import { Button } from '../components/common/Button';
import { DataTable } from '../components/common/Table';
import { StatusBadge, PriorityBadge } from '../components/common/Badge';
import { PersonAvatar } from '../components/common/PersonAvatar';
import { EmptyState } from '../components/common/EmptyState';
import { Dropdown } from '../components/common/Dropdown';
import { Select } from '../components/common/Select';
import { Modal } from '../components/common/Modal';
import { Textarea } from '../components/common/Input';
import { TaskFormModal } from '../components/tasks/TaskFormModal';
import { TASK_PRIORITIES, TASK_STATUSES } from '../constants/domain';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { extractApiError } from '../services/apiClient';
import { projectService } from '../services/projectService';
import { taskService } from '../services/taskService';

const idOf = (item) => String(item?.id || item?._id || item || '');
const nameOf = (item) => item?.fullName || item?.name || 'Unnamed member';
const uniqueValues = (values) => [...new Set(values.filter((value) => value && value !== 'All'))];

const getTaskRowClassName = (task) => ({
  Initiated: 'bg-info-soft border-l-[3px] border-info-border',
  'In Progress': 'bg-teal-50 dark:bg-teal-950/25 border-l-[3px] border-teal-200 dark:border-teal-800',
  'Under Review': 'bg-warning-soft border-l-[3px] border-warning-border',
  Completed: 'bg-success-soft border-l-[3px] border-success-border',
  'Reassignment Requested': 'bg-purple-soft border-l-[3px] border-purple-border',
}[task.status] || '');

export function Tasks() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { currentUser, canCreateTask, canAssignTasks, canReviewTasks, isAdmin, isSuperAdmin, isDevPreviewSession } = useAuth();
  const { showToast } = useToast();
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [projectFilter, setProjectFilter] = useState(searchParams.get('projectId') || 'All');
  const [isLoading, setIsLoading] = useState(true);
  const [isFiltering, setIsFiltering] = useState(false);
  const hasLoadedTasks = useRef(false);
  const activeFilterRequests = useRef(0);
  const [error, setError] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [busyTask, setBusyTask] = useState('');
  const [reviewTarget, setReviewTarget] = useState(null);
  const [reviewRemark, setReviewRemark] = useState('');
  const [reviewRemarkTouched, setReviewRemarkTouched] = useState(false);
  const [isReviewing, setIsReviewing] = useState(false);
  const [statusTarget, setStatusTarget] = useState(null);
  const [statusRemark, setStatusRemark] = useState('');
  const [statusRemarkTouched, setStatusRemarkTouched] = useState(false);

  const load = useCallback(async () => {
    if (isDevPreviewSession) {
      setTasks([]);
      setProjects([]);
      setError('Sign in with a backend account to load database-backed tasks.');
      setIsLoading(false);
      hasLoadedTasks.current = true;
      return;
    }
    const initialRequest = !hasLoadedTasks.current;
    if (initialRequest) {
      hasLoadedTasks.current = true;
      setIsLoading(true);
    } else {
      activeFilterRequests.current += 1;
      setIsFiltering(true);
    }
    setError('');
    try {
      const [projectResponse, taskResponse] = await Promise.all([
        projectService.list({ limit: 100, sortBy: 'name', sortDirection: 'asc' }),
        taskService.list({
          q: searchQuery.trim() || undefined,
          status: statusFilter === 'All' ? undefined : statusFilter,
          priority: priorityFilter === 'All' ? undefined : priorityFilter,
          projectId: projectFilter === 'All' ? undefined : projectFilter,
          limit: 100,
          sortBy: 'dueDate',
          sortDirection: 'asc',
        }),
      ]);
      setProjects(projectResponse?.data || []);
      setTasks(taskResponse?.data || []);
    } catch (loadError) {
      setError(extractApiError(loadError, 'Could not load tasks.'));
    } finally {
      if (initialRequest) {
        setIsLoading(false);
      } else {
        activeFilterRequests.current = Math.max(0, activeFilterRequests.current - 1);
        if (activeFilterRequests.current === 0) setIsFiltering(false);
      }
    }
  }, [isDevPreviewSession, searchQuery, statusFilter, priorityFilter, projectFilter]);

  useEffect(() => { load(); }, [load]);

  const taskCounts = useMemo(() => ({
    total: tasks.length,
    active: tasks.filter((task) => task.status === 'In Progress').length,
    review: tasks.filter((task) => task.status === 'Under Review').length,
    done: tasks.filter((task) => task.status === 'Completed').length,
  }), [tasks]);

  const updateTask = async (task, changes, successText) => {
    const id = idOf(task);
    setBusyTask(id);
    try {
      await taskService.update(id, changes);
      showToast(successText);
      await load();
    } catch (updateError) {
      showToast(extractApiError(updateError, 'Could not update this task.'), 'error');
    } finally {
      setBusyTask('');
    }
  };

  const openReview = (task, decision) => {
    setReviewTarget({ task, decision });
    setReviewRemark('');
    setReviewRemarkTouched(false);
  };

  const submitReview = async () => {
    const remark = reviewRemark.trim();
    if (remark.length < 3) {
      setReviewRemarkTouched(true);
      return;
    }
    setIsReviewing(true);
    try {
      await taskService.review(
        idOf(reviewTarget.task),
        reviewTarget.decision,
        remark
      );
      showToast(reviewTarget.decision === 'approve' ? 'Task approved and marked complete.' : 'Task returned for rework.');
      setReviewTarget(null);
      await load();
    } catch (reviewError) {
      showToast(extractApiError(reviewError, 'Could not complete the task review.'), 'error');
    } finally {
      setIsReviewing(false);
    }
  };

  const confirmStatusChange = async () => {
    const remark = statusRemark.trim();
    if (remark.length < 3) { setStatusRemarkTouched(true); return; }
    const target = statusTarget;
    setStatusTarget(null);
    await updateTask(target.task, { status: target.status, remark }, 'Task status updated');
  };

  const columns = [
    { key: 'title', header: 'Task', render: (task) => <div className="min-w-40"><p className="font-semibold text-ink">{task.title}</p><p className="mt-0.5 line-clamp-1 text-[11px] text-muted">{task.description || 'No description'}</p>{task.reviewRemark && <p className="mt-1 rounded-md border border-warning-border bg-warning-soft px-2 py-1 text-[11px] leading-relaxed text-warning-text"><span className="font-semibold">Review remark: </span>{task.reviewRemark}</p>}</div> },
    { key: 'project', header: 'Project', render: (task) => <button type="button" className="text-left text-xs font-medium text-accent hover:underline" onClick={() => navigate(`/projects/${idOf(task.project)}`)}>{task.project?.code || task.project?.name || 'Project'}</button> },
    { key: 'assignedTo', header: 'Assigned To', render: (task) => {
      const assignees = task.assignedTo || [];
      if (!assignees.length) return <span className="text-xs text-muted">Unassigned</span>;
      return <div className="flex min-w-0 items-center">{assignees.map((person, index) => {
        const personName = nameOf(person);
        const key = person?.id || person?._id || `${personName}-${index}`;
        return <PersonAvatar key={key} person={person} size="lg" className={`relative -ml-3 border-2 border-card shadow-sm ${assignees.length > 1 ? 'first:ml-0' : ''}`} style={{ zIndex: assignees.length - index }} />;
      })}</div>;
    } },
    { key: 'priority', header: 'Priority', render: (task) => <PriorityBadge priority={task.priority} size="xs" /> },
    { key: 'dueDate', header: 'Due Date', render: (task) => task.dueDate ? new Date(task.dueDate).toLocaleDateString() : '—' },
    {
      key: 'status', header: 'Status', render: (task) => {
        const isAssignee = (task.assignedTo || []).some((person) => idOf(person) === idOf(currentUser));
        const canChangeStatus = isAdmin || isAssignee;
        const statusOptions = ['Initiated', 'In Progress', 'Completed', 'Reassignment Requested'];
        const value = task.status === 'Pending' ? 'Initiated' : task.status;
        if (!canChangeStatus || task.status === 'Under Review') return <StatusBadge status={task.status} size="xs" />;
        return (
          <select aria-label={`Status for ${task.title}`} value={value} disabled={busyTask === idOf(task)} onChange={(event) => { setStatusTarget({ task, status: event.target.value }); setStatusRemark(''); setStatusRemarkTouched(false); }} className="min-w-40 rounded-md border border-input-border bg-input-bg px-2 py-1.5 text-[11px] font-medium text-ink disabled:opacity-60">
            {statusOptions.map((status) => <option key={status} value={status}>{status}</option>)}
          </select>
        );
      },
    },
    {
      key: 'actions', header: 'Actions', render: (task) => {
        const isCreator = idOf(task.createdBy) === idOf(currentUser);
        const managesProject = isSuperAdmin || (isAdmin && (idOf(task.project?.projectManager) === idOf(currentUser) || (task.project?.admins || []).some((person) => idOf(person) === idOf(currentUser))));
        const canEdit = managesProject || isCreator;
        const isAssignee = (task.assignedTo || []).some((person) => idOf(person) === idOf(currentUser));
        const actions = [{ label: 'View Details', action: () => navigate(`/tasks/${idOf(task)}`) }];
        if (isAssignee && !['Under Review', 'Completed'].includes(task.status)) actions.push({ label: 'Submit for review', action: () => { setStatusTarget({ task, status: 'Under Review' }); setStatusRemark(''); setStatusRemarkTouched(false); }, className: 'text-accent' });
        if (canEdit) actions.push({ label: 'Edit', action: () => { setEditingTask(task); setFormOpen(true); } });
        if (canReviewTasks && task.status === 'Under Review') {
          actions.push(
            { label: 'Approve task', action: () => openReview(task, 'approve'), className: 'text-success-text' },
            { label: 'Reject task', action: () => openReview(task, 'reject'), className: 'text-danger-text' }
          );
        }
        if (!isAdmin && isAssignee && task.status === 'Under Review') actions.push({ label: 'Withdraw review request', action: () => updateTask(task, { status: 'In Progress' }, 'Task returned to In Progress'), className: 'text-warning-text' });
        if (!actions.length) return <span className="text-xs text-muted">—</span>;
        return (
          <Dropdown portal align="right" widthClass="w-48" className="flex justify-end" trigger={({ open, toggle }) => (
              <Button size="xs" variant="secondary" disabled={busyTask === idOf(task)} aria-label={`${task.title} actions`} title="Task actions" aria-expanded={open} onClick={toggle}>
                <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
              </Button>
            )}>
            {({ close }) => <div className="p-1.5" role="menu" aria-label={`${task.title} actions`}>{actions.map(({ label, action, className = '' }) => <button key={label} type="button" role="menuitem" disabled={busyTask === idOf(task)} onClick={() => { close(); action(); }} className={`w-full rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors hover:bg-row-hover disabled:opacity-50 ${className || 'text-ink'}`}>{label}</button>)}</div>}
          </Dropdown>
        );
      },
    },
  ];

  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-4 rounded-xl border border-hairline bg-card p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div><div className="mb-1 flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-accent"><CheckSquare className="h-3.5 w-3.5" /> Project execution</div><h1 className="text-2xl font-bold tracking-tight text-ink">{isAdmin ? 'All Tasks' : 'My Tasks'}</h1><p className="mt-1 text-xs text-muted">Database-backed work assignments across your project teams.</p></div>
        {canCreateTask && <Button icon={Plus} onClick={() => { setEditingTask(null); setFormOpen(true); }}>Create Task</Button>}
      </header>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4"><Summary label="Tasks in view" value={taskCounts.total} /><Summary label="In progress" value={taskCounts.active} /><Summary label="Under review" value={taskCounts.review} /><Summary label="Completed" value={taskCounts.done} /></div>

      <section className="space-y-3 rounded-xl border border-hairline bg-card p-3.5 shadow-xs">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
          <div className="relative min-w-0 flex-1"><Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted" /><input type="search" value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder="Search tasks by title or description" aria-label="Search tasks" className="w-full rounded-lg border border-input-border bg-input-bg py-2 pl-9 pr-3 text-xs text-ink placeholder:text-input-placeholder focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15" /></div>
          <div className="flex flex-wrap gap-2"><Select aria-label="Filter task project" value={projectFilter} onChange={(event) => { setProjectFilter(event.target.value); if (event.target.value === 'All') setSearchParams({}); else setSearchParams({ projectId: event.target.value }); }} options={[{ value: 'All', label: 'All projects' }, ...projects.filter((project, index, list) => list.findIndex((candidate) => idOf(candidate) === idOf(project)) === index).map((project) => ({ value: idOf(project), label: `${project.code} · ${project.name}` }))]} containerClassName="min-w-[190px]" /><Select aria-label="Filter task priority" value={priorityFilter} onChange={(event) => setPriorityFilter(event.target.value)} options={[{ value: 'All', label: 'All priorities' }, ...uniqueValues(TASK_PRIORITIES).map((priority) => ({ value: priority, label: priority }))]} containerClassName="min-w-[120px]" /><Select aria-label="Filter task status" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} options={[{ value: 'All', label: 'All statuses' }, ...uniqueValues(TASK_STATUSES).map((status) => ({ value: status, label: status }))]} containerClassName="min-w-[135px]" /></div>
        </div>
        {error && <div role="alert" className="flex items-center justify-between gap-3 rounded-lg border border-danger-border bg-danger-soft p-3 text-xs text-danger-text"><span>{error}</span><Button size="xs" variant="outline" onClick={load}>Retry</Button></div>}
        <div className="relative" aria-busy={isLoading || isFiltering}>
          {isFiltering && <div className="absolute inset-0 z-20 flex min-h-56 items-center justify-center rounded-lg bg-card/75 backdrop-blur-[1px]" role="status" aria-live="polite"><span className="flex items-center gap-2 rounded-full border border-hairline bg-card px-4 py-2.5 text-sm font-medium text-ink shadow-md"><LoaderCircle className="h-5 w-5 animate-spin text-accent" aria-hidden="true" />Loading tasks...</span></div>}
          {tasks.length || isLoading ? <DataTable columns={columns} data={tasks} getRowClassName={getTaskRowClassName} onRowClick={(task) => navigate(`/tasks/${idOf(task)}`)} isLoading={isLoading} emptyIcon={CheckSquare} emptyTitle="No tasks found" emptyDescription="Create a task or adjust the filters." /> : <EmptyState icon={CheckSquare} title="No tasks found" description="Create a task or adjust the filters." actionText={canCreateTask ? 'Create Task' : undefined} onAction={canCreateTask ? () => setFormOpen(true) : undefined} />}
        </div>
      </section>

      <TaskFormModal isOpen={formOpen} onClose={() => setFormOpen(false)} task={editingTask} projects={projects} canAssignTasks={canAssignTasks} onSaved={load} />
      <Modal isOpen={Boolean(statusTarget)} title={`Change task status to ${statusTarget?.status || ''}?`} subtitle={statusTarget?.task?.title || ''} onClose={() => setStatusTarget(null)} footer={<><Button size="sm" variant="secondary" onClick={() => setStatusTarget(null)}>Cancel</Button><Button size="sm" onClick={confirmStatusChange}>Confirm status</Button></>}>
        <Textarea label="Remark" required rows={4} maxLength={1000} value={statusRemark} onChange={(event) => setStatusRemark(event.target.value)} onBlur={() => setStatusRemarkTouched(true)} error={statusRemarkTouched && statusRemark.trim().length < 3 ? 'Enter a remark with at least 3 characters.' : undefined} placeholder="Explain this task status change" />
      </Modal>

      <Modal
        isOpen={Boolean(reviewTarget)}
        onClose={() => { if (!isReviewing) setReviewTarget(null); }}
        title={reviewTarget?.decision === 'approve' ? 'Approve task?' : 'Reject task submission?'}
        subtitle={reviewTarget?.task?.title || ''}
        maxWidth="max-w-lg"
        closeOnBackdrop={!isReviewing}
        showClose={!isReviewing}
        footer={(
          <>
            <Button variant="secondary" size="sm" disabled={isReviewing} onClick={() => setReviewTarget(null)}>Cancel</Button>
            <Button
              size="sm"
              variant={reviewTarget?.decision === 'approve' ? 'success' : 'danger'}
              isLoading={isReviewing}
              loadingText={reviewTarget?.decision === 'approve' ? 'Approving…' : 'Rejecting…'}
              onClick={submitReview}
            >
              {reviewTarget?.decision === 'approve' ? 'Approve task' : 'Reject and return'}
            </Button>
          </>
        )}
      >
        <div className="space-y-3">
            <p className="text-sm leading-relaxed text-muted">{reviewTarget?.decision === 'approve' ? 'This will mark the task as completed. Add a review remark for the activity history.' : 'The task will return to In Progress. Add a remark explaining what needs to be revised.'}</p>
            <Textarea
              label="Review remark"
              required
              rows={4}
              maxLength={1000}
              value={reviewRemark}
              onChange={(event) => setReviewRemark(event.target.value)}
              onBlur={() => setReviewRemarkTouched(true)}
              error={reviewRemarkTouched && reviewRemark.trim().length < 3 ? 'Enter a remark with at least 3 characters.' : undefined}
              placeholder="Describe the changes required before approval"
            />
        </div>
      </Modal>
    </div>
  );
}

function Summary({ label, value }) {
  return <div className="rounded-xl border border-hairline bg-card p-4 shadow-xs"><p className="text-[11px] font-semibold uppercase tracking-wider text-muted">{label}</p><p className="mt-1 text-2xl font-bold text-ink">{value}</p></div>;
}

export default Tasks;
