import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarDays, CheckSquare, Flag, MapPin, Plus, Trash2, Users } from 'lucide-react';
import { Button } from '../components/common/Button';
import { Textarea } from '../components/common/Input';
import { Modal } from '../components/common/Modal';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { StatusBadge, TypeBadge } from '../components/common/Badge';
import { EmptyState } from '../components/common/EmptyState';
import { PageLoader } from '../components/common/LoadingState';
import { ProjectFormModal } from '../components/projects/ProjectFormModal';
import { TaskFormModal } from '../components/tasks/TaskFormModal';
import { MilestoneFormModal } from '../components/projects/MilestoneFormModal';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { extractApiError } from '../services/apiClient';
import { projectService } from '../services/projectService';
import { taskService } from '../services/taskService';
import { milestoneService } from '../services/milestoneService';

const idOf = (user) => String(user?.id || user?._id || user || '');
const nameOf = (user) => user?.fullName || user?.name || 'Unassigned';

export function ProjectDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser, canCreateTask, canEditProject, canDeleteProject, canAssignProjectAdmins, canAssignProjectEmployees, canAssignTasks, canManageMilestones, isSuperAdmin, isAdminOnly, isDevPreviewSession } = useAuth();
  const { showToast } = useToast();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [milestones, setMilestones] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [projectFormOpen, setProjectFormOpen] = useState(false);
  const [taskFormOpen, setTaskFormOpen] = useState(false);
  const [milestoneFormOpen, setMilestoneFormOpen] = useState(false);
  const [editingMilestone, setEditingMilestone] = useState(null);
  const [milestoneDeleteTarget, setMilestoneDeleteTarget] = useState(null);
  const [milestoneDeleteLoading, setMilestoneDeleteLoading] = useState(false);
  const [milestoneCompleteTarget, setMilestoneCompleteTarget] = useState(null);
  const [milestoneCompleteLoading, setMilestoneCompleteLoading] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deleteRemark, setDeleteRemark] = useState('');
  const [reopenConfirmOpen, setReopenConfirmOpen] = useState(false);
  const [projectActionLoading, setProjectActionLoading] = useState(false);

  const load = useCallback(async () => {
    if (isDevPreviewSession) {
      setError('Sign in with a backend account to load database-backed project details.');
      setProject(null);
      setTasks([]);
      setMilestones([]);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError('');
    try {
      const [projectResponse, taskResponse, milestoneResponse] = await Promise.all([
        projectService.get(id),
        taskService.list({ projectId: id, limit: 100, sortBy: 'dueDate', sortDirection: 'asc' }),
        milestoneService.list({ projectId: id, limit: 100, sortBy: 'dueDate', sortDirection: 'asc' }),
      ]);
      setProject(projectResponse?.data?.project || null);
      setTasks(taskResponse?.data || []);
      setMilestones(milestoneResponse?.data || []);
    } catch (loadError) {
      setError(extractApiError(loadError, 'Could not load this project.'));
    } finally {
      setIsLoading(false);
    }
  }, [id, isDevPreviewSession]);

  useEffect(() => { load(); }, [load]);

  const canManage = isSuperAdmin || (isAdminOnly && (idOf(project?.projectManager) === idOf(currentUser) || (project?.admins || []).some((admin) => idOf(admin) === idOf(currentUser))));

  const handleReopen = async () => {
    setProjectActionLoading(true);
    try {
      await projectService.reopen(id);
      showToast('Project reopened and moved to Active');
      await load();
    } catch (actionError) {
      showToast(extractApiError(actionError, 'Could not reopen project.'), 'error');
    } finally {
      setProjectActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (deleteRemark.trim().length < 3) return;
    setProjectActionLoading(true);
    try {
      await projectService.delete(id, deleteRemark.trim());
      showToast('Project deleted');
      navigate('/projects');
    } catch (actionError) {
      showToast(extractApiError(actionError, 'Could not delete project.'), 'error');
    } finally {
      setProjectActionLoading(false);
    }
  };

  const handleDeleteMilestone = async () => {
    if (!milestoneDeleteTarget) return;
    setMilestoneDeleteLoading(true);
    try {
      await milestoneService.delete(idOf(milestoneDeleteTarget));
      showToast('Milestone deleted');
      setMilestoneDeleteTarget(null);
      await load();
    } catch (actionError) {
      showToast(extractApiError(actionError, 'Could not delete milestone.'), 'error');
    } finally {
      setMilestoneDeleteLoading(false);
    }
  };

  const handleCompleteMilestone = async () => {
    if (!milestoneCompleteTarget) return;
    setMilestoneCompleteLoading(true);
    try {
      await milestoneService.complete(idOf(milestoneCompleteTarget));
      showToast('Milestone completed');
      setMilestoneCompleteTarget(null);
      await load();
    } catch (actionError) {
      showToast(extractApiError(actionError, 'Could not complete milestone.'), 'error');
    } finally {
      setMilestoneCompleteLoading(false);
    }
  };

  if (isLoading) return <PageLoader label="Loading project workspace…" />;
  if (!project) {
    return <div className="space-y-4"><Button variant="ghost" size="xs" icon={ArrowLeft} onClick={() => navigate('/projects')}>Back to All Projects</Button><EmptyState title="Project unavailable" description={error || 'This project could not be found or you do not have access.'} actionText="Retry" onAction={load} /></div>;
  }

  const team = project.teamMembers || [];
  const administrators = project.admins || [];
  const canAddProjectTasks = canCreateTask && ['Approved', 'Active'].includes(project.status);

  return (
    <div className="space-y-5">
      <Button variant="ghost" size="xs" icon={ArrowLeft} onClick={() => navigate('/projects')}>Back to All Projects</Button>
      {error && <div role="alert" className="rounded-lg border border-danger-border bg-danger-soft p-3 text-xs text-danger-text">{error}<button type="button" className="ml-2 underline" onClick={load}>Retry</button></div>}

      <section className="rounded-xl border border-hairline bg-card p-5 shadow-xs">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2"><TypeBadge type={project.type} /><StatusBadge status={project.status} size="project" /></div>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-ink">{project.name}</h1>
            <p className="mt-1 font-mono text-xs text-muted">{project.code}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {canEditProject && canManage && project.status !== 'Pending Approval' && <Button size="sm" variant="secondary" onClick={() => setProjectFormOpen(true)}>Edit Project</Button>}
            {(isAdminOnly || isSuperAdmin) && canManage && ['Completed', 'Cancelled'].includes(project.status) && <Button size="sm" variant="secondary" disabled={projectActionLoading} onClick={() => setReopenConfirmOpen(true)}>Reopen</Button>}
            {canDeleteProject && canManage && <Button size="sm" variant="danger" disabled={projectActionLoading} onClick={() => { setDeleteRemark(''); setDeleteConfirmOpen(true); }}>Delete</Button>}
            {canAddProjectTasks && tasks.length > 0 && <Button size="sm" icon={CheckSquare} onClick={() => setTaskFormOpen(true)}>Create Task</Button>}
          </div>
        </div>
        {project.description && <p className="mt-4 max-w-4xl whitespace-pre-wrap text-sm leading-6 text-muted">{project.description}</p>}
        <div className="mt-5 grid gap-3 border-t border-divider pt-4 sm:grid-cols-2 xl:grid-cols-4">
          <Detail label="Location" value={project.location} icon={MapPin} />
          <Detail label="Project Manager" value={nameOf(project.projectManager)} icon={Users} />
          <Detail label="Start Date" value={project.startDate ? new Date(project.startDate).toLocaleDateString() : '—'} icon={CalendarDays} />
          <Detail label="Expected Completion" value={project.expectedCompletionDate ? new Date(project.expectedCompletionDate).toLocaleDateString() : '—'} icon={CalendarDays} />
        </div>
      </section>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.5fr)_minmax(260px,0.8fr)]">
        <section className="space-y-3 rounded-xl border border-hairline bg-card p-4 shadow-xs">
          <div className="flex items-center justify-between gap-3"><div><h2 className="text-sm font-bold text-ink">Project Tasks</h2><p className="mt-1 text-xs text-muted">{tasks.length} task{tasks.length === 1 ? '' : 's'} in this workspace</p></div>{canAddProjectTasks && tasks.length > 0 && <Button size="xs" onClick={() => setTaskFormOpen(true)}>Add Task</Button>}</div>
        {tasks.length ? <div className="divide-y divide-divider">{tasks.map((task) => <button key={task.id || task._id} type="button" onClick={() => navigate(`/tasks/${idOf(task)}`)} className="flex w-full items-center justify-between gap-3 py-3 text-left hover:bg-row-hover"><span className="min-w-0"><span className="block truncate text-xs font-semibold text-ink">{task.title}</span><span className="mt-1 block text-[11px] text-muted">{(task.assignedTo || []).map(nameOf).join(', ') || 'Unassigned'}</span></span><StatusBadge status={task.status} size="xs" /></button>)}</div> : <EmptyState icon={CheckSquare} title="No tasks yet" description={!['Approved', 'Active'].includes(project.status) ? 'Task creation is available after this project is approved.' : 'Create project work and assign it to team Employees.'} actionText={canAddProjectTasks ? 'Create Task' : undefined} onAction={canAddProjectTasks ? () => setTaskFormOpen(true) : undefined} />}
        </section>

        <section className="space-y-3 rounded-xl border border-hairline bg-card p-4 shadow-xs">
          <div><h2 className="text-sm font-bold text-ink">Project Team</h2><p className="mt-1 text-xs text-muted">{team.length} Employee{team.length === 1 ? '' : 's'} assigned</p></div>
          <PersonRow person={project.projectManager} caption="Project Manager" />
          {administrators.map((person) => <PersonRow key={idOf(person)} person={person} caption="Assigned Admin" />)}
          {team.map((person) => <PersonRow key={idOf(person)} person={person} caption={person.designation || 'Employee'} />)}
          {!team.length && !administrators.length && <p className="text-xs text-muted">No additional team members assigned.</p>}
        </section>
      </div>

      <section className="space-y-3 rounded-xl border border-hairline bg-card p-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div><h2 className="flex items-center gap-2 text-sm font-bold text-ink"><Flag className="h-4 w-4 text-accent" /> Project Milestones</h2><p className="mt-1 text-xs text-muted">{milestones.length} milestone{milestones.length === 1 ? '' : 's'} in this project timeline</p></div>
          {canManageMilestones && canManage && <Button size="xs" icon={Plus} onClick={() => { setEditingMilestone(null); setMilestoneFormOpen(true); }}>Add Milestone</Button>}
        </div>
        {milestones.length ? <div className="divide-y divide-divider">{milestones.map((milestone) => <div key={idOf(milestone)} className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0"><p className="truncate text-xs font-semibold text-ink">{milestone.title}</p><p className="mt-1 truncate text-[11px] text-muted">{milestone.description || 'No description'}</p><p className="mt-1 text-[10px] text-muted">Tasks: {milestone.taskSummary?.completed || 0} completed, {milestone.taskSummary?.incomplete || 0} incomplete of {milestone.taskSummary?.total || 0}</p></div>
          <div className="flex flex-wrap items-center gap-3"><span className="text-[11px] text-muted">Target {milestone.dueDate ? new Date(milestone.dueDate).toLocaleDateString() : '?'}</span><div className="w-20"><div className="mb-1 text-right text-[10px] text-muted">{milestone.progress || 0}%</div><div className="h-1.5 overflow-hidden rounded-full bg-subtle"><div className="h-full rounded-full bg-accent" style={{ width: `${milestone.progress || 0}%` }} /></div></div><StatusBadge status={milestone.status} size="xs" />{canManageMilestones && canManage && <>{milestone.status !== 'Completed' && <Button size="xs" onClick={() => setMilestoneCompleteTarget(milestone)}>Complete</Button>}<Button size="xs" variant="secondary" onClick={() => { setEditingMilestone(milestone); setMilestoneFormOpen(true); }}>Edit</Button><Button size="xs" variant="danger" icon={Trash2} aria-label={`Delete ${milestone.title}`} onClick={() => setMilestoneDeleteTarget(milestone)}>Delete</Button></>}</div>
        </div>)}</div> : <EmptyState icon={Flag} title="No milestones yet" description="Add project stage gates and target dates to track delivery progress." actionText={canManageMilestones && canManage ? 'Add Milestone' : undefined} onAction={canManageMilestones && canManage ? () => { setEditingMilestone(null); setMilestoneFormOpen(true); } : undefined} />}
      </section>

      <ConfirmDialog isOpen={Boolean(milestoneCompleteTarget)} onClose={() => { if (!milestoneCompleteLoading) setMilestoneCompleteTarget(null); }} onConfirm={handleCompleteMilestone} title="Complete milestone?" message={`${milestoneCompleteTarget?.title || 'This milestone'} will be completed after the server confirms every linked task is completed.`} confirmText="Complete Milestone" type="info" isLoading={milestoneCompleteLoading} />
      <ProjectFormModal isOpen={projectFormOpen} onClose={() => setProjectFormOpen(false)} project={project} currentUser={currentUser} canAssignProjectAdmins={canAssignProjectAdmins} canAssignProjectEmployees={canAssignProjectEmployees} onSaved={load} />
      <TaskFormModal isOpen={taskFormOpen} onClose={() => setTaskFormOpen(false)} project={project} canAssignTasks={canAssignTasks} onSaved={load} />
      <MilestoneFormModal isOpen={milestoneFormOpen} onClose={() => setMilestoneFormOpen(false)} project={project} milestone={editingMilestone} onSaved={load} />
      <ConfirmDialog isOpen={Boolean(milestoneDeleteTarget)} onClose={() => { if (!milestoneDeleteLoading) setMilestoneDeleteTarget(null); }} onConfirm={handleDeleteMilestone} title="Delete milestone?" message={`“${milestoneDeleteTarget?.title || 'This milestone'}” will be removed from the project timeline.`} confirmText="Delete Milestone" type="danger" isLoading={milestoneDeleteLoading} />
      <Modal
        isOpen={deleteConfirmOpen}
        title="Delete project?"
        subtitle={`“${project.name}” will be removed from the project portfolio. Its tasks and activity history will be retained.`}
        onClose={() => { if (!projectActionLoading) { setDeleteConfirmOpen(false); setDeleteRemark(''); } }}
        footer={<><Button size="sm" variant="secondary" disabled={projectActionLoading} onClick={() => { setDeleteConfirmOpen(false); setDeleteRemark(''); }}>Cancel</Button><Button size="sm" variant="danger" disabled={deleteRemark.trim().length < 3 || projectActionLoading} isLoading={projectActionLoading} onClick={handleDelete}>Delete Project</Button></>}
      >
        <Textarea label="Remark" required rows={4} value={deleteRemark} onChange={(event) => setDeleteRemark(event.target.value)} maxLength={1000} placeholder="Explain why this project is being deleted" />
      </Modal>
      <ConfirmDialog
        isOpen={reopenConfirmOpen}
        onClose={() => setReopenConfirmOpen(false)}
        onConfirm={handleReopen}
        title="Reopen project?"
        message={`“${project.name}” will return to Active and become available for ongoing project work.`}
        confirmText="Reopen Project"
        type="info"
        isLoading={projectActionLoading}
      />
    </div>
  );
}

function Detail({ label, value, icon: Icon }) {
  return <div className="flex items-start gap-2"><Icon className="mt-0.5 h-4 w-4 text-accent" /><div><p className="text-[10px] font-semibold uppercase tracking-wider text-muted">{label}</p><p className="mt-0.5 text-xs font-medium text-ink">{value || '—'}</p></div></div>;
}

function PersonRow({ person, caption }) {
  return <div className="flex items-center justify-between gap-3 rounded-lg border border-hairline bg-canvas px-3 py-2"><div className="min-w-0"><p className="truncate text-xs font-semibold text-ink">{nameOf(person)}</p><p className="text-[10px] text-muted">{caption}</p></div><span className="shrink-0 text-[10px] text-muted">{person?.employeeId || ''}</span></div>;
}

export default ProjectDetails;
