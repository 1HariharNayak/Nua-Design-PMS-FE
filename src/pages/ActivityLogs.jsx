import { Activity } from 'lucide-react';
import { ModulePlaceholderPage } from './ModulePlaceholderPage';

export function ActivityLogs() {
  return (
    <ModulePlaceholderPage
      eyebrow="Governance & Audit Trail"
      title="Site Activity Logs"
      description="Server-generated chronological audit trail of project updates, assignments, deadline modifications, submissions, and approvals."
      icon={Activity}
      phaseTarget="Phase 10"
      plannedFeatures={[
        'Backend-generated immutable event records',
        'Tracks project creation, reassignments & deadline edits',
        'Tracks task submissions, approvals & rejections',
        'Search & filter by user, project, and action type',
      ]}
    />
  );
}

export default ActivityLogs;
