import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, FolderKanban } from 'lucide-react';
import { Button } from '../components/common/Button';
import { EmptyState } from '../components/common/EmptyState';
import { PageLoader } from '../components/common/LoadingState';
import { TaskDetailsModal } from '../components/tasks/TaskDetailsModal';
import { useAuth } from '../context/AuthContext';
import { extractApiError } from '../services/apiClient';
import { taskService } from '../services/taskService';

export function TaskDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isDevPreviewSession } = useAuth();
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (isDevPreviewSession) {
      setError('Sign in with a backend account to open database-backed task details.');
      setTask(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const response = await taskService.get(id);
      setTask(response?.data?.task || null);
    } catch (loadError) {
      setError(extractApiError(loadError, 'Could not load this task.'));
      setTask(null);
    } finally { setLoading(false); }
  }, [id, isDevPreviewSession]);

  useEffect(() => { load(); }, [load]);

  if (loading) return <PageLoader label="Loading task workspace…" />;
  if (!task) return <div className="space-y-4"><Button size="xs" variant="ghost" icon={ArrowLeft} onClick={() => navigate('/tasks')}>Back to Tasks</Button><EmptyState icon={FolderKanban} title="Task unavailable" description={error || 'This task could not be found or you do not have access.'} actionText="Retry" onAction={load} /></div>;

  const projectId = String(task.project?.id || task.project?._id || task.project || '');
  return <div className="space-y-4">
    <div className="flex flex-wrap items-center gap-2"><Button size="xs" variant="ghost" icon={ArrowLeft} onClick={() => navigate('/tasks')}>Back to Tasks</Button>{projectId && <Button size="xs" variant="ghost" icon={FolderKanban} onClick={() => navigate(`/projects/${projectId}`)}>Open Project</Button>}</div>
    <TaskDetailsModal isOpen task={task} project={task.project} fullPage />
  </div>;
}

export default TaskDetails;
