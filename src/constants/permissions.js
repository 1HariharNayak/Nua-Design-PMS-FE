import { ROLES } from './domain';

export const PERMISSIONS = Object.freeze({
  USERS_LIST: 'users:list',
  USERS_READ_DIRECTORY: 'users:read_directory',
  USERS_READ_ANY: 'users:read_any',
  USERS_CREATE_ADMIN: 'users:create_admin',
  USERS_CREATE_EMPLOYEE: 'users:create_employee',
  USERS_UPDATE_EMPLOYEE: 'users:update_employee',
  USERS_UPDATE_ANY: 'users:update_any',
  USERS_MANAGE_STATUS: 'users:manage_status',

  VENDORS_READ: 'vendors:read',
  VENDORS_MANAGE: 'vendors:manage',

  PROJECTS_CREATE: 'projects:create',
  PROJECTS_READ_ALL: 'projects:read_all',
  PROJECTS_READ_ASSIGNED: 'projects:read_assigned',
  PROJECTS_UPDATE_ANY: 'projects:update_any',
  PROJECTS_UPDATE_ASSIGNED: 'projects:update_assigned',
  PROJECTS_DELETE: 'projects:delete',
  PROJECTS_ASSIGN_ADMINS: 'projects:assign_admins',
  PROJECTS_ASSIGN_EMPLOYEES: 'projects:assign_employees',
  PROJECTS_MANAGE_LIFECYCLE: 'projects:manage_lifecycle',

  TASKS_CREATE: 'tasks:create',
  TASKS_READ_ALL: 'tasks:read_all',
  TASKS_READ_ASSIGNED: 'tasks:read_assigned',
  TASKS_ASSIGN: 'tasks:assign',
  TASKS_UPDATE_ANY: 'tasks:update_any',
  TASKS_UPDATE_OWN_PROGRESS: 'tasks:update_own_progress',
  TASKS_SUBMIT_REVIEW: 'tasks:submit_review',
  TASKS_REVIEW_APPROVE: 'tasks:review_approve',
  TASKS_DELETE: 'tasks:delete',
  TASKS_COMMENT: 'tasks:comment',
  TASKS_UPLOAD: 'tasks:upload',

  REPORTS_VIEW_ALL: 'reports:view_all',
  REPORTS_VIEW_ASSIGNED: 'reports:view_assigned',
  ACTIVITY_VIEW_ALL: 'activity:view_all',
  ACTIVITY_VIEW_OWN: 'activity:view_own',
  NOTIFICATIONS_VIEW_ALL: 'notifications:view_all',
  NOTIFICATIONS_VIEW_OWN: 'notifications:view_own',
  SETTINGS_MANAGE: 'settings:manage',
});

const SUPER_ADMIN_PROJECT_MUTATIONS = new Set([
  PERMISSIONS.PROJECTS_CREATE,
  PERMISSIONS.PROJECTS_UPDATE_ANY,
  PERMISSIONS.PROJECTS_UPDATE_ASSIGNED,
  PERMISSIONS.PROJECTS_ASSIGN_ADMINS,
  PERMISSIONS.PROJECTS_ASSIGN_EMPLOYEES,
]);

export const ROLE_PERMISSIONS = Object.freeze({
  [ROLES.SUPER_ADMIN]: Object.freeze(Object.values(PERMISSIONS).filter((permission) => !SUPER_ADMIN_PROJECT_MUTATIONS.has(permission))),

  [ROLES.ADMIN]: Object.freeze([
    PERMISSIONS.USERS_LIST,
    PERMISSIONS.USERS_READ_DIRECTORY,
    PERMISSIONS.USERS_READ_ANY,
    PERMISSIONS.VENDORS_READ,
    PERMISSIONS.VENDORS_MANAGE,
    PERMISSIONS.PROJECTS_READ_ASSIGNED,
    PERMISSIONS.PROJECTS_CREATE,
    PERMISSIONS.PROJECTS_UPDATE_ASSIGNED,
    PERMISSIONS.PROJECTS_ASSIGN_EMPLOYEES,
    PERMISSIONS.PROJECTS_MANAGE_LIFECYCLE,
    PERMISSIONS.TASKS_CREATE,
    PERMISSIONS.TASKS_READ_ASSIGNED,
    PERMISSIONS.TASKS_ASSIGN,
    PERMISSIONS.TASKS_UPDATE_OWN_PROGRESS,
    PERMISSIONS.TASKS_SUBMIT_REVIEW,
    PERMISSIONS.TASKS_REVIEW_APPROVE,
    PERMISSIONS.TASKS_COMMENT,
    PERMISSIONS.TASKS_UPLOAD,
    PERMISSIONS.REPORTS_VIEW_ASSIGNED,
    PERMISSIONS.ACTIVITY_VIEW_OWN,
    PERMISSIONS.NOTIFICATIONS_VIEW_OWN,
  ]),

  [ROLES.EMPLOYEE]: Object.freeze([
    PERMISSIONS.USERS_READ_DIRECTORY,
    PERMISSIONS.PROJECTS_READ_ASSIGNED,
    PERMISSIONS.TASKS_READ_ASSIGNED,
    PERMISSIONS.TASKS_CREATE,
    PERMISSIONS.TASKS_ASSIGN,
    PERMISSIONS.TASKS_UPDATE_OWN_PROGRESS,
    PERMISSIONS.TASKS_SUBMIT_REVIEW,
    PERMISSIONS.TASKS_COMMENT,
    PERMISSIONS.TASKS_UPLOAD,
    PERMISSIONS.ACTIVITY_VIEW_OWN,
    PERMISSIONS.NOTIFICATIONS_VIEW_OWN,
  ]),
});

export const PERMISSION_CATALOG = Object.freeze([
  {
    category: 'Vendor Directory',
    key: PERMISSIONS.VENDORS_READ,
    label: 'View the Vendor Directory',
  },
  {
    category: 'Vendor Directory',
    key: PERMISSIONS.VENDORS_MANAGE,
    label: 'Manage Vendor Records',
  },
  {
    category: 'User Governance',
    key: PERMISSIONS.USERS_CREATE_ADMIN,
    label: 'Create Admin & Employee Accounts',
  },
  {
    category: 'User Governance',
    key: PERMISSIONS.USERS_MANAGE_STATUS,
    label: 'Edit Members & Activate / Deactivate Accounts',
  },
  {
    category: 'User Governance',
    key: PERMISSIONS.USERS_UPDATE_EMPLOYEE,
    label: 'Edit Employee Profiles',
  },
  {
    category: 'User Governance',
    key: PERMISSIONS.USERS_LIST,
    label: 'View Full Roster Contacts & Status',
  },
  {
    category: 'Projects',
    key: PERMISSIONS.PROJECTS_CREATE,
    label: 'Create Projects',
  },
  {
    category: 'Projects',
    key: PERMISSIONS.PROJECTS_DELETE,
    label: 'Delete Assigned Projects',
  },
  {
    category: 'Projects',
    key: PERMISSIONS.PROJECTS_READ_ALL,
    label: 'View All Organization Projects',
  },
  {
    category: 'Projects',
    key: PERMISSIONS.PROJECTS_ASSIGN_ADMINS,
    label: 'Assign Admins to Projects',
  },
  {
    category: 'Projects',
    key: PERMISSIONS.PROJECTS_UPDATE_ASSIGNED,
    label: 'Manage Permitted Projects & Assign Employees',
  },
  {
    category: 'Projects',
    key: PERMISSIONS.PROJECTS_MANAGE_LIFECYCLE,
    label: 'Change Status or Reopen Assigned Projects',
  },
  {
    category: 'Tasks & Review',
    key: PERMISSIONS.TASKS_CREATE,
    label: 'Create Tasks, Subtasks & Set Priorities / Deadlines',
  },
  {
    category: 'Tasks & Review',
    key: PERMISSIONS.TASKS_REVIEW_APPROVE,
    label: 'Approve or Reject Employee Task Submissions',
  },
  {
    category: 'Tasks & Review',
    key: PERMISSIONS.TASKS_UPDATE_OWN_PROGRESS,
    label: 'Update Progress, Submit Work, Comment & Upload Drawings',
  },
  {
    category: 'Analytics & Governance',
    key: PERMISSIONS.REPORTS_VIEW_ASSIGNED,
    label: 'View Operational Reports & Project Analytics',
  },
  {
    category: 'Analytics & Governance',
    key: PERMISSIONS.ACTIVITY_VIEW_ALL,
    label: 'View Organization-Wide Activity Audit Logs',
  },
  {
    category: 'Analytics & Governance',
    key: PERMISSIONS.SETTINGS_MANAGE,
    label: 'Manage Organization & System Settings',
  },
]);

export const getPermissionsForRole = (role) => ROLE_PERMISSIONS[role] || [];

export const roleHasPermission = (role, permission) => {
  if (!role || !permission) return false;
  return getPermissionsForRole(role).includes(permission);
};
