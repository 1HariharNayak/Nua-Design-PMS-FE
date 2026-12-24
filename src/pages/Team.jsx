import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  LoaderCircle,
  MoreHorizontal,
  Search,
  UserPlus,
} from 'lucide-react';
import { Button } from '../components/common/Button';
import { RoleBadge } from '../components/common/Badge';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { DataTable } from '../components/common/Table';
import { Dropdown } from '../components/common/Dropdown';
import { PermissionGate } from '../components/common/PermissionGate';
import { Select } from '../components/common/Select';
import { MemberFormModal } from '../components/employees/MemberFormModal';
import { ROLES } from '../constants/domain';
import { PERMISSIONS } from '../constants/permissions';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { extractApiError } from '../services/apiClient';
import { userService } from '../services/userService';

const DEV_PREVIEW_TEAM = [
  { id: 'prev-1', employeeId: 'NUA-001', fullName: 'Anant', email: 'anant@nuadesigns.local', designation: 'Principal Architect', role: ROLES.SUPER_ADMIN, accountStatus: 'Active' },
  { id: 'prev-2', employeeId: 'NUA-002', fullName: 'Bikash', email: 'bikash@nuadesigns.local', designation: 'Lead Project Coordinator', role: ROLES.ADMIN, accountStatus: 'Active' },
  { id: 'prev-3', employeeId: 'NUA-003', fullName: 'Shiba', email: 'shiba@nuadesigns.local', designation: 'Senior Structural & MEP Coordinator', role: ROLES.ADMIN, accountStatus: 'Active' },
  { id: 'prev-4', employeeId: 'NUA-004', fullName: 'Avijit', email: 'avijit@nuadesigns.local', designation: 'Architectural Designer', role: ROLES.EMPLOYEE, accountStatus: 'Active' },
  { id: 'prev-5', employeeId: 'NUA-005', fullName: 'Himanshu', email: 'himanshu@nuadesigns.local', designation: 'MEP & HVAC Engineer', role: ROLES.EMPLOYEE, accountStatus: 'Active' },
  { id: 'prev-6', employeeId: 'NUA-007', fullName: 'Payoswini', email: 'payoswini@nuadesigns.local', designation: 'Interior & Concept Architect', role: ROLES.EMPLOYEE, accountStatus: 'Active' },
];

export function Team() {
  const { currentUser, hasPermission, isDevPreviewSession } = useAuth();
  const { showToast } = useToast();

  const canViewFullRoster = hasPermission(PERMISSIONS.USERS_LIST);
  const canManageUsers = hasPermission(PERMISSIONS.USERS_CREATE_EMPLOYEE)
    || hasPermission(PERMISSIONS.USERS_UPDATE_EMPLOYEE);
  const canManageAllRoles = hasPermission(PERMISSIONS.USERS_CREATE_ADMIN);

  const [members, setMembers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [settledSearchQuery, setSettledSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [settledRoleFilter, setSettledRoleFilter] = useState('All');
  const [settledStatusFilter, setSettledStatusFilter] = useState('All');
  const isFiltering = searchQuery !== settledSearchQuery || roleFilter !== settledRoleFilter || statusFilter !== settledStatusFilter;

  const [formOpen, setFormOpen] = useState(false);
  const [editingMember, setEditingMember] = useState(null);
  const [statusTarget, setStatusTarget] = useState(null);

  const fetchRoster = useCallback(async () => {
    if (isDevPreviewSession) {
      setMembers(DEV_PREVIEW_TEAM);
      setLoadError('');
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setLoadError('');
    try {
      if (canViewFullRoster) {
        const res = await userService.listUsers({ limit: 100 });
        setMembers(res?.data?.users || []);
      } else {
        const res = await userService.getDirectory();
        setMembers(res?.data?.users || []);
      }
    } catch (error) {
      setLoadError(extractApiError(error, 'Failed to load team directory.'));
    } finally {
      setIsLoading(false);
    }
  }, [canViewFullRoster, isDevPreviewSession]);

  useEffect(() => {
    fetchRoster();
  }, [fetchRoster]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSettledSearchQuery(searchQuery);
      setSettledRoleFilter(roleFilter);
      setSettledStatusFilter(statusFilter);
    }, 220);
    return () => window.clearTimeout(timer);
  }, [searchQuery, roleFilter, statusFilter]);

  const filteredMembers = useMemo(() => {
    const q = settledSearchQuery.toLowerCase().trim();
    return members.filter((member) => {
      if (settledRoleFilter !== 'All' && member.role !== settledRoleFilter) return false;
      if (
        canViewFullRoster &&
        settledStatusFilter !== 'All' &&
        member.accountStatus !== settledStatusFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        String(member.fullName || member.name || '').toLowerCase().includes(q) ||
        String(member.employeeId || '').toLowerCase().includes(q) ||
        String(member.designation || '').toLowerCase().includes(q) ||
        String(member.email || '').toLowerCase().includes(q)
      );
    });
  }, [members, settledSearchQuery, settledRoleFilter, settledStatusFilter, canViewFullRoster]);

  const handleOpenCreate = () => {
    if (isDevPreviewSession) {
      showToast('Sign in with a Super Admin backend account to provision live users', 'info');
      return;
    }
    setEditingMember(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (member) => {
    if (isDevPreviewSession) {
      showToast('Sign in with a Super Admin backend account to edit team members', 'info');
      return;
    }
    setEditingMember(member);
    setFormOpen(true);
  };

  const canEditMember = (member) => canManageUsers && (
    canManageAllRoles || member.role === ROLES.EMPLOYEE
  );

  const handleConfirmStatusToggle = async () => {
    if (!statusTarget) return;
    if (isDevPreviewSession) {
      showToast('Account status mutations require a live Super Admin backend session', 'info');
      setStatusTarget(null);
      return;
    }

    const nextStatus = statusTarget.accountStatus === 'Active' ? 'Inactive' : 'Active';
    try {
      await userService.updateUserStatus(statusTarget.id, nextStatus);
      showToast(`${statusTarget.fullName} marked as ${nextStatus}`);
      setStatusTarget(null);
      await fetchRoster();
    } catch (error) {
      showToast(extractApiError(error, 'Failed to change account status'), 'error');
    }
  };

  const columns = [
    {
      key: 'employeeId',
      header: 'ID',
      render: (row) => (
        <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded bg-canvas border border-hairline text-ink">
          {row.employeeId}
        </span>
      ),
    },
    {
      key: 'fullName',
      header: 'Team Member',
      render: (row) => (
        <div className="min-w-0">
          <div className="font-semibold text-ink truncate">{row.fullName || row.name}</div>
          {canViewFullRoster && row.email && (
            <div className="text-[11px] text-muted truncate">{row.email}</div>
          )}
        </div>
      ),
    },
    {
      key: 'designation',
      header: 'Designation',
      render: (row) => <span className="text-ink">{row.designation}</span>,
    },
    {
      key: 'role',
      header: 'Access Role',
      render: (row) => <RoleBadge role={row.role} />,
    },
    ...(canViewFullRoster
      ? [
          {
            key: 'accountStatus',
            header: 'Status',
            render: (row) => {
              const active = row.accountStatus === 'Active';
              return (
                <span
                  className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-medium border ${
                    active
                      ? 'bg-success-soft text-success-text border-success-border'
                      : 'bg-danger-soft text-danger-text border-danger-border'
                  }`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-current opacity-85" aria-hidden="true" />
                  <span>{row.accountStatus}</span>
                </span>
              );
            },
          },
        ]
      : []),
    ...(canManageUsers || hasPermission(PERMISSIONS.USERS_MANAGE_STATUS)
      ? [
          {
            key: 'actions',
            header: 'Governance',
            headerClassName: 'text-right',
            cellClassName: 'text-right',
            render: (row) => {
              const isSelf = row.id === currentUser?.id;
              const isActive = row.accountStatus === 'Active';
              if (!canEditMember(row) && !hasPermission(PERMISSIONS.USERS_MANAGE_STATUS)) {
                return <span className="text-muted">—</span>;
              }
                return (
                <Dropdown portal align="right" widthClass="w-48" className="flex justify-end" trigger={({ open, toggle }) => <Button variant="secondary" size="xs" aria-label={`${row.fullName || row.name} actions`} title="Team member actions" aria-expanded={open} onClick={toggle}><MoreHorizontal className="h-4 w-4" aria-hidden="true" /></Button>}>
                  {({ close }) => <div className="p-1.5" role="menu" aria-label={`${row.fullName || row.name} actions`}>
                    {canEditMember(row) && <button type="button" role="menuitem" onClick={() => { close(); handleOpenEdit(row); }} className="w-full rounded-lg px-3 py-2 text-left text-xs font-medium text-ink transition-colors hover:bg-row-hover">Edit</button>}
                    {hasPermission(PERMISSIONS.USERS_MANAGE_STATUS) && <button type="button" role="menuitem" disabled={isSelf} title={isSelf ? 'Cannot deactivate your own Super Admin account' : undefined} onClick={() => { close(); setStatusTarget(row); }} className={`w-full rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors hover:bg-row-hover disabled:opacity-50 ${isActive ? 'text-danger-text' : 'text-success-text'}`}>{isActive ? 'Deactivate' : 'Activate'}</button>}
                  </div>}
                </Dropdown>
              );
            },
          },
        ]
      : []),
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 sm:p-6 bg-card rounded-xl border border-hairline shadow-xs">
        <div>
          <div className="flex items-center gap-2 mb-1.5 flex-wrap">
            <span className="w-2 h-2 rounded-full bg-accent" />
            <span className="text-[11px] font-bold text-accent uppercase tracking-wider">
              Human Capital &amp; Access Governance
            </span>
            {isDevPreviewSession && (
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-accent-soft text-accent border border-accent-border">
                Preview Roster
              </span>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-ink tracking-tight">
            Team Members
          </h1>
          <p className="text-xs sm:text-sm text-muted mt-1">
            Studio roster and RBAC role assignments enforced on `/api/v1/users`.
          </p>
        </div>

        <PermissionGate anyPermissions={[PERMISSIONS.USERS_CREATE_EMPLOYEE, PERMISSIONS.USERS_UPDATE_EMPLOYEE]}>
          <Button variant="primary" size="md" icon={UserPlus} onClick={handleOpenCreate}>
            {canManageAllRoles ? 'Add Member' : 'Add Employee'}
          </Button>
        </PermissionGate>
      </div>

      {loadError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 p-3.5 rounded-xl bg-danger-soft border border-danger-border text-danger-text text-xs"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{loadError}</span>
        </div>
      )}

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 p-3.5 bg-card rounded-xl border border-hairline shadow-xs">
        <search className="relative flex-1">
          <Search
            className="w-4 h-4 text-muted absolute left-3 top-2.5 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search team by ID, name, designation, or email..."
            aria-label="Search team members"
            className="w-full pl-9 pr-9 py-2 text-xs text-ink bg-input-bg border border-input-border rounded-lg placeholder:text-input-placeholder focus:bg-card focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/15"
          />
        </search>

        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
          <Select
            aria-label="Filter by role"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            options={[
              { value: 'All', label: 'All Roles' },
              { value: ROLES.SUPER_ADMIN, label: 'Super Admin' },
              { value: ROLES.ADMIN, label: 'Admin' },
              { value: ROLES.EMPLOYEE, label: 'Employee' },
            ]}
            containerClassName="min-w-[140px]"
          />

          {canViewFullRoster && (
            <Select
              aria-label="Filter by account status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              options={[
                { value: 'All', label: 'All Statuses' },
                { value: 'Active', label: 'Active' },
                { value: 'Inactive', label: 'Inactive' },
              ]}
              containerClassName="min-w-[130px]"
            />
          )}
        </div>
      </div>

      <div className="relative" aria-busy={isLoading || isFiltering}>
        {isFiltering && <div className="absolute inset-0 z-20 flex min-h-56 items-center justify-center rounded-lg bg-card/75 backdrop-blur-[1px]" role="status" aria-live="polite"><span className="flex items-center gap-2 rounded-full border border-hairline bg-card px-4 py-2.5 text-sm font-medium text-ink shadow-md"><LoaderCircle className="h-5 w-5 animate-spin text-accent" aria-hidden="true" />Filtering team...</span></div>}
        <DataTable
          caption="Studio team members and RBAC roles"
          columns={columns}
          data={filteredMembers}
          isLoading={isLoading}
          emptyTitle="No matching studio members"
          emptyDescription="Try clearing search or role filters to view active personnel."
        />
      </div>

      <MemberFormModal
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingMember(null);
        }}
        member={editingMember}
        onSaved={fetchRoster}
      />

      <ConfirmDialog
        isOpen={Boolean(statusTarget)}
        onClose={() => setStatusTarget(null)}
        onConfirm={handleConfirmStatusToggle}
        title={
          statusTarget?.accountStatus === 'Active'
            ? 'Deactivate User Account?'
            : 'Reactivate User Account?'
        }
        message={
          statusTarget?.accountStatus === 'Active'
            ? `Deactivating ${statusTarget?.fullName} immediately revokes active refresh sessions and blocks sign-in until reactivated.`
            : `Restore active workspace sign-in privileges for ${statusTarget?.fullName}?`
        }
        confirmText={statusTarget?.accountStatus === 'Active' ? 'Deactivate' : 'Reactivate'}
        cancelText="Cancel"
        type={statusTarget?.accountStatus === 'Active' ? 'danger' : 'info'}
      />
    </div>
  );
}

export default Team;
