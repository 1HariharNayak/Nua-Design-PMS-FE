import { Kanban } from 'lucide-react';
import { ModulePlaceholderPage } from './ModulePlaceholderPage';

export function TaskBoard() {
  return (
    <ModulePlaceholderPage
      eyebrow="Workflow Columns"
      title="Kanban Task Board"
      description="Visual 5-column deliverable workflow across Pending, In Progress, Under Review, Completed, and On Hold."
      icon={Kanban}
      phaseTarget="Phase 6"
      plannedFeatures={[
        'Columns: Pending, In Progress, Under Review, Completed, On Hold',
        'Drag-and-drop card transitions with backend persistence',
        'Role-validated transitions (employees cannot approve own tasks)',
        'Priority indicators, due dates & assigned crew avatars',
      ]}
    />
  );
}

export default TaskBoard;
