import { usePermissions } from '../../hooks/usePermissions';

/**
 * Declarative RBAC component guard. Renders children only when the active user
 * satisfies all specified role/permission predicates.
 */
export function PermissionGate({
  roles,
  permission,
  anyPermissions,
  fallback = null,
  children,
}) {
  const { role, hasPermission, hasAnyPermission } = usePermissions();

  if (roles && (!role || !roles.includes(role))) {
    return fallback;
  }

  if (permission && !hasPermission(permission)) {
    return fallback;
  }

  if (anyPermissions && anyPermissions.length > 0 && !hasAnyPermission(...anyPermissions)) {
    return fallback;
  }

  return children;
}

export default PermissionGate;
