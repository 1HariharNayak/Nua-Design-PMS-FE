import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Menu,
  Search,
  Bell,
  ChevronDown,
  User,
  Settings,
  LogOut,
  CheckCircle2,
  Sun,
  Moon,
  KeyRound,
} from 'lucide-react';
import { Breadcrumbs } from './Breadcrumbs';
import { Dropdown } from '../common/Dropdown';
import { RoleBadge } from '../common/Badge';
import { ChangePasswordModal } from '../auth/ChangePasswordModal';
import { ROLES } from '../../constants/domain';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { notificationService } from '../../services/notificationService';
import { PersonAvatar } from '../common/PersonAvatar';

export function Topbar({ onToggleMobileSidebar, onOpenSearch }) {
  const { currentUser, isDevPreviewSession, switchPreviewRole, logout, isSuperAdmin } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const navigate = useNavigate();

  const loadNotifications = useCallback(async () => {
    if (isDevPreviewSession) return;
    try {
      const response = await notificationService.list();
      setNotifications(response?.data?.notifications || []);
      setUnreadCount(response?.data?.unreadCount || 0);
    } catch {
      // Notifications are non-blocking chrome and must not interrupt page work.
    }
  }, [isDevPreviewSession]);

  useEffect(() => {
    loadNotifications();
    const timer = window.setInterval(loadNotifications, 60000);
    return () => window.clearInterval(timer);
  }, [loadNotifications]);

  const markReadAndNavigate = async (notification) => {
    if (!notification.readAt) {
      try {
        await notificationService.markRead(notification.id);
        setNotifications((items) => items.map((item) => item.id === notification.id ? { ...item, readAt: new Date().toISOString() } : item));
        setUnreadCount((count) => Math.max(0, count - 1));
      } catch {
        // Keep the notification visible if marking it read fails.
      }
    }
    navigate(notification.link || '/notifications');
  };

  const markAllRead = async () => {
    try {
      await notificationService.markAllRead();
      setNotifications((items) => items.map((item) => ({ ...item, readAt: item.readAt || new Date().toISOString() })));
      setUnreadCount(0);
    } catch {
      // The notifications page can retry the update if the request fails.
    }
  };
  const initials = (currentUser?.name || 'NU')
    .split(/\s+/)
    .map((part) => part.charAt(0))
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="h-14 bg-header border-b border-hairline px-3.5 sm:px-5 flex items-center justify-between z-20 shrink-0 select-none">
      {/* Left: Mobile drawer trigger & Breadcrumbs */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onToggleMobileSidebar}
          className="md:hidden p-2 rounded-lg text-muted hover:bg-subtle hover:text-ink transition-colors cursor-pointer"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" aria-hidden="true" />
        </button>

        <div className="hidden sm:block min-w-0">
          <Breadcrumbs />
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2 sm:gap-2.5">
        {/* Global Search Trigger */}
        <button
          type="button"
          onClick={onOpenSearch}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-canvas border border-hairline text-xs text-muted hover:text-ink hover:border-hairline-strong transition-all cursor-pointer"
          title="Quick navigation search (Ctrl+K)"
        >
          <Search className="w-3.5 h-3.5 text-muted" aria-hidden="true" />
          <span className="hidden md:inline font-medium">Search...</span>
          <kbd className="hidden lg:inline-block px-1.5 py-0.5 text-[10px] font-mono bg-card text-muted border border-hairline rounded">
            ⌘K
          </kbd>
        </button>

        {/* Light / Dark Theme Toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          title={isDark ? 'Switch to light mode (Shift+D)' : 'Switch to dark mode (Shift+D)'}
          className="p-2 rounded-lg text-muted hover:text-ink hover:bg-subtle border border-transparent hover:border-hairline transition-colors cursor-pointer"
        >
          {isDark ? (
            <Sun className="w-4 h-4 text-warning" aria-hidden="true" />
          ) : (
            <Moon className="w-4 h-4" aria-hidden="true" />
          )}
        </button>

        {/* Development Preview Role Switcher (only shown in isolated dev preview mode) */}
        {isDevPreviewSession && (
          <div
            className="hidden sm:flex items-center bg-canvas border border-hairline rounded-lg p-0.5 text-xs font-medium"
            aria-label="Development preview role switcher"
          >
            {[
              { key: ROLES.SUPER_ADMIN, label: 'Super Admin' },
              { key: ROLES.ADMIN, label: 'Admin' },
              { key: ROLES.EMPLOYEE, label: 'Employee' },
            ].map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => switchPreviewRole(item.key)}
                className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-all cursor-pointer ${
                  currentUser?.role === item.key
                    ? 'bg-accent text-white shadow-xs font-bold'
                    : 'text-muted hover:text-ink'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}

        {/* Notifications Bell Dropdown */}
        <Dropdown
          widthClass="w-80 sm:w-96"
          trigger={({ open, toggle }) => (
            <button
              type="button"
              onClick={toggle}
              aria-expanded={open}
              aria-haspopup="menu"
              aria-label="Notifications"
              className="relative p-2 rounded-lg text-muted hover:text-ink hover:bg-subtle border border-transparent hover:border-hairline transition-colors cursor-pointer"
            >
              <Bell className="w-4 h-4" aria-hidden="true" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-danger ring-2 ring-card" />
              )}
            </button>
          )}
        >
          {({ close }) => (
            <div>
              <div className="flex items-center justify-between p-3.5 border-b border-hairline bg-canvas/80">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-ink">
                    Notifications
                  </span>
                  {unreadCount > 0 && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-accent text-white font-mono">
                      {unreadCount}
                    </span>
                  )}
                </div>
                {unreadCount > 0 && <button type="button" onClick={markAllRead} className="text-[10px] font-semibold text-accent hover:underline">Mark all read</button>}
              </div>

              <div className="max-h-72 overflow-y-auto divide-y divide-divider">
                {notifications.length === 0 ? (
                  <div className="p-6 text-center space-y-2">
                    <div className="w-9 h-9 rounded-full bg-canvas border border-hairline flex items-center justify-center mx-auto text-success">
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <p className="text-xs font-semibold text-ink">All caught up</p>
                    <p className="text-[11px] text-muted">New organization updates will appear here.</p>
                  </div>
                ) : (
                  notifications.slice(0, 5).map((n) => (
                    <button key={n.id} type="button" onClick={() => markReadAndNavigate(n)} className={`flex w-full items-start gap-2.5 p-3 text-left transition-colors hover:bg-canvas/70 ${n.readAt ? '' : 'bg-accent/5'}`}>
                      <PersonAvatar person={{ fullName: n.metadata?.employeeName, profileImage: n.metadata?.profileImage }} size="sm" />
                      <span className="min-w-0 flex-1"><span className="block truncate text-xs font-semibold text-ink">{n.title}</span><span className="mt-1 block line-clamp-2 text-xs text-muted">{n.message}</span></span>
                      {!n.readAt && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-accent" aria-label="Unread" />}
                    </button>
                  ))
                )}
              </div>

              <div className="p-2.5 bg-canvas/70 border-t border-hairline text-center">
                <button
                  type="button"
                  onClick={() => {
                    close();
                    navigate('/notifications');
                  }}
                  className="text-xs font-semibold text-accent hover:underline cursor-pointer"
                >
                  Open Notifications Center →
                </button>
              </div>
            </div>
          )}
        </Dropdown>

        <div className="h-5 w-px bg-hairline hidden sm:block mx-0.5" aria-hidden="true" />

        {/* User Profile Dropdown */}
          <Dropdown
          widthClass="w-60"
          trigger={({ open, toggle }) => (
            <button
              type="button"
              onClick={toggle}
              aria-expanded={open}
              aria-haspopup="menu"
              className="flex items-center gap-2 p-1 pl-1.5 rounded-lg hover:bg-subtle transition-colors cursor-pointer"
            >
              <div className="w-8 h-8 rounded-full bg-sidebar text-white flex items-center justify-center text-xs font-bold ring-1 ring-hairline">
                {initials}
              </div>
              <div className="hidden xl:block text-left text-xs">
                <div className="font-semibold text-ink leading-tight">
                  {currentUser?.name || 'Studio Member'}
                </div>
                <div className="text-[10px] text-muted">
                  {currentUser?.designation || currentUser?.role}
                </div>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-muted" aria-hidden="true" />
            </button>
          )}
        >
          {({ close }) => (
            <div className="p-1.5">
              <div className="p-2.5 border-b border-divider bg-canvas rounded-lg mb-1">
                <div className="text-xs font-semibold text-ink">{currentUser?.name}</div>
                <div className="text-[11px] text-muted truncate">{currentUser?.email}</div>
                <div className="mt-1.5 flex items-center gap-1.5">
                  <RoleBadge role={currentUser?.role} />
                  {isDevPreviewSession && (
                    <span className="text-[10px] font-mono text-muted">Dev Preview</span>
                  )}
                </div>
              </div>

              <div className="py-1 space-y-0.5">
                <button
                  type="button"
                  onClick={() => {
                    close();
                    navigate('/team');
                  }}
                  className="w-full flex items-center gap-2.5 px-2.5 py-2 text-xs text-ink hover:bg-canvas rounded-md transition-colors cursor-pointer"
                >
                  <User className="w-3.5 h-3.5 text-muted" aria-hidden="true" />
                  <span>Team Directory</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    close();
                    setPasswordModalOpen(true);
                  }}
                  className="w-full flex items-center gap-2.5 px-2.5 py-2 text-xs text-ink hover:bg-canvas rounded-md transition-colors cursor-pointer"
                >
                  <KeyRound className="w-3.5 h-3.5 text-muted" aria-hidden="true" />
                  <span>Change Password</span>
                </button>

                {isSuperAdmin && (
                  <button
                    type="button"
                    onClick={() => {
                      close();
                      navigate('/settings');
                    }}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 text-xs text-ink hover:bg-canvas rounded-md transition-colors cursor-pointer"
                  >
                    <Settings className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
                    <span>Organization Settings</span>
                  </button>
                )}
              </div>

              <div className="pt-1 border-t border-divider">
                <button
                  type="button"
                  onClick={async () => {
                    close();
                    await logout();
                    navigate('/login');
                  }}
                  className="w-full flex items-center gap-2.5 px-2.5 py-2 text-xs text-danger-text hover:bg-danger-soft rounded-md transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          )}
        </Dropdown>
      </div>

      <ChangePasswordModal
        isOpen={passwordModalOpen}
        onClose={() => setPasswordModalOpen(false)}
      />
    </header>
  );
}

export default Topbar;
