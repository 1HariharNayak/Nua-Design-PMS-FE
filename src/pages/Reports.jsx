import { BarChart3 } from 'lucide-react';
import { ModulePlaceholderPage } from './ModulePlaceholderPage';

export function Reports() {
  return (
    <ModulePlaceholderPage
      eyebrow="Operational Governance & Telemetry"
      title="Task Reports & Analytics"
      description="Operational project completion, task distribution, pending/overdue analysis, and CSV exports (strictly project management scope)."
      icon={BarChart3}
      phaseTarget="Phase 10"
      plannedFeatures={[
        'Project Completion & Project Status Reports',
        'Employee Task, Pending Task & Overdue Task Reports',
        'Monthly Task Completion & Project-wise Distribution charts',
        'Date, Project & Employee filters with CSV export',
      ]}
    />
  );
}

export default Reports;
