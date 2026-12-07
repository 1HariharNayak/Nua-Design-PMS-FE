import { useState } from 'react';
import { FolderKanban, LayoutGrid, List, Plus, Search } from 'lucide-react';
import { ModulePlaceholderPage } from './ModulePlaceholderPage';
import { Select } from '../components/common/Select';
import { Modal } from '../components/common/Modal';
import { Button } from '../components/common/Button';
import { PROJECT_STATUSES, PROJECT_TYPES } from '../constants/domain';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export function Projects() {
  const { canCreateProject } = useAuth();
  const { showToast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [viewMode, setViewMode] = useState('grid');
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <>
      <ModulePlaceholderPage
        eyebrow="Capital Developments Portfolio"
        title="All Construction Projects"
        description="Manage architectural, residential, commercial, and interior design projects across all active jurisdictions."
        icon={FolderKanban}
        phaseTarget="Phase 5"
        primaryActionLabel={canCreateProject ? 'Create Project' : undefined}
        onPrimaryAction={canCreateProject ? () => setModalOpen(true) : undefined}
        plannedFeatures={[
          'Grid & sortable Table views with pagination',
          'Filter by Project Type, Status, Location & Project Manager',
          'Create/Edit Project modal with Zod validation',
          'Dedicated 6-tab Project Workspace (/projects/:id)',
          'Weighted completion calculation from associated tasks',
        ]}
      >
        {/* Preserved Control Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 p-3.5 bg-card rounded-xl border border-hairline shadow-xs">
          <search className="relative flex-1">
            <Search className="w-4 h-4 text-muted absolute left-3 top-2.5 pointer-events-none" aria-hidden="true" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search projects by name, project ID, client, or location..."
              aria-label="Search projects"
              className="w-full pl-9 pr-3 py-2 text-xs text-ink bg-input-bg border border-input-border rounded-lg placeholder:text-input-placeholder focus:bg-card focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/15"
            />
          </search>

          <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
            <Select
              aria-label="Filter by project type"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              options={['All', ...PROJECT_TYPES]}
              containerClassName="min-w-[140px]"
            />

            <Select
              aria-label="Filter by project status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              options={['All', ...PROJECT_STATUSES]}
              containerClassName="min-w-[130px]"
            />

            <div className="flex items-center bg-canvas p-0.5 rounded-lg border border-hairline shrink-0">
              <button
                type="button"
                onClick={() => {
                  setViewMode('grid');
                  showToast('Grid view selected', 'info');
                }}
                aria-pressed={viewMode === 'grid'}
                className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                  viewMode === 'grid'
                    ? 'bg-card text-accent shadow-xs'
                    : 'text-muted hover:text-ink'
                }`}
                aria-label="Grid View"
              >
                <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setViewMode('table');
                  showToast('Table view selected', 'info');
                }}
                aria-pressed={viewMode === 'table'}
                className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                  viewMode === 'table'
                    ? 'bg-card text-accent shadow-xs'
                    : 'text-muted hover:text-ink'
                }`}
                aria-label="Table View"
              >
                <List className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </ModulePlaceholderPage>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create Construction Project"
        subtitle="Project creation form & backend persistence will connect in Phase 5"
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setModalOpen(false)}>
              Close
            </Button>
            <Button
              variant="primary"
              size="sm"
              icon={Plus}
              onClick={() => {
                setModalOpen(false);
                showToast('Project creation activates in Phase 5', 'info');
              }}
            >
              Acknowledge
            </Button>
          </>
        }
      >
        <p className="text-xs text-muted leading-relaxed">
          All project fields (Project ID, Project Name, Project Type, Client Name, Location, Start/Completion dates, Project Manager, Team Members, and Status) are scheduled for Phase 5 backend integration.
        </p>
      </Modal>
    </>
  );
}

export default Projects;
