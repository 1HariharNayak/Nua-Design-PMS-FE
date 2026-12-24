import { useCallback, useEffect, useState } from 'react';
import { Bell, CheckCheck, Gift, LoaderCircle } from 'lucide-react';
import { Button } from '../components/common/Button';
import { PersonAvatar } from '../components/common/PersonAvatar';
import { notificationService } from '../services/notificationService';
import { extractApiError } from '../services/apiClient';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';

export function Notifications() {
  const { showToast } = useToast();
  const { isDevPreviewSession } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (isDevPreviewSession) {
      setNotifications([]);
      setUnreadCount(0);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError('');
    try {
      const response = await notificationService.list();
      setNotifications(response?.data?.notifications || []);
      setUnreadCount(response?.data?.unreadCount || 0);
    } catch (loadError) {
      setError(extractApiError(loadError, 'Could not load notifications.'));
    } finally {
      setIsLoading(false);
    }
  }, [isDevPreviewSession]);

  useEffect(() => { load(); }, [load]);

  const markRead = async (notification) => {
    if (notification.readAt) return;
    try {
      await notificationService.markRead(notification.id);
      setNotifications((items) => items.map((item) => item.id === notification.id ? { ...item, readAt: new Date().toISOString() } : item));
      setUnreadCount((count) => Math.max(0, count - 1));
    } catch (markError) {
      showToast(extractApiError(markError, 'Could not update this notification.'), 'error');
    }
  };

  const markAllRead = async () => {
    try {
      await notificationService.markAllRead();
      setNotifications((items) => items.map((item) => ({ ...item, readAt: item.readAt || new Date().toISOString() })));
      setUnreadCount(0);
      showToast('All notifications marked as read.');
    } catch (markError) {
      showToast(extractApiError(markError, 'Could not update notifications.'), 'error');
    }
  };

  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-4 rounded-xl border border-hairline bg-card p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <p className="mb-1 text-[11px] font-bold uppercase tracking-wider text-accent">Studio updates</p>
          <h1 className="text-2xl font-bold tracking-tight text-ink">Notifications</h1>
          <p className="mt-1 text-sm text-muted">Birthdays, work anniversaries, and organization updates.</p>
        </div>
        {unreadCount > 0 && <Button variant="secondary" size="sm" icon={CheckCheck} onClick={markAllRead}>Mark all read</Button>}
      </header>

      {error && <div role="alert" className="rounded-lg border border-danger-border bg-danger-soft p-3 text-sm text-danger-text">{error}</div>}

      <section className="overflow-hidden rounded-xl border border-hairline bg-card shadow-xs" aria-label="Notification history" aria-busy={isLoading}>
        {isLoading ? (
          <div className="flex min-h-48 items-center justify-center gap-2 text-sm text-muted"><LoaderCircle className="h-5 w-5 animate-spin text-accent" />Loading notifications...</div>
        ) : notifications.length === 0 ? (
          <div className="flex min-h-56 flex-col items-center justify-center px-6 text-center">
            <span className="mb-3 grid h-11 w-11 place-items-center rounded-full border border-hairline bg-canvas text-accent"><Bell size={19} /></span>
            <h2 className="font-semibold text-ink">You’re all caught up</h2>
            <p className="mt-1 max-w-sm text-sm text-muted">Organization celebrations and updates will appear here.</p>
          </div>
        ) : (
          <ul className="divide-y divide-divider">
            {notifications.map((notification) => (
              <li key={notification.id} className={`flex items-start gap-3 p-4 sm:p-5 ${notification.readAt ? '' : 'bg-accent/5'}`}>
                <PersonAvatar person={{ fullName: notification.metadata?.employeeName, profileImage: notification.metadata?.profileImage }} size="md" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2"><h2 className="text-sm font-semibold text-ink">{notification.title}</h2>{notification.category === 'birthday' ? <Gift size={14} className="text-accent" aria-label="Birthday" /> : null}{!notification.readAt && <span className="rounded-full bg-accent px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">New</span>}</div>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{notification.message}</p>
                  <time className="mt-2 block text-[11px] text-muted" dateTime={notification.createdAt}>{new Date(notification.createdAt).toLocaleString()}</time>
                </div>
                {!notification.readAt && <button type="button" onClick={() => markRead(notification)} className="shrink-0 rounded-md px-2 py-1 text-xs font-semibold text-accent hover:bg-accent-soft">Mark read</button>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default Notifications;
