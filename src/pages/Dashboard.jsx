import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  CheckSquare,
  Clock,
  Flag,
  FolderKanban,
  Plus,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { PHASE2_DASHBOARD_PREVIEW } from '../constants/phase2PreviewLayoutData';
import { getGreeting } from '../utils/formatters';
import { StatCard } from '../components/dashboard/StatCard';
import { ProjectProgressChart } from '../components/dashboard/ProjectProgressChart';
import { TaskStatusChart } from '../components/dashboard/TaskStatusChart';
import { MonthlyCompletionChart } from '../components/dashboard/MonthlyCompletionChart';
import { DataTable } from '../components/common/Table';
import { PriorityBadge, StatusBadge, TypeBadge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { ProgressBar } from '../components/common/ProgressBar';
import { EmptyState } from '../components/common/EmptyState';
import { Modal } from '../components/common/Modal';

export function Dashboard() {
  const { currentUser, isDevPreviewSession, isEmployee, canCreateProject } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [selectedPeriod, setSelectedPeriod] = useState('This Quarter');
  const [sortBy, setSortBy] = useState('progress');
  const [sortDirection, setSortDirection] = useState('desc');
  const [previewCreateOpen, setPreviewCreateOpen] = useState(false);

  // In Phase 2, show structural preview data ONLY during Dev Preview sessions;
  // real production/API sessions start clean until Phase 7 backend aggregations connect.
  const preview = isDevPreviewSession ? PHASE2_DASHBOARD_PREVIEW : null;

  const kpis = preview?.kpis || {
    totalProjects: 0,
    activeProjects: 0,
    completedProjects: 0,
    onHoldProjects: 0,
    totalTasks: 0,
    overdueTasks: 0,
  };

  const projects = preview?.projects || [];
  const sortedProjects = [...projects].sort((a, b) => {
    const dir = sortDirection === 'asc' ? 1 : -1;
    if (sortBy === 'progress') return (a.progress - b.progress) * dir;
    return String(a[sortBy] || '').localeCompare(String(b[sortBy] || '')) * dir;
  });

  const handleSort = (key) => {
    if (sortBy === key) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(key);
      setSortDirection('asc');
    }
  };

  const projectColumns = [
    {
      key: 'name',
      header: 'Project',
      sortable: true,
      render: (row) => (
        <div className="min-w-0">
          <div className="font-semibold text-ink group-hover:text-accent transition-colors truncate">
            {row.name}
          </div>
          <div className="text-[11px] text-muted font-mono truncate">
            {row.code} • {row.location}
          </div>
        </div>
      ),
    },
    {
      key: 'type',
      header: 'Type',
      render: (row) => <TypeBadge type={row.type} />,
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (row) => <StatusBadge status={row.status} size="xs" />,
    },
    {
      key: 'manager',
      header: 'Lead PM',
      render: (row) => <span className="font-medium text-ink">{row.manager}</span>,
    },
    {
      key: 'tasksSummary',
      header: 'Tasks',
      render: (row) => <span className="font-mono font-semibold text-ink">{row.tasksSummary}</span>,
    },
    {
      key: 'progress',
      header: 'Progress',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-2 min-w-[120px]">
          <ProgressBar value={row.progress} size="sm" className="flex-1" />
          <span className="font-mono font-bold text-ink w-8 text-right">{row.progress}%</span>
        </div>
      ),
    },
  ];

  // Employee Role View (matching constructa-app role-specific dashboard)
  if (isEmployee) {
    const deadlines = preview?.deadlines || [];
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 sm:p-6 bg-card rounded-xl border border-hairline shadow-xs">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="w-2 h-2 rounded-full bg-accent" />
              <span className="text-[11px] font-bold text-accent uppercase tracking-wider">
                Field &amp; Design Specialist Workspace
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-ink tracking-tight">
              {getGreeting(currentUser?.name)}
            </h1>
            <p className="text-xs sm:text-sm text-muted mt-1">
              Track assigned architectural drawings, deliverables, and site deadlines.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" icon={FolderKanban} onClick={() => navigate('/projects')}>
              My Projects
            </Button>
            <Button variant="primary" size="sm" icon={CheckSquare} onClick={() => navigate('/tasks')}>
              My Tasks
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="My Projects" value={preview ? 4 : 0} description="Assigned studios" icon={FolderKanban} variant="default" />
          <StatCard title="In Progress" value={preview ? 6 : 0} description="Active deliverables" icon={Clock} variant="primary" />
          <StatCard title="Overdue Tasks" value={preview ? 1 : 0} description="Immediate attention" icon={AlertCircle} variant="danger" />
          <StatCard title="Completed" value={preview ? 14 : 0} description="Approved submissions" icon={CheckCircle2} variant="success" />
        </div>

        <div className="bg-card rounded-xl border border-hairline p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm sm:text-base font-bold text-ink">Assigned Deliverables</h2>
              <p className="text-xs text-muted mt-0.5">
                Interactive task updates, drawing uploads, and review submissions connect in Phase 6
              </p>
            </div>
            <Button variant="outline" size="xs" onClick={() => navigate('/board')}>
              Open Task Board
            </Button>
          </div>

          {deadlines.length === 0 ? (
            <EmptyState
              icon={CheckSquare}
              title="No tasks assigned yet"
              description="Live employee task assignments will appear here once Phase 6 & Phase 7 APIs are connected."
            />
          ) : (
            <div className="space-y-3">
              {deadlines.map((task) => (
                <div
                  key={task.id}
                  onClick={() => navigate('/tasks')}
                  className="p-4 rounded-xl border border-hairline hover:border-accent/40 hover:bg-row-hover transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded bg-canvas border border-hairline text-ink">
                        {task.id}
                      </span>
                      <PriorityBadge priority={task.priority} size="xs" />
                      <span className="text-xs text-muted">{task.project}</span>
                    </div>
                    <h3 className="text-sm font-semibold text-ink">{task.title}</h3>
                  </div>
                  <div className="flex items-center gap-3 text-xs font-mono">
                    <span className={task.overdue ? 'text-danger-text font-bold' : 'text-muted'}>
                      Due {task.dueDate}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Executive Welcome Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-5 sm:p-6 bg-card rounded-xl border border-hairline shadow-xs">
        <div>
          <div className="flex items-center gap-2 mb-1.5 flex-wrap">
            <span className="w-2 h-2 rounded-full bg-accent" />
            <span className="text-[11px] font-bold text-accent uppercase tracking-wider">
              Executive Portfolio Overview
            </span>
            {isDevPreviewSession && (
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-accent-soft text-accent border border-accent-border">
                Phase 2 UI Shell (Live MongoDB data connects in Phase 7)
              </span>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-ink tracking-tight">
            {getGreeting(currentUser?.name)}
          </h1>
          <p className="text-xs sm:text-sm text-muted mt-1">
            Monitor architectural design milestones, construction deliverables, and studio workloads.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap sm:flex-nowrap">
          <div className="flex items-center gap-1 bg-canvas border border-hairline rounded-lg p-0.5 text-xs">
            {['This Month', 'This Quarter', 'YTD'].map((period) => (
              <button
                key={period}
                type="button"
                onClick={() => {
                  setSelectedPeriod(period);
                  showToast(`Reporting horizon set to ${period}`, 'info');
                }}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-all cursor-pointer ${
                  selectedPeriod === period
                    ? 'bg-card text-accent shadow-xs font-semibold border border-hairline/70'
                    : 'text-muted hover:text-ink'
                }`}
              >
                {period}
              </button>
            ))}
          </div>

          {canCreateProject && (
            <Button
              variant="primary"
              size="sm"
              icon={Plus}
              onClick={() => setPreviewCreateOpen(true)}
            >
              New Project
            </Button>
          )}
        </div>
      </div>

      {/* 6 KPI Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3.5">
        <StatCard
          title="Total Projects"
          value={kpis.totalProjects}
          description="All sites"
          trend={preview ? 'Portfolio' : 'Phase 7'}
          trendPositive={true}
          icon={FolderKanban}
          variant="default"
          onClick={() => navigate('/projects')}
        />
        <StatCard
          title="Active Sites"
          value={kpis.activeProjects}
          description="In execution"
          trend={preview ? 'On track' : 'Phase 7'}
          trendPositive={true}
          icon={Clock}
          variant="primary"
          onClick={() => navigate('/projects')}
        />
        <StatCard
          title="Completed"
          value={kpis.completedProjects}
          description="Handed over"
          trend={preview ? 'Verified' : 'Phase 7'}
          trendPositive={true}
          icon={CheckCircle2}
          variant="success"
          onClick={() => navigate('/projects')}
        />
        <StatCard
          title="On Hold"
          value={kpis.onHoldProjects}
          description="Clearance"
          trend={preview ? 'Review' : 'Phase 7'}
          trendPositive={false}
          icon={AlertTriangle}
          variant="warning"
          onClick={() => navigate('/projects')}
        />
        <StatCard
          title="Total Tasks"
          value={kpis.totalTasks}
          description="Deliverables"
          trend={preview ? 'Active' : 'Phase 7'}
          trendPositive={true}
          icon={CheckSquare}
          variant="info"
          onClick={() => navigate('/tasks')}
        />
        <StatCard
          title="Overdue"
          value={kpis.overdueTasks}
          description="Past due"
          trend={preview ? 'Priority' : 'Phase 7'}
          trendPositive={false}
          icon={AlertCircle}
          variant="danger"
          onClick={() => navigate('/tasks')}
        />
      </div>

      {/* Analytics Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <ProjectProgressChart projects={projects} />
        </div>
        <div className="lg:col-span-1">
          <TaskStatusChart summary={preview?.taskDistribution || []} />
        </div>
      </div>

      {/* Analytics Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <MonthlyCompletionChart data={preview?.monthlyVelocity || []} />

        <div className="bg-card rounded-xl border border-hairline p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="flex items-center gap-1.5 mb-0.5">
                <Flag className="w-4 h-4 text-accent" aria-hidden="true" />
                <h2 className="text-sm sm:text-base font-bold text-ink">
                  Project Timeline &amp; Key Milestones
                </h2>
              </div>
              <p className="text-xs text-muted">
                Critical path milestones requiring approvals and handovers
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/milestones')}
              className="text-xs font-semibold text-accent hover:text-accent-hover cursor-pointer"
            >
              View Roadmap →
            </button>
          </div>

          {!preview?.milestones?.length ? (
            <EmptyState
              icon={Flag}
              title="No milestones queued"
              description="Stage gates and critical milestones will sync here in Phase 5."
            />
          ) : (
            <div className="space-y-3">
              {preview.milestones.map((m) => (
                <div
                  key={m.id}
                  onClick={() => navigate('/milestones')}
                  className="p-3 bg-card border border-divider rounded-lg hover:border-hairline hover:bg-row-hover transition-colors cursor-pointer"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h3 className="text-xs font-semibold text-ink">{m.title}</h3>
                      <span className="text-[11px] text-muted">{m.project}</span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[11px] text-muted flex items-center gap-1 font-mono">
                        <Calendar className="w-3 h-3" aria-hidden="true" />
                        {m.targetDate}
                      </span>
                      <StatusBadge status={m.status} size="xs" />
                    </div>
                  </div>
                  <div className="mt-2.5 flex items-center gap-2">
                    <ProgressBar value={m.progress} size="sm" className="flex-1" />
                    <span className="text-[10px] font-mono font-bold text-muted w-7 text-right">
                      {m.progress}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Portfolio Table Styling Verification */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm sm:text-base font-bold text-ink">
              Capital Projects Portfolio Snapshot
            </h2>
            <p className="text-xs text-muted">
              Sortable portfolio summary built with the reusable semantic DataTable component
            </p>
          </div>
          <Button variant="ghost" size="xs" icon={ArrowRight} iconPosition="right" onClick={() => navigate('/projects')}>
            Open Projects
          </Button>
        </div>

        <DataTable
          caption="Portfolio projects progress summary"
          columns={projectColumns}
          data={sortedProjects}
          sortBy={sortBy}
          sortDirection={sortDirection}
          onSort={handleSort}
          onRowClick={(row) => navigate(`/projects/${row.id}`)}
          emptyTitle="No portfolio projects loaded"
          emptyDescription="Project records from MongoDB will populate in Phase 5."
        />
      </div>

      {/* Lower 3-Column Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Deadlines */}
        <div className="bg-card rounded-xl border border-hairline p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm sm:text-base font-bold text-ink">Deadlines &amp; Urgent Items</h2>
            <button
              type="button"
              onClick={() => navigate('/tasks')}
              className="text-xs font-semibold text-accent hover:underline cursor-pointer"
            >
              Tasks →
            </button>
          </div>
          {!preview?.deadlines?.length ? (
            <p className="text-xs text-muted py-6 text-center">No upcoming deadlines loaded.</p>
          ) : (
            <div className="space-y-2.5">
              {preview.deadlines.map((d) => (
                <div
                  key={d.id}
                  onClick={() => navigate('/tasks')}
                  className="flex items-center justify-between p-2.5 rounded-lg border border-divider hover:bg-row-hover transition-colors text-xs cursor-pointer gap-2"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-ink truncate">{d.title}</div>
                    <div className="text-[11px] text-muted truncate">
                      {d.id} • {d.project}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={`font-mono text-[11px] ${d.overdue ? 'text-danger-text font-bold' : 'text-muted'}`}>
                      {d.dueDate}
                    </span>
                    <PriorityBadge priority={d.priority} size="xs" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Activity */}
        <div className="bg-card rounded-xl border border-hairline p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-accent" aria-hidden="true" />
              <h2 className="text-sm sm:text-base font-bold text-ink">Recent Site Activity</h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/activity')}
              className="text-xs font-semibold text-accent hover:underline cursor-pointer"
            >
              Logs →
            </button>
          </div>
          {!preview?.activities?.length ? (
            <p className="text-xs text-muted py-6 text-center">Audit activity stream connects in Phase 10.</p>
          ) : (
            <div className="space-y-3">
              {preview.activities.map((act) => (
                <div key={act.id} className="p-2.5 rounded-lg bg-canvas/60 border border-divider text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-ink">{act.actor}</span>
                    <span className="text-[10px] font-mono text-muted">{act.time}</span>
                  </div>
                  <p className="text-muted mt-0.5">
                    {act.action} <span className="font-medium text-ink">{act.target}</span>
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Team Workload */}
        <div className="bg-card rounded-xl border border-hairline p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-1.5">
              <Users className="w-4 h-4 text-accent" aria-hidden="true" />
              <h2 className="text-sm sm:text-base font-bold text-ink">Studio Workload</h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/team')}
              className="text-xs font-semibold text-accent hover:underline cursor-pointer"
            >
              Team →
            </button>
          </div>
          {!preview?.workload?.length ? (
            <p className="text-xs text-muted py-6 text-center">Workload telemetry connects in Phase 8.</p>
          ) : (
            <div className="space-y-3">
              {preview.workload.map((member) => (
                <div key={member.name} className="p-2.5 rounded-lg border border-divider text-xs">
                  <div className="flex items-center justify-between mb-1.5">
                    <div>
                      <span className="font-semibold text-ink block">{member.name}</span>
                      <span className="text-[10px] text-muted">{member.role}</span>
                    </div>
                    <div className="text-right font-mono">
                      <span className="font-bold text-ink">{member.capacity}%</span>
                      <span className="text-[10px] text-muted block">{member.active} active</span>
                    </div>
                  </div>
                  <ProgressBar value={member.capacity} size="xs" />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Phase 2 Reusable Modal Preview */}
      <Modal
        isOpen={previewCreateOpen}
        onClose={() => setPreviewCreateOpen(false)}
        title="Initiate New Construction Project"
        subtitle="Full project creation & MongoDB persistence activates in Phase 5"
        maxWidth="max-w-lg"
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setPreviewCreateOpen(false)}>
              Close
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setPreviewCreateOpen(false);
                navigate('/projects');
              }}
            >
              Go to All Projects
            </Button>
          </>
        }
      >
        <p className="text-xs text-muted leading-relaxed">
          This modal demonstrates the migrated native <code className="font-mono text-ink">&lt;dialog&gt;</code> shell with architectural typography, ESC/backdrop light-dismiss, and scroll containment. Complete Project CRUD fields, Project ID generation, and team assignments will be wired in Phase 5.
        </p>
      </Modal>
    </div>
  );
}

export default Dashboard;
