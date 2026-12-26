import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ROLES } from '../constants/domain';
import { PERMISSIONS } from '../constants/permissions';
import { APP_CONFIG } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import { AppLayout } from '../components/layout/AppLayout';
import { UnauthorizedPage } from '../pages/UnauthorizedPage';
import { LoginPage } from '../pages/auth/LoginPage';
import {
  PostLoginTransition,
  usePostLoginTransition,
} from '../components/auth/PostLoginTransition';
import { ForgotPasswordPage } from '../pages/auth/ForgotPasswordPage';
import { ResetPasswordPage } from '../pages/auth/ResetPasswordPage';
import { Dashboard } from '../pages/Dashboard';
import { Projects } from '../pages/Projects';
import { ProjectDetails } from '../pages/ProjectDetails';
import { Tasks } from '../pages/Tasks';
import { TaskDetails } from '../pages/TaskDetails';
import { TaskBoard } from '../pages/TaskBoard';
import { Calendar } from '../pages/Calendar';
import { Milestones } from '../pages/Milestones';
import { Team } from '../pages/Team';
import { Reports } from '../pages/Reports';
import { ActivityLogs } from '../pages/ActivityLogs';
import { Notifications } from '../pages/Notifications';
import { Settings } from '../pages/Settings';
import { Vendors } from '../pages/Vendors';
import { VendorDetails } from '../pages/VendorDetails';

const PAGE_TITLES = {
  '/login': 'Sign In',
  '/forgot-password': 'Forgot Password',
  '/reset-password': 'Reset Password',
  '/': 'Dashboard',
  '/projects': 'All Projects',
  '/tasks': 'My Tasks',
  '/board': 'Task Board',
  '/calendar': 'Calendar',
  '/milestones': 'Milestones',
  '/team': 'Team Members',
  '/reports': 'Task Reports',
  '/activity': 'Activity Logs',
  '/notifications': 'Notifications',
  '/settings': 'Settings',
  '/vendors': 'Vendor Directory',
};

function RouteTitleUpdater() {
  const { isAdmin } = useAuth();
  const { pathname } = useLocation();

  useEffect(() => {
    const baseSegment = pathname.startsWith('/projects/')
      ? 'Project Workspace'
      : pathname.startsWith('/tasks/')
      ? 'Task Workspace'
      : pathname.startsWith('/vendors/')
      ? 'Vendor Details'
      : pathname.startsWith('/reset-password')
      ? 'Reset Password'
      : pathname === '/tasks' && isAdmin
      ? 'All Tasks'
      : PAGE_TITLES[pathname] || 'Workspace';
    document.title = `${baseSegment} | ${APP_CONFIG.name}`;
  }, [pathname]);

  return null;
}

function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  return children;
}

function PublicOnlyRoute({ children }) {
  const { isAuthenticated } = useAuth();
  const postLoginTransition = usePostLoginTransition();

  if (isAuthenticated) {
    if (postLoginTransition) {
      return postLoginTransition.ready ? (
        <PostLoginTransition transition={postLoginTransition} />
      ) : children;
    }
    return <Navigate to="/" replace />;
  }
  return children;
}

function RoleGuard({ children, allowedRoles, requiredPermission, resourceName }) {
  const { currentUser, hasPermission } = useAuth();
  const roleAllowed = !allowedRoles || (currentUser && allowedRoles.includes(currentUser.role));
  const permissionAllowed = !requiredPermission || hasPermission(requiredPermission);

  if (!currentUser || !roleAllowed || !permissionAllowed) {
    return (
      <UnauthorizedPage
        requiredRoles={allowedRoles}
        requiredPermission={requiredPermission}
        resourceName={resourceName}
      />
    );
  }
  return children;
}

export function AppRoutes() {
  return (
    <BrowserRouter>
      <RouteTitleUpdater />
      <Routes>
        {/* Public Auth Routes */}
        <Route
          path="/login"
          element={
            <PublicOnlyRoute>
              <LoginPage />
            </PublicOnlyRoute>
          }
        />
        <Route
          path="/forgot-password"
          element={
            <PublicOnlyRoute>
              <ForgotPasswordPage />
            </PublicOnlyRoute>
          }
        />
        <Route
          path="/reset-password"
          element={
            <PublicOnlyRoute>
              <ResetPasswordPage />
            </PublicOnlyRoute>
          }
        />
        <Route
          path="/reset-password/:token"
          element={
            <PublicOnlyRoute>
              <ResetPasswordPage />
            </PublicOnlyRoute>
          }
        />

        {/* Protected Application Shell */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="dashboard" element={<Navigate to="/" replace />} />
          <Route path="projects" element={<Projects />} />
          <Route path="projects/:id" element={<ProjectDetails />} />
          <Route path="tasks" element={<Tasks />} />
          <Route path="tasks/:id" element={<TaskDetails />} />
          <Route path="board" element={<TaskBoard />} />
          <Route path="calendar" element={<Calendar />} />
          <Route path="milestones" element={<Milestones />} />
          <Route path="team" element={<Team />} />
          <Route
            path="vendors"
            element={
              <RoleGuard
                allowedRoles={[ROLES.SUPER_ADMIN, ROLES.ADMIN]}
                requiredPermission={PERMISSIONS.VENDORS_READ}
                resourceName="Vendor Directory"
              >
                <Vendors />
              </RoleGuard>
            }
          />
          <Route
            path="vendors/:id"
            element={
              <RoleGuard
                allowedRoles={[ROLES.SUPER_ADMIN, ROLES.ADMIN]}
                requiredPermission={PERMISSIONS.VENDORS_READ}
                resourceName="Vendor Directory"
              >
                <VendorDetails />
              </RoleGuard>
            }
          />
          <Route
            path="reports"
            element={
              <RoleGuard
                allowedRoles={[ROLES.SUPER_ADMIN, ROLES.ADMIN]}
                requiredPermission={PERMISSIONS.REPORTS_VIEW_ASSIGNED}
                resourceName="Operational Task Reports & Analytics"
              >
                <Reports />
              </RoleGuard>
            }
          />
          <Route path="activity" element={<ActivityLogs />} />
          <Route path="notifications" element={<Notifications />} />
          <Route
            path="settings"
            element={
              <RoleGuard
                allowedRoles={[ROLES.SUPER_ADMIN]}
                requiredPermission={PERMISSIONS.SETTINGS_MANAGE}
                resourceName="Organization & System Governance Settings"
              >
                <Settings />
              </RoleGuard>
            }
          />
          <Route path="unauthorized" element={<UnauthorizedPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;
