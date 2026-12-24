import { useEffect, useState } from 'react';
import {
  Building2,
  Check,
  CheckCircle2,
  Minus,
  Monitor,
  Moon,
  Palette,
  RefreshCw,
  Shield,
  Sun,
} from 'lucide-react';
import { Card } from '../components/common/Card';
import { Input } from '../components/common/Input';
import { Button } from '../components/common/Button';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { ROLES } from '../constants/domain';
import { PERMISSION_CATALOG, roleHasPermission } from '../constants/permissions';
import { rbacService } from '../services/rbacService';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useTheme } from '../context/ThemeContext';

export function Settings() {
  const { isSuperAdmin, isDevPreviewSession } = useAuth();
  const { showToast } = useToast();
  const { theme, setTheme } = useTheme();

  const [companyName, setCompanyName] = useState('NUA Designs — Architecture & Construction');
  const [studioCode, setStudioCode] = useState('CSA-NUA-IND-2026');
  const [headquarters, setHeadquarters] = useState('Bhubaneswar & Cuttack, Odisha');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [serverMatrix, setServerMatrix] = useState(null);

  useEffect(() => {
    if (!isSuperAdmin || isDevPreviewSession) return;
    rbacService
      .getPermissionMatrix()
      .then((res) => {
        if (res?.data?.matrix) {
          setServerMatrix(res.data.matrix);
        }
      })
      .catch(() => {
        // Fallback cleanly to mirrored matrix constant
      });
  }, [isSuperAdmin, isDevPreviewSession]);

  const roleAllows = (role, permissionKey) => {
    if (serverMatrix && Array.isArray(serverMatrix[role])) {
      return serverMatrix[role].includes(permissionKey);
    }
    return roleHasPermission(role, permissionKey);
  };

  const handleSave = (e) => {
    e.preventDefault();
    showToast('Settings layout preview saved (Phase 4 & 12 backend persistence pending)', 'info');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 sm:p-6 bg-card rounded-xl border border-hairline shadow-xs">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="w-2 h-2 rounded-full bg-accent" />
            <span className="text-[11px] font-bold text-accent uppercase tracking-wider">
              Administration &amp; Governance
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-ink tracking-tight">
            Organization Settings
          </h1>
          <p className="text-xs sm:text-sm text-muted mt-1">
            Studio governance profile, notification rules, and role permission matrix.
          </p>
        </div>

        <Button variant="primary" size="md" icon={CheckCircle2} onClick={handleSave}>
          Save Preferences
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card
            title="Studio &amp; Practice Profile"
            subtitle="Organization identity for operational reporting & project charters"
            icon={Building2}
          >
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Practice Name"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                />
                <Input
                  label="Registration / Studio Code"
                  value={studioCode}
                  onChange={(e) => setStudioCode(e.target.value)}
                  className="font-mono"
                />
              </div>
              <Input
                label="Primary Operational Hubs"
                value={headquarters}
                onChange={(e) => setHeadquarters(e.target.value)}
              />
            </form>
          </Card>

          <Card
            title="Interface Appearance"
            subtitle="Choose light, dark, or system-synchronized color theme (Shortcut: Shift+D)"
            icon={Palette}
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { id: 'light', label: 'Light Mode', desc: 'Crisp navy & white surfaces', icon: Sun },
                { id: 'dark', label: 'Teal & Green Dark Mode', desc: 'Deep forest surfaces with teal accents', icon: Moon },
                { id: 'system', label: 'System Default', desc: 'Follow OS preference', icon: Monitor },
              ].map((opt) => {
                const Icon = opt.icon;
                const active = theme === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setTheme(opt.id)}
                    className={`flex items-start gap-3 p-3 rounded-lg border text-left transition-all cursor-pointer ${
                      active
                        ? 'bg-accent-soft border-accent text-ink shadow-2xs'
                        : 'bg-canvas border-hairline text-muted hover:text-ink hover:border-hairline-strong'
                    }`}
                  >
                    <div
                      className={`p-2 rounded-md border shrink-0 ${
                        active
                          ? 'bg-accent text-white border-accent'
                          : 'bg-card text-muted border-hairline'
                      }`}
                    >
                      <Icon className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-ink">{opt.label}</div>
                      <div className="text-[11px] text-muted mt-0.5">{opt.desc}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </Card>

          <Card
            title="Confirmation Dialog Preview"
            subtitle="Verify destructive action safeguards using the reusable ConfirmDialog primitive"
            icon={RefreshCw}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs text-muted">
                Test the architectural confirmation dialog with safe focus on Cancel and Escape dismissal.
              </p>
              <Button
                variant="outline"
                size="sm"
                disabled={!isSuperAdmin}
                onClick={() => setConfirmOpen(true)}
              >
                {isSuperAdmin ? 'Test Confirm Dialog' : 'Super Admin Only'}
              </Button>
            </div>
          </Card>
        </div>

        <Card
          title="Role Permissions Summary"
          subtitle={
            serverMatrix
              ? 'Synchronized live from /api/v1/rbac/matrix'
              : 'Enforced on backend APIs & protected frontend routes'
          }
          icon={Shield}
        >
          <div className="space-y-3 text-xs">
            <div className="p-3 rounded-lg bg-canvas border border-hairline">
              <span className="font-bold text-ink block">Super Admin</span>
              <p className="text-[11px] text-muted mt-0.5">
                Full access to all projects, Admin/Employee account provisioning, deletions, audit logs, and system settings.
              </p>
            </div>
            <div className="p-3 rounded-lg bg-canvas border border-hairline">
              <span className="font-bold text-accent block">Admin</span>
              <p className="text-[11px] text-muted mt-0.5">
                Manages assigned projects, adds employees, creates/assigns tasks, approves/rejects submissions, and views analytics.
              </p>
            </div>
            <div className="p-3 rounded-lg bg-canvas border border-hairline">
              <span className="font-bold text-success-text block">Employee</span>
              <p className="text-[11px] text-muted mt-0.5">
                Executes assigned tasks, updates progress/status, submits for review, uploads drawings, and views personal task history.
              </p>
            </div>
          </div>
        </Card>
      </div>

      <Card
        title="Backend-Enforced RBAC Capability Matrix"
        subtitle="Strict separation across Super Admin, Admin, and Employee capabilities"
        icon={Shield}
        noPadding
      >
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-canvas border-b border-hairline text-ink uppercase tracking-wider font-semibold text-[11px]">
              <tr>
                <th className="py-3 px-5">Category</th>
                <th className="py-3 px-5">Capability</th>
                <th className="py-3 px-4 text-center">Super Admin</th>
                <th className="py-3 px-4 text-center">Admin</th>
                <th className="py-3 px-4 text-center">Employee</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-divider">
              {PERMISSION_CATALOG.map((perm) => (
                <tr key={perm.key} className="hover:bg-row-hover transition-colors">
                  <td className="py-2.5 px-5 font-medium text-muted whitespace-nowrap">
                    {perm.category}
                  </td>
                  <td className="py-2.5 px-5 text-ink font-medium">{perm.label}</td>
                  {[ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.EMPLOYEE].map((roleKey) => {
                    const allowed = roleAllows(roleKey, perm.key);
                    return (
                      <td key={roleKey} className="py-2.5 px-4 text-center">
                        {allowed ? (
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-success-soft text-success-text border border-success-border">
                            <Check className="w-3.5 h-3.5" aria-label="Allowed" />
                          </span>
                        ) : (
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-canvas text-muted border border-hairline">
                            <Minus className="w-3.5 h-3.5" aria-label="Restricted" />
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <ConfirmDialog
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => showToast('Confirmation dialog action acknowledged')}
        title="Verify Governance Action"
        message="This confirms the reusable architectural ConfirmDialog with accessible native <dialog> focus behavior."
        confirmText="Confirm Action"
        cancelText="Cancel"
        type="warning"
      />
    </div>
  );
}

export default Settings;
