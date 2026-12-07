import { useAuth } from '../context/AuthContext';
import { PERMISSIONS } from '../constants/permissions';

export function usePermissions() {
  const {
    currentUser,
    permissions,
    hasPermission,
    hasAnyPermission,
    hasRole,
    isSuperAdmin,
    isAdminOnly,
    isAdmin,
    isEmployee,
    canManageUsers,
    canCreateProject,
    canEditProject,
    canDeleteProject,
    canAssignProjectAdmins,
    canAssignProjectEmployees,
    canCreateTask,
    canAssignTasks,
    canReviewTasks,
    canUpdateOwnTaskProgress,
    canSubmitTaskForReview,
    canManageMilestones,
    canManageEmployees,
    canViewReports,
    canViewAllActivity,
    canManageSettings,
  } = useAuth();

  return {
    role: currentUser?.role || null,
    permissions,
    hasPermission,
    hasAnyPermission,
    hasRole,
    isSuperAdmin,
    isAdminOnly,
    isAdmin,
    isEmployee,
    canManageUsers,
    canCreateProject,
    canEditProject,
    canDeleteProject,
    canAssignProjectAdmins,
    canAssignProjectEmployees,
    canCreateTask,
    canAssignTasks,
    canReviewTasks,
    canUpdateOwnTaskProgress,
    canSubmitTaskForReview,
    canManageMilestones,
    canManageEmployees,
    canViewReports,
    canViewAllActivity,
    canManageSettings,
    PERMISSIONS,
  };
}

export default usePermissions;
