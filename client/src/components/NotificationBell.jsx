import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck, Settings } from 'lucide-react';
import api from '../services/api';

function formatTime(date) {
  return new Date(date).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function NotificationBell({ user }) {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState('list'); // 'list' | 'prefs'
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [prefs, setPrefs] = useState(null);
  const [emailConfigured, setEmailConfigured] = useState(false);
  const wrapperRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }

    let cancelled = false;
    async function load() {
      try {
        const res = await api.get('/notifications');
        if (!cancelled) {
          setNotifications(res.data.notifications || []);
          setUnreadCount(res.data.unreadCount || 0);
        }
      } catch {
        // Ignore transient errors
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [user, open]);

  useEffect(() => {
    if (!open || view !== 'prefs' || !user) return;
    let cancelled = false;
    api
      .get('/notifications/preferences')
      .then((res) => {
        if (!cancelled) {
          setPrefs(res.data.preferences);
          setEmailConfigured(Boolean(res.data.emailServiceConfigured));
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [open, view, user]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  if (!user) return null;

  async function handleMarkAllRead() {
    try {
      await api.patch('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch {
      // Ignore error
    }
  }

  async function handleSelect(notification) {
    if (!notification.isRead) {
      try {
        await api.patch(`/notifications/${notification._id}/read`);
        setNotifications((prev) =>
          prev.map((n) =>
            n._id === notification._id ? { ...n, isRead: true } : n
          )
        );
        setUnreadCount((c) => Math.max(0, c - 1));
      } catch {
        // Ignore error
      }
    }
    setOpen(false);
    if (notification.link) {
      navigate(notification.link);
    }
  }

  async function togglePref(key) {
    if (!prefs) return;
    const next = { ...prefs, [key]: !prefs[key], securityAlerts: true };
    setPrefs(next);
    try {
      const res = await api.patch('/notifications/preferences', next);
      setPrefs(res.data.preferences);
    } catch {
      // Ignore error
    }
  }

  return (
    <div ref={wrapperRef} className="relative inline-block text-left">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Notifications"
        title="View recent notifications"
        aria-expanded={open}
        className="relative inline-flex cursor-pointer items-center gap-1 rounded-lg border border-neon-border bg-white px-2.5 py-1 text-xs font-semibold text-neon-navy transition-colors hover:border-neon-orange hover:text-neon-orange-dark"
      >
        <Bell className="h-3.5 w-3.5 text-neon-orange" />
        <span className="hidden sm:inline">Notifications</span>
        {unreadCount > 0 && (
          <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-neon-orange px-1 text-[10px] font-bold text-white">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-neon-border bg-white p-3 text-neon-navy shadow-2xl">
          <div className="flex items-center justify-between border-b border-neon-border pb-2">
            <span className="text-xs font-bold text-neon-navy">
              {view === 'prefs'
                ? 'Notification Preferences'
                : `Notifications (${unreadCount} unread)`}
            </span>
            <div className="flex items-center gap-2">
              {view === 'list' && unreadCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllRead}
                  className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-neon-orange-dark hover:underline"
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                  Mark all
                </button>
              )}
              <button
                type="button"
                aria-label="Notification preferences"
                onClick={() =>
                  setView((v) => (v === 'list' ? 'prefs' : 'list'))
                }
                className="cursor-pointer rounded p-1 text-neon-slate hover:bg-neon-muted hover:text-neon-navy"
              >
                <Settings className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {view === 'prefs' ? (
            <div className="mt-2.5 space-y-2 text-xs">
              {!prefs ? (
                <p className="py-4 text-center text-neon-slate">Loading...</p>
              ) : (
                <>
                  {[
                    ['inAppEnquiries', 'Enquiry & Quote Alerts'],
                    ['inAppOrders', 'Order & Shipment Updates'],
                    ['inAppMessages', 'Buyer-Supplier Messages'],
                    ['emailNotifications', 'Email Notifications (Optional)'],
                  ].map(([key, label]) => (
                    <label
                      key={key}
                      className="flex cursor-pointer items-center justify-between rounded-lg bg-neon-surface px-3 py-2"
                    >
                      <span>{label}</span>
                      <input
                        type="checkbox"
                        checked={Boolean(prefs[key])}
                        onChange={() => togglePref(key)}
                      />
                    </label>
                  ))}
                  <div className="flex items-center justify-between rounded-lg bg-neon-muted px-3 py-2 text-neon-slate">
                    <span>Security Alerts (Always On)</span>
                    <input type="checkbox" checked disabled />
                  </div>
                  {!emailConfigured && (
                    <p className="text-[10px] text-neon-slate">
                      Note: External SMTP email delivery is not configured on the server; in-app notifications remain active.
                    </p>
                  )}
                </>
              )}
            </div>
          ) : (
            <div className="mt-2 max-h-80 space-y-1.5 overflow-y-auto">
              {notifications.length === 0 ? (
                <p className="py-6 text-center text-xs text-neon-slate">
                  No notifications yet.
                </p>
              ) : (
                notifications.map((n) => (
                  <button
                    key={n._id}
                    type="button"
                    onClick={() => handleSelect(n)}
                    className={`block w-full cursor-pointer rounded-xl border p-2.5 text-left transition-colors ${
                      n.isRead
                        ? 'border-transparent bg-neon-surface hover:bg-neon-muted'
                        : 'border-orange-200 bg-orange-50/70 hover:bg-orange-50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-bold text-neon-navy">
                        {n.title}
                      </span>
                      {!n.isRead && (
                        <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-neon-orange" />
                      )}
                    </div>
                    <p className="mt-0.5 line-clamp-2 text-[11px] text-neon-slate">
                      {n.message}
                    </p>
                    <p className="mt-1 text-[10px] text-slate-400">
                      {formatTime(n.createdAt)}
                    </p>
                  </button>
                ))
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default NotificationBell;
