import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { ROLES } from '../constants/domain';
import { PERMISSIONS, getPermissionsForRole } from '../constants/permissions';
import { authService } from '../services/authService';
import { rbacService } from '../services/rbacService';
import {
  extractApiError,
  setAccessTokenProvider,
  setAuthLifecycleHandlers,
} from '../services/apiClient';
import {
  clearDevPreviewUser,
  createDevPreviewUser,
  getStoredDevPreviewUser,
  isDevPreviewEnabled,
} from '../services/devAuthPreview';
import { PageLoader } from '../components/common/LoadingState';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => getStoredDevPreviewUser());
  const [accessToken, setAccessToken] = useState(null);
  const [serverPermissions, setServerPermissions] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(false);
  const [isInitializing, setIsInitializing] = useState(() => !getStoredDevPreviewUser());

  const accessTokenRef = useRef(accessToken);
  accessTokenRef.current = accessToken;

  useEffect(() => {
    setAccessTokenProvider(() => accessTokenRef.current);
  }, []);

  const syncServerPermissions = useCallback(async () => {
    try {
      const res = await rbacService.getMyPermissions();
      const list = res?.data?.permissions;
      if (Array.isArray(list)) {
        setServerPermissions(list);
      }
    } catch {
      // Fallback to role matrix if permissions endpoint is temporarily unavailable
    }
  }, []);

  const refreshAccessToken = useCallback(async () => {
    const res = await authService.refresh();
    const user = res?.data?.user || null;
    const token = res?.data?.accessToken || null;
    if (!user || !token) {
      throw new Error('Failed to refresh session');
    }
    clearDevPreviewUser();
    accessTokenRef.current = token;
    setAccessToken(token);
    setCurrentUser(user);
    syncServerPermissions();
    return token;
  }, [syncServerPermissions]);

  const handleAuthFailure = useCallback(() => {
    clearDevPreviewUser();
    accessTokenRef.current = null;
    setAccessToken(null);
    setServerPermissions(null);
    setCurrentUser(null);
  }, []);

  useEffect(() => {
    setAuthLifecycleHandlers({
      onRefresh: refreshAccessToken,
      onAuthFailure: handleAuthFailure,
    });
  }, [refreshAccessToken, handleAuthFailure]);

  // Attempt silent refresh from HttpOnly cookie on initial boot when not in dev preview
  useEffect(() => {
    let mounted = true;
    const devPreview = getStoredDevPreviewUser();
    if (devPreview) {
      setIsInitializing(false);
      return () => {
        mounted = false;
      };
    }

    authService
      .refresh()
      .then((res) => {
        if (!mounted) return;
        const user = res?.data?.user || null;
        const token = res?.data?.accessToken || null;
        if (user && token) {
          accessTokenRef.current = token;
          setAccessToken(token);
          setCurrentUser(user);
          syncServerPermissions();
        }
      })
      .catch(() => {
        // No active cookie session; user remains on public auth screen
      })
      .finally(() => {
        if (mounted) setIsInitializing(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const login = useCallback(async ({ email, password }) => {
    setIsAuthLoading(true);
    try {
      const res = await authService.login({ email, password });
      const user = res?.data?.user;
      const token = res?.data?.accessToken || null;
      if (!user || !token) {
        throw new Error('Invalid authentication response from server.');
      }
      clearDevPreviewUser();
      accessTokenRef.current = token;
      setAccessToken(token);
      const loginCelebration = res?.data?.loginCelebration;
      setCurrentUser(loginCelebration ? { ...user, loginCelebration } : user);
      await syncServerPermissions();
      return { success: true, user };
    } catch (error) {
      const message = extractApiError(error, 'Sign in failed. Please check your credentials.');
      return { success: false, error: message };
    } finally {
      setIsAuthLoading(false);
    }
  }, []);

  const enterDevPreview = useCallback((role = ROLES.SUPER_ADMIN) => {
    if (!isDevPreviewEnabled()) {
      return { success: false, error: 'Development preview mode is disabled.' };
    }
    const previewUser = createDevPreviewUser(role);
    accessTokenRef.current = null;
    setAccessToken(null);
    setServerPermissions(null);
    setCurrentUser(previewUser);
    return { success: true, user: previewUser };
  }, []);

  const switchPreviewRole = useCallback((role) => {
    if (!isDevPreviewEnabled()) return;
    const previewUser = createDevPreviewUser(role);
    setServerPermissions(null);
    setCurrentUser(previewUser);
  }, []);

  const logout = useCallback(async () => {
    if (currentUser && !currentUser.isDevPreview) {
      try {
        await authService.logout();
      } catch {
        // Clear local session regardless of network failure
      }
    }
    clearDevPreviewUser();
    accessTokenRef.current = null;
    setAccessToken(null);
    setServerPermissions(null);
    setCurrentUser(null);
  }, [currentUser]);

  const role = currentUser?.role;
  const isDevPreviewSession = Boolean(currentUser?.isDevPreview);
  const resolvedPermissions =
    !isDevPreviewSession && Array.isArray(serverPermissions)
      ? serverPermissions
      : getPermissionsForRole(role);

  const hasPermission = useCallback(
    (permission) => Boolean(permission && resolvedPermissions.includes(permission)),
    [resolvedPermissions]
  );

  const hasAnyPermission = useCallback(
    (...perms) => perms.some((perm) => resolvedPermissions.includes(perm)),
    [resolvedPermissions]
  );

  const hasRole = useCallback(
    (...roles) => Boolean(role && roles.includes(role)),
    [role]
  );

  const isAuthenticated = Boolean(currentUser);
  const isSuperAdmin = role === ROLES.SUPER_ADMIN;
  const isAdminOnly = role === ROLES.ADMIN;
  const isAdmin = isSuperAdmin || isAdminOnly;
  const isEmployee = role === ROLES.EMPLOYEE;

  if (isInitializing) {
    return (
      <div className="flex-1 min-h-0 h-full w-full bg-canvas flex items-center justify-center p-6">
        <PageLoader label="Restoring workspace session..." />
      </div>
    );
  }

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        accessToken,
        permissions: resolvedPermissions,
        hasPermission,
        hasAnyPermission,
        hasRole,
        isAuthenticated,
        isAuthLoading,
        isDevPreviewSession,
        devPreviewAvailable: isDevPreviewEnabled(),
        login,
        logout,
        refreshAccessToken,
        enterDevPreview,
        switchPreviewRole,
        isSuperAdmin,
        isAdminOnly,
        isAdmin,
        isEmployee,
        canManageUsers: hasAnyPermission(
          PERMISSIONS.USERS_CREATE_EMPLOYEE,
          PERMISSIONS.USERS_UPDATE_EMPLOYEE
        ),
        canCreateProject: hasPermission(PERMISSIONS.PROJECTS_CREATE),
        canEditProject: hasAnyPermission(
          PERMISSIONS.PROJECTS_UPDATE_ANY,
          PERMISSIONS.PROJECTS_UPDATE_ASSIGNED
        ),
        canDeleteProject: hasPermission(PERMISSIONS.PROJECTS_DELETE),
        canAssignProjectAdmins: hasPermission(PERMISSIONS.PROJECTS_ASSIGN_ADMINS),
        canAssignProjectEmployees: hasPermission(PERMISSIONS.PROJECTS_ASSIGN_EMPLOYEES),
        canCreateTask: hasPermission(PERMISSIONS.TASKS_CREATE),
        canAssignTasks: hasPermission(PERMISSIONS.TASKS_ASSIGN),
        canReviewTasks: hasPermission(PERMISSIONS.TASKS_REVIEW_APPROVE),
        canUpdateOwnTaskProgress: hasPermission(PERMISSIONS.TASKS_UPDATE_OWN_PROGRESS),
        canSubmitTaskForReview: hasPermission(PERMISSIONS.TASKS_SUBMIT_REVIEW),
        canManageMilestones: isAdmin,
        canManageEmployees: hasPermission(PERMISSIONS.USERS_MANAGE_STATUS),
        canViewReports: hasAnyPermission(
          PERMISSIONS.REPORTS_VIEW_ALL,
          PERMISSIONS.REPORTS_VIEW_ASSIGNED
        ),
        canViewAllActivity: hasPermission(PERMISSIONS.ACTIVITY_VIEW_ALL),
        canManageSettings: hasPermission(PERMISSIONS.SETTINGS_MANAGE),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
