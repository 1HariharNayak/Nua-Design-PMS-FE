import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ShieldAlert } from 'lucide-react';
import { Button } from '../components/common/Button';
import { RoleBadge } from '../components/common/Badge';
import { ROLE_META } from '../constants/domain';
import { useAuth } from '../context/AuthContext';

export function UnauthorizedPage({
  requiredRoles = [],
  requiredPermission,
  resourceName = 'this workspace section',
}) {
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const requiredLabels = requiredRoles.map((r) => ROLE_META[r]?.label || r).join(' or ');

  return (
    <div className="max-w-xl mx-auto my-8 bg-card rounded-xl border border-hairline shadow-xs p-6 sm:p-8 text-center">
      <div className="w-12 h-12 rounded-xl bg-danger-soft text-danger-text border border-danger-border flex items-center justify-center mx-auto mb-4">
        <ShieldAlert className="w-6 h-6" aria-hidden="true" />
      </div>

      <span className="text-[11px] font-bold uppercase tracking-wider text-danger-text">
        403 • Access Restricted
      </span>

      <h1 className="text-xl sm:text-2xl font-bold text-ink tracking-tight mt-1">
        Insufficient Clearance
      </h1>

      <p className="text-xs sm:text-sm text-muted mt-2 leading-relaxed">
        Your account does not have permission to access {resourceName}. Access control is enforced across both workspace routes and backend APIs.
      </p>

      <div className="mt-5 p-4 rounded-xl bg-canvas border border-hairline text-left space-y-2 text-xs">
        <div className="flex items-center justify-between gap-3">
          <span className="text-muted font-medium">Current Role</span>
          <RoleBadge role={currentUser?.role} />
        </div>
        {requiredLabels && (
          <div className="flex items-center justify-between gap-3 pt-2 border-t border-divider">
            <span className="text-muted font-medium">Required Role</span>
            <span className="font-semibold text-ink">{requiredLabels}</span>
          </div>
        )}
        {requiredPermission && (
          <div className="flex items-center justify-between gap-3 pt-2 border-t border-divider">
            <span className="text-muted font-medium">Required Capability</span>
            <code className="font-mono text-[11px] px-2 py-0.5 rounded bg-card border border-hairline text-ink">
              {requiredPermission}
            </code>
          </div>
        )}
      </div>

      <div className="mt-6 flex items-center justify-center gap-3">
        <Button variant="primary" size="md" icon={ArrowLeft} onClick={() => navigate('/')}>
          Return to Dashboard
        </Button>
      </div>
    </div>
  );
}

export default UnauthorizedPage;
