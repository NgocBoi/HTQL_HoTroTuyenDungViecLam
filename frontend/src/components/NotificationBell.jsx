import { Bell, CheckCheck } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { notificationApi } from '../api';
import { useAuth } from '../context/useAuth';
import { formatDateTime } from '../utils/format';

export default function NotificationBell() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!isAuthenticated) {
      return undefined;
    }
    let cancelled = false;
    const poll = () => {
      notificationApi
        .unreadCount()
        .then((res) => {
          if (!cancelled) setUnreadCount(res?.count ?? 0);
        })
        .catch(() => {
          // silent polling failure
        });
    };
    poll();
    const timer = setInterval(poll, 60_000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [isAuthenticated]);

  useEffect(() => {
    const onOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const onEscape = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onEscape);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onEscape);
    };
  }, []);

  const toggleOpen = async () => {
    const next = !open;
    setOpen(next);
    if (next) {
      setLoading(true);
      try {
        const res = await notificationApi.list({ page: 0, size: 6 });
        setItems(res?.content || []);
      } catch {
        setItems([]);
      } finally {
        setLoading(false);
      }
    }
  };

  const handleItemClick = async (notif) => {
    if (!notif.read) {
      try {
        await notificationApi.markRead(notif.id);
        setUnreadCount((c) => Math.max(0, c - 1));
        setItems((prev) => prev.map((n) => (n.id === notif.id ? { ...n, read: true } : n)));
      } catch {
        // ignore
      }
    }
    setOpen(false);
    if (notif.link) {
      navigate(notif.link);
    }
  };

  const handleReadAll = async () => {
    try {
      await notificationApi.markAllRead();
      setUnreadCount(0);
      setItems((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch {
      // ignore
    }
  };

  if (!isAuthenticated) return null;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={toggleOpen}
        aria-label={`Thông báo (${unreadCount} chưa đọc)`}
        aria-expanded={open}
        className="relative inline-flex h-10 w-10 items-center justify-center rounded-[8px] text-[#434A46] hover:bg-[#F0F0EC] hover:text-[#141715] cursor-pointer"
      >
        <Bell className="h-5 w-5" aria-hidden="true" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#D95B26] px-1 text-[11px] font-bold text-white tabular-nums">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="animate-fade-in absolute right-0 z-40 mt-2 w-80 sm:w-96 overflow-hidden rounded-[12px] border border-[var(--color-border)] bg-white shadow-lg">
          <div className="flex items-center justify-between border-b border-[var(--color-border)] px-4 py-3">
            <span className="text-sm font-semibold text-[#141715]">Thông báo</span>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleReadAll}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#0E6648] hover:underline cursor-pointer"
              >
                <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Đọc tất cả
              </button>
            )}
          </div>

          <div className="max-h-80 space-y-0.5 overflow-y-auto p-1.5">
            {loading ? (
              <div className="p-6 text-center text-sm text-[#59615D]">Đang tải thông báo...</div>
            ) : items.length === 0 ? (
              <div className="p-6 text-center text-sm text-[#59615D]">Chưa có thông báo nào</div>
            ) : (
              items.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => handleItemClick(n)}
                  className={`block w-full rounded-[6px] px-3 py-2.5 text-left transition-colors hover:bg-[#F0F0EC] cursor-pointer ${
                    n.read ? 'bg-white' : 'bg-[#E9F4EF]/60'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p
                      className={`text-sm ${
                        n.read ? 'font-medium text-[#141715]' : 'font-semibold text-[#141715]'
                      }`}
                    >
                      {n.title}
                    </p>
                    {!n.read && (
                      <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#0E6648]" />
                    )}
                  </div>
                  <p className="mt-0.5 line-clamp-2 text-xs text-[#434A46]">{n.content}</p>
                  <p className="mt-1 text-[11px] text-[#59615D] tabular-nums">
                    {formatDateTime(n.createdAt)}
                  </p>
                </button>
              ))
            )}
          </div>

          <div className="border-t border-[var(--color-border)] bg-[#F7F7F4] px-4 py-2.5 text-center">
            <Link
              to="/notifications"
              onClick={() => setOpen(false)}
              className="text-xs font-semibold text-[#0E6648] hover:underline"
            >
              Xem tất cả thông báo
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
