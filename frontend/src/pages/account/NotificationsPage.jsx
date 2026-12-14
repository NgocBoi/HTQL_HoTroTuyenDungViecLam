import { Bell, CheckCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { notificationApi } from '../../api';
import Button from '../../components/Button';
import EmptyState from '../../components/EmptyState';
import Pagination from '../../components/Pagination';
import { TableSkeleton } from '../../components/Skeleton';
import { NOTIFICATION_TYPE_LABELS } from '../../constants/enums';
import { extractApiError, formatDateTime } from '../../utils/format';

export default function NotificationsPage() {
  const navigate = useNavigate();
  const [data, setData] = useState({ content: [], page: 0, totalPages: 0 });
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    notificationApi
      .list({ page, size: 15 })
      .then((res) => {
        if (!cancelled) setData(res || { content: [], page: 0, totalPages: 0 });
      })
      .catch((err) => {
        if (!cancelled) toast.error(extractApiError(err).message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [page]);

  const handleMarkAll = async () => {
    try {
      await notificationApi.markAllRead();
      setData((prev) => ({
        ...prev,
        content: prev.content.map((n) => ({ ...n, read: true })),
      }));
      toast.success('Đã đánh dấu tất cả là đã đọc');
    } catch (err) {
      toast.error(extractApiError(err).message);
    }
  };

  const handleOpen = async (notif) => {
    if (!notif.read) {
      try {
        await notificationApi.markRead(notif.id);
        setData((prev) => ({
          ...prev,
          content: prev.content.map((n) => (n.id === notif.id ? { ...n, read: true } : n)),
        }));
      } catch {
        // ignore
      }
    }
    if (notif.link) {
      navigate(notif.link);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-[#141715]">Thông báo</h1>
        {data.content.some((n) => !n.read) && (
          <Button variant="secondary" size="sm" onClick={handleMarkAll}>
            <CheckCheck className="h-4 w-4" aria-hidden="true" />
            Đánh dấu tất cả đã đọc
          </Button>
        )}
      </div>

      {loading ? (
        <TableSkeleton columns={2} rows={6} />
      ) : data.content.length === 0 ? (
        <EmptyState title="Chưa có thông báo nào" />
      ) : (
        <>
          <ul className="divide-y divide-[var(--color-border)] overflow-hidden rounded-[14px] border border-[var(--color-border)] bg-white">
            {data.content.map((n) => (
              <li key={n.id}>
                <button
                  type="button"
                  onClick={() => handleOpen(n)}
                  className={`flex w-full items-start gap-3 p-4 text-left transition-colors hover:bg-[#F7F7F4] cursor-pointer ${
                    n.read ? 'bg-white' : 'bg-[#E9F4EF]/50'
                  }`}
                >
                  <span
                    className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] ${
                      n.read ? 'bg-[#F0F0EC] text-[#59615D]' : 'bg-[#E9F4EF] text-[#0E6648]'
                    }`}
                  >
                    <Bell className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#0E6648]">
                        {NOTIFICATION_TYPE_LABELS[n.type] || n.type}
                      </span>
                      <span className="text-xs text-[#59615D] tabular-nums">
                        {formatDateTime(n.createdAt)}
                      </span>
                    </div>
                    <p
                      className={`mt-0.5 text-sm ${
                        n.read ? 'font-medium text-[#141715]' : 'font-bold text-[#141715]'
                      }`}
                    >
                      {n.title}
                    </p>
                    <p className="mt-0.5 text-sm text-[#434A46]">{n.content}</p>
                  </div>
                  {!n.read && (
                    <span className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-[#0E6648]" />
                  )}
                </button>
              </li>
            ))}
          </ul>
          <Pagination page={data.page} totalPages={data.totalPages} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
