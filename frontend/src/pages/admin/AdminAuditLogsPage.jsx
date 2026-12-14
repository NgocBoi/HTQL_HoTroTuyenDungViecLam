import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { adminApi } from '../../api';
import EmptyState from '../../components/EmptyState';
import Pagination from '../../components/Pagination';
import { TableSkeleton } from '../../components/Skeleton';
import { extractApiError, formatDateTime } from '../../utils/format';

export default function AdminAuditLogsPage() {
  const [page, setPage] = useState(0);
  const [data, setData] = useState({ content: [], page: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    adminApi
      .getAuditLogs({ page, size: 15 })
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

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-[#141715]">Nhật ký thao tác quản trị</h1>

      {loading ? (
        <TableSkeleton columns={5} rows={8} />
      ) : data.content.length === 0 ? (
        <EmptyState title="Chưa có nhật ký nào" />
      ) : (
        <>
          <div className="overflow-hidden rounded-[12px] border border-[var(--color-border)] bg-white">
            <div tabIndex={0} role="region" aria-label="Bảng nhật ký" className="table-wrapper">
              <table className="text-left text-sm">
                <thead className="bg-[#F0F0EC] text-xs font-semibold text-[#434A46] uppercase">
                  <tr>
                    <th scope="col" className="px-4 py-3">Thời gian</th>
                    <th scope="col" className="px-4 py-3">Người thực hiện</th>
                    <th scope="col" className="px-4 py-3">Hành động</th>
                    <th scope="col" className="px-4 py-3">Đối tượng</th>
                    <th scope="col" className="px-4 py-3">Chi tiết</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)]">
                  {data.content.map((log) => (
                    <tr key={log.id} className="hover:bg-[#F7F7F4]">
                      <td className="px-4 py-3 whitespace-nowrap text-xs text-[#59615D] tabular-nums">
                        {formatDateTime(log.createdAt)}
                      </td>
                      <td className="px-4 py-3 font-medium text-[#141715]">{log.actorName}</td>
                      <td className="px-4 py-3">
                        <span className="rounded-[6px] bg-[#F0F0EC] px-2 py-0.5 font-mono text-xs text-[#141715]">
                          {log.action}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-[#434A46]">
                        {log.targetType}{' '}
                        <span className="font-mono text-[#59615D]">({log.targetId})</span>
                      </td>
                      <td className="px-4 py-3 text-[#434A46]">{log.detail}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <Pagination page={data.page} totalPages={data.totalPages} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
