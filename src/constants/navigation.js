import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  Calendar,
  Flag,
  Users,
  Activity,
  Settings,
  Store,
} from 'lucide-react';
import { ROLES } from './domain';
import { PERMISSIONS } from './permissions';

export const ROUTES = Object.freeze({
  LOGIN: '/login',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
  DASHBOARD: '/',
  PROJECTS: '/projects',
  PROJECT_DETAILS: '/projects/:id',
  TASKS: '/tasks',
  TASK_BOARD: '/board',
  CALENDAR: '/calendar',
  MILESTONES: '/milestones',
  TEAM: '/team',
  REPORTS: '/reports',
  ACTIVITY: '/activity',
  NOTIFICATIONS: '/notifications',
  SETTINGS: '/settings',
  VENDORS: '/vendors',
  VENDOR_DETAILS: '/vendors/:id',
});

export const NAV_GROUPS = [
  {
    group: 'WORKSPACE',
    items: [
      {
        to: ROUTES.DASHBOARD,
        label: 'Dashboard',
        icon: LayoutDashboard,
        exact: true,
        roles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.EMPLOYEE],
      },
      {
        to: ROUTES.PROJECTS,
        label: 'All Projects',
        icon: FolderKanban,
        roles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.EMPLOYEE],
      },
      {
        to: ROUTES.TASKS,
        label: 'My Tasks',
        labelByRole: { [ROLES.SUPER_ADMIN]: 'All Tasks', [ROLES.ADMIN]: 'All Tasks' },
        icon: CheckSquare,
        exact: true,
        roles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.EMPLOYEE],
      },
      {
        to: ROUTES.CALENDAR,
        label: 'Calendar',
        icon: Calendar,
        roles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.EMPLOYEE],
      },
      {
        to: ROUTES.MILESTONES,
        label: 'Milestones',
        icon: Flag,
        roles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.EMPLOYEE],
      },
    ],
  },
  {
    group: 'MANAGEMENT',
    items: [
      {
        to: ROUTES.TEAM,
        label: 'Team Members',
        icon: Users,
        roles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.EMPLOYEE],
      },
      {
        to: ROUTES.ACTIVITY,
        label: 'Activity Logs',
        icon: Activity,
        roles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.EMPLOYEE],
      },
      {
        to: ROUTES.VENDORS,
        label: 'Vendor Directory',
        icon: Store,
        roles: [ROLES.SUPER_ADMIN, ROLES.ADMIN],
        permission: PERMISSIONS.VENDORS_READ,
      },
    ],
  },
  {
    group: 'SYSTEM',
    items: [
      {
        to: ROUTES.SETTINGS,
        label: 'Settings',
        icon: Settings,
        roles: [ROLES.SUPER_ADMIN],
        permission: PERMISSIONS.SETTINGS_MANAGE,
      },
    ],
  },
];

export const ROUTE_LABELS = Object.freeze({
  projects: 'All Projects',
  tasks: 'My Tasks',
  board: 'Task Board',
  calendar: 'Schedule Calendar',
  milestones: 'Roadmap & Milestones',
  team: 'Team Members',
  reports: 'Task Reports & Analytics',
  activity: 'Site Activity Logs',
  vendors: 'Vendor Directory',
  notifications: 'Notifications',
  settings: 'Organization Settings',
});
