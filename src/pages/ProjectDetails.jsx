import { useParams, useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowLeft,
  CheckSquare,
  FileText,
  Flag,
  FolderKanban,
  Users,
} from 'lucide-react';
import { ModulePlaceholderPage } from './ModulePlaceholderPage';
import { Button } from '../components/common/Button';

export function ProjectDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const workspaceTabs = [
    { id: 'overview', label: 'Overview', icon: FolderKanban },
    { id: 'tasks', label: 'Tasks', icon: CheckSquare },
    { id: 'team', label: 'Team', icon: Users },
    { id: 'timeline', label: 'Timeline', icon: Flag },
    { id: 'files', label: 'Files', icon: FileText },
    { id: 'activity', label: 'Activity', icon: Activity },
  ];

  return (
    <div className="space-y-4">
      <div>
        <Button variant="ghost" size="xs" icon={ArrowLeft} onClick={() => navigate('/projects')}>
          Back to All Projects
        </Button>
      </div>

      <ModulePlaceholderPage
        eyebrow={`Project Workspace • ${id || 'Preview'}`}
        title="Dedicated Project Workspace"
        description="Six-tab project execution center for overview analytics, tasks, assigned team workload, timeline milestones, drawings/files, and audit activity."
        icon={FolderKanban}
        phaseTarget="Phase 5"
        tabs={workspaceTabs}
        plannedFeatures={[
          'Overview tab: project metadata, weighted completion chart & upcoming deadlines',
          'Tasks tab: project-scoped tasks with sorting & filtering',
          'Team tab: assigned architects/engineers & workload metrics',
          'Timeline tab: milestones, start dates & critical target dates',
          'Files tab: drawings, PDFs & document uploads (Multer)',
          'Activity tab: chronological project audit trail',
        ]}
      />
    </div>
  );
}

export default ProjectDetails;
