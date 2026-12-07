import { ROLES } from '../constants/domain';

const DEV_SESSION_KEY = 'nua_pm_phase2_dev_preview';

/**
 * Isolated development-only UI preview helpers.
 * Never stores passwords or production tokens, and is disabled in production builds.
 */
export const isDevPreviewEnabled = () => {
  return Boolean(import.meta.env.DEV) && import.meta.env.VITE_ENABLE_DEV_AUTH !== 'false';
};

export const DEV_PREVIEW_PROFILES = Object.freeze({
  [ROLES.SUPER_ADMIN]: {
    id: 'dev-super-admin',
    employeeId: 'NUA-001',
    name: 'Anant Studio Lead',
    email: 'superadmin@nua-pm.local',
    designation: 'Principal Architect',
    role: ROLES.SUPER_ADMIN,
    isDevPreview: true,
  },
  [ROLES.ADMIN]: {
    id: 'dev-admin',
    employeeId: 'NUA-002',
    name: 'Bikash Coordinator',
    email: 'admin@nua-pm.local',
    designation: 'Lead Project Manager',
    role: ROLES.ADMIN,
    isDevPreview: true,
  },
  [ROLES.EMPLOYEE]: {
    id: 'dev-employee',
    employeeId: 'NUA-003',
    name: 'Payoswini Architect',
    email: 'employee@nua-pm.local',
    designation: 'Design Engineer',
    role: ROLES.EMPLOYEE,
    isDevPreview: true,
  },
});

export const getStoredDevPreviewUser = () => {
  if (!isDevPreviewEnabled()) return null;
  try {
    const raw = sessionStorage.getItem(DEV_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.isDevPreview && Object.values(ROLES).includes(parsed.role)) {
      return parsed;
    }
  } catch {
    return null;
  }
  return null;
};

export const createDevPreviewUser = (role) => {
  if (!isDevPreviewEnabled()) return null;
  const profile = DEV_PREVIEW_PROFILES[role] || DEV_PREVIEW_PROFILES[ROLES.SUPER_ADMIN];
  try {
    sessionStorage.setItem(DEV_SESSION_KEY, JSON.stringify(profile));
  } catch {
    // ignore storage errors
  }
  return profile;
};

export const clearDevPreviewUser = () => {
  try {
    sessionStorage.removeItem(DEV_SESSION_KEY);
  } catch {
    // ignore storage errors
  }
};
