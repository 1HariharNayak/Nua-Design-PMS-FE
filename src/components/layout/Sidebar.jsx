import { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  LogOut,
  ShieldCheck,
} from 'lucide-react';
import { NAV_GROUPS } from '../../constants/navigation';
import { ROLES } from '../../constants/domain';
import { useAuth } from '../../context/AuthContext';
import { RoleBadge } from '../common/Badge';

export function Sidebar({
  collapsed = false,
  onToggleCollapse,
  onOpenHelp,
  onNavigate,
  unreadNotifications = 0,
  isMobile = false,
}) {
  const { currentUser, hasPermission, isDevPreviewSession, switchPreviewRole, logout } = useAuth();
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const userRole = currentUser?.role;
  const initials = (currentUser?.name || 'NU')
    .split(/\s+/)
    .map((part) => part.charAt(0))
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <aside
      aria-label="Primary sidebar"
      className={`relative flex flex-col h-full min-h-0 overflow-hidden bg-sidebar text-sidebar-text transition-all duration-200 select-none z-30 shrink-0 border-r border-sidebar-border ${
        collapsed && !isMobile ? 'w-16' : 'w-60'
      }`}
    >
      {/* Brand Header */}
      <div
        className={`h-14 flex items-center border-b border-sidebar-border shrink-0 ${
          collapsed && !isMobile
            ? 'flex-col justify-center gap-0.5 px-1'
            : 'justify-between gap-[3px] px-3.5'
        }`}
      >
        <div
          className={`${
            collapsed && !isMobile ? 'flex-none' : 'flex min-w-0 flex-1 items-center'
          }`}
        >
          <div
            className={`rounded-md bg-white ${
              collapsed && !isMobile
                ? 'w-12 px-1 py-[1px]'
                : 'w-full max-w-[190px] py-0.5'
            }`}
          >
            <img
              src="/assets/nua-design-studio-logo.png"
              alt="NUA Design Studio — Neo Urban Architects"
              className="block h-auto w-full object-contain"
              width="640"
              height="170"
            />
          </div>
        </div>

        {!isMobile && (
          <button
            type="button"
            onClick={onToggleCollapse}
            className="hidden md:flex items-center justify-center w-6 h-6 rounded-md text-sidebar-icon hover:text-white hover:bg-sidebar-hover transition-colors cursor-pointer"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? (
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            ) : (
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        )}
      </div>

      {/* Navigation Groups */}
      <nav
        aria-label="Main navigation"
        className="flex-1 min-h-0 overflow-y-auto overscroll-y-contain p-2.5 space-y-3.5 custom-scrollbar"
      >
        {NAV_GROUPS.map((group) => {
          const visibleItems = group.items.filter(
            (item) =>
              (!userRole || item.roles.includes(userRole)) &&
              (!item.permission || hasPermission(item.permission))
          );
          if (visibleItems.length === 0) return null;

          return (
            <div key={group.group} className="space-y-0.5">
              {(!collapsed || isMobile) && (
                <div className="px-2.5 pb-1 pt-1.5 text-[10px] font-bold uppercase tracking-wider text-sidebar-label">
                  {group.group}
                </div>
              )}

              {visibleItems.map((item) => {
                const Icon = item.icon;
                const isActive = item.exact
                  ? location.pathname === item.to
                  : location.pathname.startsWith(item.to) &&
                    (item.to !== '/' || location.pathname === '/');
                const badgeCount = item.hasBadge && unreadNotifications > 0 ? unreadNotifications : null;

                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => {
                      if (onNavigate) onNavigate();
                    }}
                    className={`group relative flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs sm:text-[13px] font-medium transition-colors ${
                      isActive
                        ? 'bg-accent text-white font-semibold shadow-xs'
                        : 'text-sidebar-text hover:text-white hover:bg-sidebar-hover'
                    } ${collapsed && !isMobile ? 'justify-center p-2.5' : ''}`}
                    title={collapsed && !isMobile ? item.labelByRole?.[userRole] || item.label : undefined}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 transition-colors ${
                        isActive ? 'text-white' : 'text-sidebar-icon group-hover:text-white'
                      }`}
                      aria-hidden="true"
                    />
                    {(!collapsed || isMobile) && (
                      <span className="flex-1 truncate">{item.labelByRole?.[userRole] || item.label}</span>
                    )}
                    {badgeCount !== null && (
                      <span
                        className={`inline-flex items-center justify-center font-bold rounded-full ${
                          collapsed && !isMobile
                            ? 'absolute top-1.5 right-1.5 w-2 h-2 bg-accent'
                            : 'px-1.5 py-0.5 text-[10px] bg-white/15 text-white font-mono'
                        }`}
                      >
                        {(!collapsed || isMobile) && badgeCount}
                      </span>
                    )}
                  </NavLink>
                );
              })}
            </div>
          );
        })}
      </nav>

      {/* Sidebar Footer */}
      <div className="p-2.5 border-t border-sidebar-border bg-sidebar shrink-0 space-y-2">
        <div className={`flex items-center ${collapsed && !isMobile ? 'justify-center' : 'justify-between'}`}>
          <button
            type="button"
            onClick={onOpenHelp}
            className="inline-flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs text-sidebar-icon hover:text-white hover:bg-sidebar-hover transition-colors cursor-pointer"
            aria-label="Open platform guide and shortcuts"
          >
            <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
            {(!collapsed || isMobile) && <span>Guide &amp; Shortcuts</span>}
          </button>

          {(!collapsed || isMobile) && isDevPreviewSession && (
            <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-white/10 text-accent border border-white/10">
              Preview
            </span>
          )}
        </div>

        {/* User Profile Card */}
        <div className="relative pt-1 border-t border-sidebar-border">
          <button
            type="button"
            onClick={() => setRoleMenuOpen((prev) => !prev)}
            aria-expanded={roleMenuOpen}
            className={`w-full flex items-center gap-2.5 p-2 rounded-lg bg-sidebar-secondary border border-sidebar-border hover:border-white/20 transition-colors cursor-pointer text-left ${
              collapsed && !isMobile ? 'justify-center' : ''
            }`}
          >
            <div className="w-7 h-7 rounded-full bg-accent text-white flex items-center justify-center text-[11px] font-bold shrink-0">
              {initials}
            </div>
            {(!collapsed || isMobile) && (
              <div className="flex-1 min-w-0">
                <div className="text-xs font-semibold text-white truncate flex items-center justify-between gap-1">
                  <span className="truncate">{currentUser?.name || 'Studio Member'}</span>
                  <ChevronDown className="w-3 h-3 text-sidebar-icon shrink-0" aria-hidden="true" />
                </div>
                <div className="flex items-center gap-1 mt-0.5">
                  <RoleBadge role={currentUser?.role} />
                </div>
              </div>
            )}
          </button>

          {roleMenuOpen && (
            <div className="absolute bottom-14 left-0 right-0 min-w-[208px] bg-sidebar-secondary border border-sidebar-border rounded-xl shadow-2xl p-2 z-50">
              {isDevPreviewSession && (
                <>
                  <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-sidebar-icon border-b border-sidebar-border flex items-center justify-between">
                    <span>Preview Role</span>
                    <ShieldCheck className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
                  </div>
                  <div className="mt-1.5 space-y-1 text-xs">
                    {[
                      { key: ROLES.SUPER_ADMIN, label: 'Super Admin', tag: 'Full Access' },
                      { key: ROLES.ADMIN, label: 'Admin', tag: 'Project PM' },
                      { key: ROLES.EMPLOYEE, label: 'Employee', tag: 'Specialist' },
                    ].map((item) => (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => {
                          switchPreviewRole(item.key);
                          setRoleMenuOpen(false);
                        }}
                        className={`w-full text-left px-2.5 py-1.5 rounded-md flex items-center justify-between transition-colors cursor-pointer ${
                          currentUser?.role === item.key
                            ? 'bg-accent text-white font-semibold'
                            : 'text-sidebar-text hover:bg-sidebar-hover'
                        }`}
                      >
                        <span>{item.label}</span>
                        <span className="text-[10px] opacity-75">{item.tag}</span>
                      </button>
                    ))}
                  </div>
                </>
              )}

              <div className={isDevPreviewSession ? 'mt-2 pt-1.5 border-t border-white/10' : ''}>
                <button
                  type="button"
                  onClick={async () => {
                    setRoleMenuOpen(false);
                    await logout();
                    navigate('/login');
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs text-danger-text hover:bg-danger/15 transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
