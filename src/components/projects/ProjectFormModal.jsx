import { useEffect, useMemo, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Modal } from '../common/Modal';
import { Input, Textarea } from '../common/Input';
import { Select } from '../common/Select';
import { Button } from '../common/Button';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { PROJECT_TYPES } from '../../constants/domain';
import { projectService } from '../../services/projectService';
import { userService } from '../../services/userService';
import { useToast } from '../../context/ToastContext';
import { applyApiFieldErrors, focusFirstFormError, getSafeFormErrorMessage } from '../../utils/formErrors';
import { createProjectFormSchema } from '../../utils/formSchemas';

const personId = (person) => String(person?.id || person?._id || person || '');
const personLabel = (person) => `${person.fullName || person.name || 'Team member'}${person.employeeId ? ` · ${person.employeeId}` : ''}`;
const mergePeople = (...groups) => {
  const people = new Map();
  groups.flat().filter(Boolean).forEach((person) => people.set(personId(person), person));
  return [...people.values()];
};

function CheckboxList({ label, options, values, onChange, onBlur, disabled = false, emptyText, error, fieldName }) {
  return (
    <fieldset data-field={fieldName} aria-invalid={error ? 'true' : undefined} className="space-y-2" disabled={disabled} onBlur={onBlur}>
      <legend className="block text-xs font-semibold text-input-label">{label}</legend>
      <div className={`max-h-36 overflow-y-auto rounded-lg border bg-input-bg p-2 space-y-1 ${error ? 'border-danger' : 'border-input-border'}`}>
        {options.length ? options.map((person) => {
          const id = personId(person);
          const active = person.accountStatus === 'Active';
          return (
            <label key={id} className="flex items-center gap-2 rounded-md px-2 py-1.5 text-xs text-ink hover:bg-row-hover">
              <input
                type="checkbox"
                disabled={!active && !values.includes(id)}
                checked={values.includes(id)}
                onChange={(event) => onChange(event.target.checked ? [...values, id] : values.filter((value) => value !== id))}
                className="accent-[var(--color-accent)]"
              />
              <span>{personLabel(person)}{!active ? ' (Inactive — remove from assignment)' : ''}</span>
            </label>
          );
        }) : <p className="px-2 py-2 text-xs text-muted">{emptyText}</p>}
      </div>
      {error && <p className="text-[11px] font-medium text-danger-text" role="alert">{error}</p>}
    </fieldset>
  );
}

export function ProjectFormModal({
  isOpen,
  onClose,
  project = null,
  currentUser,
  canAssignProjectAdmins = false,
  canAssignProjectEmployees = false,
  onSaved,
}) {
  const { showToast } = useToast();
  const formRef = useRef(null);
  const [admins, setAdmins] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [directoryLoading, setDirectoryLoading] = useState(false);
  const [pendingEditPayload, setPendingEditPayload] = useState(null);
  const [isSavingEdit, setIsSavingEdit] = useState(false);
  const isEditing = Boolean(project);
  const activeAdminIds = useMemo(() => new Set(admins.filter((person) => person.accountStatus === 'Active').map(personId)), [admins]);
  const activeEmployeeIds = useMemo(() => new Set(employees.filter((person) => person.role === 'EMPLOYEE' && person.accountStatus === 'Active').map(personId)), [employees]);
  const schema = useMemo(() => createProjectFormSchema({ activeAdminIds, activeEmployeeIds, canAssignProjectAdmins }), [canAssignProjectAdmins, activeAdminIds, activeEmployeeIds]);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    setError,
    clearErrors,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    mode: 'onTouched',
    reValidateMode: 'onChange',
    shouldFocusError: true,
    defaultValues: {
      name: '', type: '', location: '', description: '', startDate: '',
      expectedCompletionDate: '', projectManager: canAssignProjectAdmins ? '' : personId(currentUser), admins: [], teamMembers: [],
    },
  });

  useEffect(() => {
    if (!isOpen) return undefined;
    let active = true;
    setDirectoryLoading(true);
    Promise.all([
      canAssignProjectAdmins ? userService.getDirectory({ role: 'ADMIN' }) : Promise.resolve({ data: { users: [] } }),
      canAssignProjectEmployees ? userService.getDirectory({ role: 'EMPLOYEE' }) : Promise.resolve({ data: { users: [] } }),
    ]).then(([adminResponse, employeeResponse]) => {
      if (!active) return;
      const availableAdmins = adminResponse?.data?.users || [];
      setAdmins(availableAdmins);
      if (canAssignProjectAdmins && !project?.projectManager) {
        const firstActiveAdmin = availableAdmins.find((person) => person.accountStatus === 'Active');
        if (firstActiveAdmin) setValue('projectManager', personId(firstActiveAdmin));
      }
      setEmployees(employeeResponse?.data?.users || []);
    }).catch((error) => {
      if (active) showToast(getSafeFormErrorMessage(error, 'Could not load project assignment options.'), 'error');
    }).finally(() => {
      if (active) setDirectoryLoading(false);
    });

    reset({
      name: project?.name || '',
      type: project?.type || '',
      location: project?.location || '',
      description: project?.description || '',
      startDate: project?.startDate ? String(project.startDate).slice(0, 10) : '',
      expectedCompletionDate: project?.expectedCompletionDate ? String(project.expectedCompletionDate).slice(0, 10) : '',
      projectManager: personId(project?.projectManager) || (canAssignProjectAdmins ? '' : personId(currentUser)),
      admins: (project?.admins || []).map(personId),
      teamMembers: (project?.teamMembers || []).map(personId),
    });
    return () => { active = false; };
  }, [isOpen, project, currentUser, canAssignProjectAdmins, canAssignProjectEmployees, reset, showToast]);

  const selectedAdmins = watch('admins') || [];
  const selectedTeam = watch('teamMembers') || [];
  const selectedManager = watch('projectManager');
  const adminOptions = useMemo(() => mergePeople(admins, project?.projectManager, project?.admins), [admins, project]);
  const employeeOptions = useMemo(() => mergePeople(employees, project?.teamMembers), [employees, project]);
  const managerRegistration = register('projectManager');

  const handleInvalid = (formErrors) => {
    const firstField = Object.keys(formErrors)[0];
    if (firstField) focusFirstFormError(formRef.current, firstField, setFocus);
  };

  const handleApiFailure = (error) => {
    const result = applyApiFieldErrors(
      error,
      ['name', 'type', 'location', 'description', 'startDate', 'expectedCompletionDate', 'projectManager', 'admins', 'teamMembers'],
      setError
    );
    if (result.fieldNames[0]) focusFirstFormError(formRef.current, result.fieldNames[0], setFocus);
    const message = result.mappedCount
      ? 'Please review the highlighted project fields.'
      : getSafeFormErrorMessage(error, 'Failed to save the project.');
    showToast(message, 'error');
  };

  const saveProject = async (payload) => {
    if (isEditing) setIsSavingEdit(true);
    try {
      if (isEditing) await projectService.update(project.id || project._id, payload);
      else await projectService.create(payload);
    } catch (error) {
      handleApiFailure(error);
      setIsSavingEdit(false);
      return false;
    }

    showToast(isEditing ? 'Project updated successfully' : 'Project created successfully');
    onClose();
    try {
      await onSaved?.();
    } catch {
      showToast('Project saved, but the list could not refresh.', 'warning');
    } finally {
      setIsSavingEdit(false);
    }
    return true;
  };

  const onSubmit = async (values) => {
    clearErrors();
    const payload = {
      name: values.name,
      type: values.type,
      location: values.location,
      description: values.description || '',
      startDate: values.startDate,
      expectedCompletionDate: values.expectedCompletionDate,
      teamMembers: values.teamMembers,
    };
    if (canAssignProjectAdmins) {
      payload.projectManager = values.projectManager;
      payload.admins = values.admins;
    }
    if (isEditing) {
      setPendingEditPayload(payload);
      return;
    }
    await saveProject(payload);
  };

  const onTeamChange = (values) => {
    setValue('teamMembers', values, { shouldDirty: true, shouldTouch: true, shouldValidate: true });
  };

  return (
    <>
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Project' : 'Create Project'}
      subtitle={isEditing ? `Project code ${project?.code || ''} cannot be changed` : 'New projects receive a unique code automatically'}
      maxWidth="max-w-3xl"
      footer={(
        <>
          <Button variant="secondary" size="sm" onClick={onClose}>Cancel</Button>
          <Button type="submit" form="project-form" size="sm" isLoading={isSubmitting || isSavingEdit} disabled={directoryLoading || isSavingEdit} loadingText="Saving project…">
            {isEditing ? 'Save Changes' : 'Create Project'}
          </Button>
        </>
      )}
    >
      <div className="space-y-4">
        {project?.status === 'Rejected' && project.rejectionReason && (
          <div className="rounded-lg border border-danger-border bg-danger-soft p-3 text-xs text-danger-text">Correction requested: {project.rejectionReason}</div>
        )}
        <form ref={formRef} id="project-form" onSubmit={handleSubmit(onSubmit, handleInvalid)} noValidate className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Input label="Project Name" required error={errors.name?.message} {...register('name')} />
            <Select label="Project Type" required placeholder="Select project type" options={PROJECT_TYPES} error={errors.type?.message} {...register('type')} />
            <Input label="Project Location" required error={errors.location?.message} {...register('location')} />
            <Input label="Project Code" value={project?.code || 'Generated automatically'} readOnly className="font-mono" />
            <Input label="Start Date" type="date" required error={errors.startDate?.message} {...register('startDate')} />
            <Input label="Expected Completion Date" type="date" required error={errors.expectedCompletionDate?.message} {...register('expectedCompletionDate')} />
          </div>
          <Textarea label="Description" rows={3} error={errors.description?.message} {...register('description')} />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              {canAssignProjectAdmins ? (
                <Select
                  label="Project Manager (optional)"
                  placeholder="Auto-assign to an active Admin"
                  options={adminOptions.map((person) => ({
                    value: personId(person),
                    label: `${personLabel(person)}${person.accountStatus !== 'Active' ? ' (Inactive)' : ''}`,
                    disabled: person.accountStatus !== 'Active',
                  }))}
                  error={errors.projectManager?.message}
                  {...managerRegistration}
                  onBlur={(event) => {
                    managerRegistration.onBlur(event);
                    if (event.target.value && !activeAdminIds.has(event.target.value)) setError('projectManager', { type: 'validate', message: 'Select an active Admin as Project Manager' });
                  }}
                  onChange={(event) => {
                    managerRegistration.onChange(event);
                    if (activeAdminIds.has(event.target.value)) clearErrors('projectManager');
                  }}
                />
              ) : (
                <>
                  <Input label="Project Manager" value={currentUser?.fullName || currentUser?.name || ''} readOnly />
                  <input type="hidden" {...register('projectManager')} />
                  <p className="text-[11px] text-muted">Admins manage projects they create or are assigned to.</p>
                </>
              )}
              {canAssignProjectAdmins && (
                <CheckboxList
                  label="Additional Assigned Admins"
                  fieldName="admins"
                  options={adminOptions.filter((person) => personId(person) !== selectedManager)}
                  values={selectedAdmins}
                  error={errors.admins?.message}
                  onChange={(value) => setValue('admins', value, { shouldDirty: true, shouldTouch: true, shouldValidate: true })}
                  emptyText="No additional active Admins available."
                />
              )}
            </div>
            <CheckboxList
              label="Employee Team Members"
              fieldName="teamMembers"
              options={employeeOptions}
              values={selectedTeam}
              disabled={!canAssignProjectEmployees || directoryLoading}
              error={errors.teamMembers?.message}
              onChange={onTeamChange}
              onBlur={() => setValue('teamMembers', selectedTeam, { shouldTouch: true, shouldValidate: true })}
              emptyText={directoryLoading ? 'Loading team…' : 'No active Employees available.'}
            />
          </div>
        </form>
      </div>
    </Modal>
    <ConfirmDialog
      isOpen={Boolean(pendingEditPayload)}
      onClose={() => setPendingEditPayload(null)}
      onConfirm={async () => {
        if (!pendingEditPayload) return;
        const saved = await saveProject(pendingEditPayload);
        if (saved) setPendingEditPayload(null);
      }}
      title="Save project changes?"
      message={`Confirm saving your updates to “${project?.name || 'this project'}”.`}
      confirmText="Save Changes"
      type="info"
      isLoading={isSavingEdit}
    />
    </>
  );
}

export default ProjectFormModal;
