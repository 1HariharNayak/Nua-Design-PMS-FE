import { useEffect, useState } from 'react';
import { Button } from '../common/Button';
import { Input, Textarea } from '../common/Input';
import { Modal } from '../common/Modal';
import { Select } from '../common/Select';
import { MILESTONE_STATUSES } from '../../constants/domain';
import { milestoneService } from '../../services/milestoneService';
import { extractApiError } from '../../services/apiClient';
import { useToast } from '../../context/ToastContext';

const emptyValues = (projectId = '') => ({ projectId, title: '', description: '', dueDate: '', status: 'Planned', progress: 0 });
const idOf = (value) => String(value?.id || value?._id || value || '');
const dateValue = (value) => value ? new Date(value).toISOString().slice(0, 10) : '';

export function MilestoneFormModal({ isOpen, onClose, projects = [], project = null, milestone = null, onSaved }) {
  const { showToast } = useToast();
  const [values, setValues] = useState(emptyValues(idOf(project)));
  const [errors, setErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const isEditing = Boolean(milestone);
  const hasLinkedTasks = Number(milestone?.taskSummary?.total) > 0;
  const incompleteTasks = Number(milestone?.taskSummary?.incomplete) || 0;

  useEffect(() => {
    if (!isOpen) return;
    setValues(milestone ? {
      projectId: idOf(milestone.project || project),
      title: milestone.title || '',
      description: milestone.description || '',
      dueDate: dateValue(milestone.dueDate),
      status: milestone.status || 'Planned',
      progress: Number(milestone.progress) || 0,
    } : emptyValues(idOf(project)));
    setErrors({});
  }, [isOpen, milestone, project]);

  const validate = (field) => {
    const next = { ...errors };
    if ((!field || field === 'projectId') && !values.projectId) next.projectId = 'Select a project.';
    else if (field === 'projectId' || !field) delete next.projectId;
    if ((!field || field === 'title') && values.title.trim().length < 2) next.title = 'Enter a milestone title (at least 2 characters).';
    else if (field === 'title' || !field) delete next.title;
    if ((!field || field === 'dueDate') && !values.dueDate) next.dueDate = 'Select a target date.';
    else if (field === 'dueDate' || !field) delete next.dueDate;
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const updateValue = (field, value) => {
    setValues((current) => ({ ...current, [field]: value }));
    if (errors[field]) setErrors((current) => ({ ...current, [field]: '' }));
  };

  const handleSave = async (event) => {
    event.preventDefault();
    if (!validate()) return;
    setIsSaving(true);
    const payload = {
      title: values.title.trim(),
      description: values.description.trim(),
      dueDate: values.dueDate,
      status: values.status,
      progress: Number(values.progress),
    };
    try {
      if (isEditing) await milestoneService.update(idOf(milestone), payload);
      else await milestoneService.create({ ...payload, projectId: values.projectId });
      showToast(isEditing ? 'Milestone updated' : 'Milestone created');
      await onSaved?.();
      onClose();
    } catch (error) {
      showToast(extractApiError(error, `Could not ${isEditing ? 'update' : 'create'} milestone.`), 'error');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => { if (!isSaving) onClose(); }}
      title={isEditing ? 'Edit Milestone' : 'Create Milestone'}
      subtitle="Track a project stage gate, target date, and delivery progress."
      footer={<><Button size="sm" variant="secondary" disabled={isSaving} onClick={onClose}>Cancel</Button><Button size="sm" disabled={isSaving} isLoading={isSaving} onClick={handleSave}>{isEditing ? 'Save Changes' : 'Create Milestone'}</Button></>}
    >
      <form onSubmit={handleSave} className="space-y-4">
        {!project && <Select label="Project" required value={values.projectId} onBlur={() => validate('projectId')} onChange={(event) => updateValue('projectId', event.target.value)} error={errors.projectId} placeholder="Select project" options={projects.map((item) => ({ value: idOf(item), label: `${item.code} · ${item.name}` }))} />}
        <Input label="Milestone title" required value={values.title} onChange={(event) => updateValue('title', event.target.value)} onBlur={() => validate('title')} error={errors.title} maxLength={160} placeholder="e.g. Concept design approval" />
        <Textarea label="Description" rows={3} value={values.description} onChange={(event) => updateValue('description', event.target.value)} maxLength={2000} placeholder="Scope or acceptance notes" />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Target date" required type="date" value={values.dueDate} onChange={(event) => updateValue('dueDate', event.target.value)} onBlur={() => validate('dueDate')} error={errors.dueDate} />
          <Select label="Status" value={values.status} onChange={(event) => updateValue('status', event.target.value)} options={MILESTONE_STATUSES.filter((status) => status !== 'Completed' || !hasLinkedTasks || incompleteTasks === 0)} />
        </div>
        <Select label="Progress" value={String(values.progress)} disabled={hasLinkedTasks} onChange={(event) => {
          const progress = Number(event.target.value);
          updateValue('progress', progress);
          updateValue('status', progress >= 100 ? 'Completed' : progress > 0 && values.status === 'Planned' ? 'In Progress' : values.status);
        }} options={[0, 25, 50, 75, 100].map((value) => ({ value: String(value), label: `${value}%` }))} />
        {hasLinkedTasks && <p className="-mt-2 text-[11px] text-muted">Progress is calculated from linked tasks ({milestone.taskSummary.completed} of {milestone.taskSummary.total} completed). A milestone completes automatically after the final task is completed.</p>}
      </form>
    </Modal>
  );
}
