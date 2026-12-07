import { Bell } from 'lucide-react';
import { ModulePlaceholderPage } from './ModulePlaceholderPage';

export function Notifications() {
  return (
    <ModulePlaceholderPage
      eyebrow="Communication & Alert Center"
      title="Notifications Center"
      description="Real-time Socket.IO alerts and Node-Cron deadline reminders for task assignments, submissions, approvals, and overdue items."
      icon={Bell}
      phaseTarget="Phase 9"
      plannedFeatures={[
        'Real-time Socket.IO assignment, review & comment alerts',
        'Automated Node-Cron reminders (2 days, 1 day, due date, daily overdue)',
        'Unread counters, Mark as Read & Mark All Read actions',
        'Filter by alert category with direct project/task navigation',
      ]}
    />
  );
}

export default Notifications;
