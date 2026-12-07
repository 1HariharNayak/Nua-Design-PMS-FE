import { Flag } from 'lucide-react';
import { ModulePlaceholderPage } from './ModulePlaceholderPage';

export function Milestones() {
  return (
    <ModulePlaceholderPage
      eyebrow="Critical Path Roadmap"
      title="Construction Milestones"
      description="Coordinate architectural stage gates, structural sign-offs, statutory approvals, and client handover targets."
      icon={Flag}
      phaseTarget="Phase 5"
      plannedFeatures={[
        'Stage-gate milestone tracking across active projects',
        'Target date monitoring & delay flagging',
        'Project workspace timeline integration',
        'Completion progress tracking per milestone',
      ]}
    />
  );
}

export default Milestones;
