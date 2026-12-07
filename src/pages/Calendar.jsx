import { Calendar as CalendarIcon } from 'lucide-react';
import { ModulePlaceholderPage } from './ModulePlaceholderPage';

export function Calendar() {
  return (
    <ModulePlaceholderPage
      eyebrow="Project Delivery Schedule"
      title="Schedule Calendar"
      description="Interactive monthly, weekly, and daily schedule for task start dates, deadlines, and architectural milestones."
      icon={CalendarIcon}
      phaseTarget="Phase 10"
      plannedFeatures={[
        'Monthly, Weekly & Daily schedule views',
        'Task start dates, due dates & project milestones',
        'Filter by project & event type',
        'Click any calendar event to open its task drawer or project workspace',
      ]}
    />
  );
}

export default Calendar;
