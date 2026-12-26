import { useEffect, useMemo, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Modal } from '../common/Modal';
import { Input, Textarea } from '../common/Input';
import { Select } from '../common/Select';
import { Button } from '../common/Button';
import { TASK_PRIORITIES } from '../../constants/domain';
import { taskService } from '../../services/taskService';
import { milestoneService } from '../../services/milestoneService';
import { userService } from '../../services/userService';
import { useToast } from '../../context/ToastContext';
import { applyApiFieldErrors, focusFirstFormError, getSafeFormErrorMessage } from '../../utils/formErrors';
import { createTaskFormSchema } from '../../utils/formSchemas';

const idOf = (item) => String(item?.id || item?._id || item || '');
const labelOf = (item) => `${item.fullName || item.name || 'Employee'}${item.employeeId ? ` · ${item.employeeId}` : ''}`;
const mergePeople = (...groups) => {
  const people = new Map();
  groups.flat().filter(Boolean).forEach((person) => people.set(idOf(person), person));
  return [...people.values()];
};

export function TaskFormModal({
  isOpen,
  onClose,
  task = null,
  project: fixedProject = null,
  projects = [],
  canAssignTasks = false,
  onSaved,
}) {
  const { showToast } = useToast();
  const formRef = useRef(null);
  const eligibleEmployeeIdsRef = useRef(new Set());
  const [isSaving, setIsSaving] = useState(false);
  const [employeeDirectory, setEmployeeDirectory] = useState([]);
  const [directoryLoading, setDirectoryLoading] = useState(false);
  const [milestones, setMilestones] = useState([]);
  const [milestonesLoading, setMilestonesLoading] = useState(false);
  const [assignmentRemark, setAssignmentRemark] = useState('');
  const isEditing = Boolean(task);
  const schema = useMemo(() => createTaskFormSchema(() => eligibleEmployeeIdsRef.current), []);
  const { register, handleSubmit, reset, watch, setValue, setError, clearErrors, setFocus, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    mode: 'onTouched',
    reValidateMode: 'onChange',
    shouldFocusError: true,
    defaultValues: { projectId: idOf(fixedProject), title: '', description: '', assignedTo: [], priority: 'Medium', dueDate: '' },
  });

  const selectedProjectId = watch('projectId');
  const selectedAssignees = watch('assignedTo') || [];
  const taskEligibleProjects = useMemo(() => projects.filter((item) => ['Approved', 'Active'].includes(item.status)), [projects]);
  const project = useMemo(() => {
    if (fixedProject) return fixedProject;
    if (task?.project) return task.project;
    return projects.find((item) => idOf(item) === selectedProjectId) || null;
  }, [fixedProject, task, projects, selectedProjectId]);
  const teamMembers = useMemo(() => mergePeople(employeeDirectory, project?.teamMembers, task?.assignedTo), [employeeDirectory, project, task]);
  const eligibleEmployeeIds = useMemo(() => new Set(
    employeeDirectory
      .filter((person) => person.role === 'EMPLOYEE' && person.accountStatus === 'Active')
      .map(idOf)
  ), [employeeDirectory]);
  eligibleEmployeeIdsRef.current = eligibleEmployeeIds;

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    setDirectoryLoading(true);
    userService.getDirectory({ role: 'EMPLOYEE' })
      .then((response) => { if (active) setEmployeeDirectory(response?.data?.users || []); })
      .catch(() => { if (active) setEmployeeDirectory([]); })
      .finally(() => { if (active) setDirectoryLoading(false); });
    return () => { active = false; };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    reset({
      projectId: idOf(task?.project || fixedProject),
      title: task?.title || '',
      description: task?.description || '',
      assignedTo: (task?.assignedTo || []).map(idOf),
      priority: task?.priority || 'Medium',
      dueDate: task?.dueDate ? String(task.dueDate).slice(0, 10) : '',
      milestoneId: idOf(task?.milestone),
    });
    setAssignmentRemark('');
  }, [isOpen, task, fixedProject, reset]);

  const milestoneProjectId = idOf(fixedProject || project);
  useEffect(() => {
    if (!isOpen || !canAssignTasks || !milestoneProjectId) {
      setMilestones([]);
      return undefined;
    }
    let active = true;
    setMilestonesLoading(true);
    milestoneService.list({ projectId: milestoneProjectId, limit: 100, sortBy: 'dueDate', sortDirection: 'asc' })
      .then((response) => { if (active) setMilestones(response?.data || []); })
      .catch(() => { if (active) setMilestones([]); })
      .finally(() => { if (active) setMilestonesLoading(false); });
    return () => { active = false; };
  }, [isOpen, canAssignTasks, milestoneProjectId]);

  const handleInvalid = (formErrors) => {
    const firstField = Object.keys(formErrors)[0];
    if (firstField) focusFirstFormError(formRef.current, firstField, setFocus);
  };

  const handleApiFailure = (error) => {
    const result = applyApiFieldErrors(
      error,
      ['projectId', 'title', 'description', 'assignedTo', 'priority', 'dueDate'],
      setError
    );
    if (result.fieldNames[0]) focusFirstFormError(formRef.current, result.fieldNames[0], setFocus);
    const message = result.mappedCount
      ? 'Please review the highlighted task fields.'
      : getSafeFormErrorMessage(error, 'Failed to save the task.');
    showToast(message, 'error');
  };

  const onSubmit = async (values) => {
    clearErrors();
    setIsSaving(true);
    try {
      if (isEditing) {
        const current = (task.assignedTo || []).map(idOf).sort();
        const next = [...values.assignedTo].sort();
        if (JSON.stringify(current) !== JSON.stringify(next) && assignmentRemark.trim().length < 3) {
          showToast('Add a remark of at least 3 characters for the assignment change.', 'error');
          setIsSaving(false);
          return;
        }
        await taskService.update(task.id || task._id, {
          title: values.title,
          description: values.description || '',
          priority: values.priority,
          dueDate: values.dueDate || null,
          ...(canAssignTasks ? { milestoneId: values.milestoneId || null } : {}),
        });
        if (JSON.stringify(current) !== JSON.stringify(next)) await taskService.assign(task.id || task._id, values.assignedTo, assignmentRemark.trim());
      } else {
        await taskService.create({
          projectId: values.projectId,
          title: values.title,
          description: values.description || '',
          assignedTo: values.assignedTo,
          priority: values.priority,
          dueDate: values.dueDate || null,
          ...(canAssignTasks ? { milestoneId: values.milestoneId || null } : {}),
        });
      }
    } catch (error) {
      handleApiFailure(error);
      setIsSaving(false);
      return;
    }

    showToast(isEditing ? 'Task updated successfully' : 'Task created and assigned successfully');
    onClose();
    try {
      await onSaved?.();
    } catch {
      showToast('Task saved, but the list could not refresh.', 'warning');
    } finally {
      setIsSaving(false);
    }
  };

  const onAssigneesChange = (id, checked) => {
    const next = checked ? [...selectedAssignees, id] : selectedAssignees.filter((value) => value !== id);
    setValue('assignedTo', next, { shouldDirty: true, shouldTouch: true, shouldValidate: true });
  };

  const projectRegistration = register('projectId');

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Project Task' : 'Create Project Task'}
      subtitle={project ? `${project.code || ''} · ${project.name || ''}` : 'Assign work to any active studio Employee'}
      maxWidth="max-w-2xl"
      footer={(
        <>
          <Button variant="secondary" size="sm" onClick={onClose}>Cancel</Button>
          <Button type="submit" form="task-form" size="sm" isLoading={isSubmitting || isSaving} loadingText="Saving task…">
            {isEditing ? 'Save Changes' : 'Create Task'}
          </Button>
        </>
      )}
    >
      <form ref={formRef} id="task-form" onSubmit={handleSubmit(onSubmit, handleInvalid)} noValidate className="space-y-4">
        {!fixedProject && !isEditing && (
          <Select
            label="Project"
            required
            placeholder="Select an assigned project"
            options={taskEligibleProjects.map((item) => ({ value: idOf(item), label: `${item.code} · ${item.name}` }))}
            error={errors.projectId?.message}
            {...projectRegistration}
            onChange={(event) => {
              projectRegistration.onChange(event);
              setValue('assignedTo', [], { shouldDirty: true, shouldValidate: false });
              setValue('milestoneId', '', { shouldDirty: true, shouldValidate: false });
              clearErrors('assignedTo');
            }}
          />
        )}
        <Input label="Task Title" required error={errors.title?.message} {...register('title')} />
        <Textarea label="Description" rows={3} error={errors.description?.message} {...register('description')} />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Select label="Priority" options={TASK_PRIORITIES} error={errors.priority?.message} {...register('priority')} />
          <Input label="Due Date" type="date" error={errors.dueDate?.message} {...register('dueDate')} />
        </div>
        {canAssignTasks && project && <Select
          label="Milestone (optional)"
          value={watch('milestoneId') || ''}
          onChange={(event) => setValue('milestoneId', event.target.value, { shouldDirty: true, shouldValidate: true })}
          disabled={milestonesLoading}
          placeholder={milestonesLoading ? 'Loading milestones…' : 'No milestone'}
          options={milestones.map((item) => ({ value: idOf(item), label: item.title }))}
        />}
        <fieldset
          data-field="assignedTo"
          aria-invalid={errors.assignedTo ? 'true' : undefined}
          className="space-y-2"
          onBlur={() => setValue('assignedTo', selectedAssignees, { shouldTouch: true, shouldValidate: true })}
        >
          <legend className="block text-xs font-semibold text-input-label">Assign Employees <span className="text-danger">*</span></legend>
          <div className={`max-h-48 overflow-y-auto rounded-lg border bg-input-bg p-2 space-y-1 ${errors.assignedTo ? 'border-danger' : 'border-input-border'}`}>
            {directoryLoading ? <p className="px-2 py-2 text-xs text-muted">Loading active Employees…</p> : teamMembers.length ? teamMembers.map((member) => {
              const id = idOf(member);
              const active = member.role === 'EMPLOYEE' && member.accountStatus === 'Active';
              return (
                <label key={id} className="flex items-center gap-2 rounded-md px-2 py-1.5 text-xs text-ink hover:bg-row-hover">
                  <input
                    type="checkbox"
                    disabled={!canAssignTasks || (!active && !selectedAssignees.includes(id))}
                    checked={selectedAssignees.includes(id)}
                    onChange={(event) => onAssigneesChange(id, event.target.checked)}
                    className="accent-[var(--color-accent)]"
                  />
                  <span>{labelOf(member)}{!active ? ' (Inactive or not eligible — remove assignment)' : ''}</span>
                </label>
              );
            }) : <p className="px-2 py-2 text-xs text-muted">No active Employees are available.</p>}
          </div>
          {errors.assignedTo?.message && <p className="text-[11px] font-medium text-danger-text" role="alert">{errors.assignedTo.message}</p>}
          <p className="text-[11px] text-muted">Any active Employee may be assigned. Employees outside the project team will be added to the project when assigned.</p>
        </fieldset>
        {isEditing && JSON.stringify((task.assignedTo || []).map(idOf).sort()) !== JSON.stringify([...selectedAssignees].sort()) && <Textarea label="Assignment change remark" required rows={3} maxLength={1000} value={assignmentRemark} onChange={(event) => setAssignmentRemark(event.target.value)} placeholder="Explain why the task assignment is changing" />}
      </form>
    </Modal>
  );
}

export default TaskFormModal;
