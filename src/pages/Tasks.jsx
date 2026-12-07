import { useState } from 'react';
import { CheckSquare, LayoutGrid, List, Search } from 'lucide-react';
import { ModulePlaceholderPage } from './ModulePlaceholderPage';
import { Select } from '../components/common/Select';
import { Drawer } from '../components/common/Drawer';
import { Button } from '../components/common/Button';
import { TASK_PRIORITIES, TASK_STATUSES } from '../constants/domain';
import { useAuth } from '../context/AuthContext';

export function Tasks() {
  const { canCreateTask } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [viewMode, setViewMode] = useState('table');
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <>
      <ModulePlaceholderPage
        eyebrow="Deliverables & Work Orders"
        title="My Tasks"
        description="Track assigned architectural drawings, coordination tasks, progress percentages, and submission reviews."
        icon={CheckSquare}
        phaseTarget="Phase 6"
        primaryActionLabel={canCreateTask ? 'Preview Task Drawer' : 'Open Task Drawer'}
        onPrimaryAction={() => setDrawerOpen(true)}
        plannedFeatures={[
          'List View, Kanban Board, Calendar View, My Tasks & All Tasks',
          'Subtasks, dependencies & multi-employee task assignments',
          'Slide-over Task Details Drawer with comments & file attachments',
          'Review workflow: Submit -> Admin Approve / Reject with comments',
        ]}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 p-3.5 bg-card rounded-xl border border-hairline shadow-xs">
          <search className="relative flex-1">
            <Search className="w-4 h-4 text-muted absolute left-3 top-2.5 pointer-events-none" aria-hidden="true" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tasks by ID, title, or project..."
              aria-label="Search tasks"
              className="w-full pl-9 pr-3 py-2 text-xs text-ink bg-input-bg border border-input-border rounded-lg placeholder:text-input-placeholder focus:bg-card focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/15"
            />
          </search>

          <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
            <Select
              aria-label="Filter by task priority"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              options={['All', ...TASK_PRIORITIES]}
              containerClassName="min-w-[120px]"
            />

            <Select
              aria-label="Filter by task status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              options={['All', ...TASK_STATUSES]}
              containerClassName="min-w-[135px]"
            />

            <div className="flex items-center bg-canvas p-0.5 rounded-lg border border-hairline shrink-0">
              <button
                type="button"
                onClick={() => setViewMode('kanban')}
                aria-pressed={viewMode === 'kanban'}
                className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                  viewMode === 'kanban' ? 'bg-card text-accent shadow-xs' : 'text-muted hover:text-ink'
                }`}
                aria-label="Kanban View"
              >
                <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                aria-pressed={viewMode === 'table'}
                className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                  viewMode === 'table' ? 'bg-card text-accent shadow-xs' : 'text-muted hover:text-ink'
                }`}
                aria-label="Table View"
              >
                <List className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </ModulePlaceholderPage>

      <Drawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Task Details Drawer"
        subtitle="Phase 2 Slide-Over Drawer Shell (Task CRUD connects in Phase 6)"
        footer={
          <Button variant="secondary" size="sm" onClick={() => setDrawerOpen(false)}>
            Close Drawer
          </Button>
        }
      >
        <p className="text-xs text-muted leading-relaxed">
          This slide-over drawer uses a native <code className="font-mono text-ink">&lt;dialog&gt;</code> surface with focus containment and Escape/backdrop dismissal. In Phase 6, it will display task metadata, progress controls, review approval/rejection actions, comments, attachments, and activity history.
        </p>
      </Drawer>
    </>
  );
}

export default Tasks;
