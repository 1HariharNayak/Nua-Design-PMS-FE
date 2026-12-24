export const ROLES = Object.freeze({
  SUPER_ADMIN: 'SUPER_ADMIN',
  ADMIN: 'ADMIN',
  EMPLOYEE: 'EMPLOYEE',
});

export const ROLE_META = Object.freeze({
  [ROLES.SUPER_ADMIN]: {
    key: ROLES.SUPER_ADMIN,
    label: 'Super Admin',
    shortLabel: 'Super Admin',
    description: 'Full Executive Oversight',
    badgeClass: 'bg-accent-soft text-accent border-accent-border',
  },
  [ROLES.ADMIN]: {
    key: ROLES.ADMIN,
    label: 'Admin',
    shortLabel: 'Admin PM',
    description: 'Project & Deliverable Oversight',
    badgeClass: 'bg-success-soft text-success-text border-success-border',
  },
  [ROLES.EMPLOYEE]: {
    key: ROLES.EMPLOYEE,
    label: 'Employee',
    shortLabel: 'Specialist',
    description: 'Task Execution & Site Drawings',
    badgeClass: 'bg-slate-soft text-slate-token border-slate-border',
  },
});

export const PROJECT_TYPES = Object.freeze([
  'Residence',
  'Residential',
  'Apartment',
  'Group Housing',
  'Shopping Mall',
  'Commercial',
  'IT Office',
  'Guest House',
  'Hotel',
  'School',
  'Temple',
  'Interior Office',
  'Interior Residence',
  'Mixed Use',
  'Godown',
  'Other',
]);

export const PROJECT_STATUSES = Object.freeze([
  'Draft',
  'Pending Approval',
  'Approved',
  'Active',
  'Completed',
  'On Hold',
  'Cancelled',
  'Rejected',
]);

export const TASK_PRIORITIES = Object.freeze([
  'Low',
  'Medium',
  'High',
  'Urgent',
]);

export const TASK_STATUSES = Object.freeze([
  'Initiated',
  'In Progress',
  'Completed',
  'Reassignment Requested',
  'Pending',
  'In Progress',
  'Under Review',
  'Completed',
  'On Hold',
]);

export const MILESTONE_STATUSES = Object.freeze([
  'Planned',
  'In Progress',
  'Completed',
  'On Hold',
]);
