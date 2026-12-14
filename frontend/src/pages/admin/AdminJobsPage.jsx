import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { adminApi } from '../../api';
import Button from '../../components/Button';
import EmptyState from '../../components/EmptyState';
import Input from '../../components/Input';
import Modal from '../../components/Modal';
import Pagination from '../../components/Pagination';
import Select from '../../components/Select';
import { TableSkeleton } from '../../components/Skeleton';
import StatusBadge from '../../components/StatusBadge';
import Textarea from '../../components/Textarea';
import { JOB_STATUS_META } from '../../constants/enums';
import { extractApiError, formatDate } from '../../utils/format';

export default function AdminJobsPage() {
  const [keyword, setKeyword] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(0);
  const [data, setData] = useState({ content: [], page: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [hideTarget, setHideTarget] = useState(null);
  const [reason, setReason] = useState('');
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    let cancelled = false;
    adminApi
      .getJobs({
        keyword: keyword.trim() || undefined,
        status: status || undefined,
        page,
        size: 10,
      })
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
  }, [keyword, status, page]);

  const handleHideSubmit = async (e) => {
    e.preventDefault();
    if (!hideTarget) return;
    setUpdating(true);
    try {
      const updated = await adminApi.updateJobStatus(hideTarget.id, {
        status: 'HIDDEN',
        reason: reason.trim() || 'Vi phạm quy định đăng tin',
      });
      toast.success('Đã ẩn tin tuyển dụng');
      setData((prev) => ({
        ...prev,
        content: prev.content.map((j) =>
          j.id === updated.id
            ? { ...j, status: updated.status, hiddenReason: updated.hiddenReason }
            : j,
        ),
      }));
      setHideTarget(null);
      setReason('');
    } catch (err) {
      toast.error(extractApiError(err).message);
    } finally {
      setUpdating(false);
    }
  };

  const handleReopen = async (job) => {
    try {
      const updated = await adminApi.updateJobStatus(job.id, { status: 'OPEN', reason: '' });
      toast.success('Đã mở lại tin tuyển dụng');
      setData((prev) => ({
        ...prev,
        content: prev.content.map((j) =>
          j.id === updated.id ? { ...j, status: updated.status, hiddenReason: null } : j,
        ),
      }));
    } catch (err) {
      toast.error(extractApiError(err).message);
    }
  };

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-[#141715]">Quản lý tin tuyển dụng</h1>

      <div className="flex flex-col gap-3 rounded-[12px] border border-[var(--color-border)] bg-white p-3 sm:flex-row">
        <div className="flex-1">
          <Input
            aria-label="Tìm theo tiêu đề hoặc công ty"
            placeholder="Tìm theo tiêu đề hoặc tên công ty..."
            value={keyword}
            onChange={(e) => {
              setKeyword(e.target.value);
              setPage(0);
            }}
          />
        </div>
        <div className="sm:w-52">
          <Select
            aria-label="Lọc trạng thái tin"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(0);
            }}
            placeholder="Tất cả trạng thái"
            options={Object.entries(JOB_STATUS_META).map(([value, meta]) => ({
              value,
              label: meta.label,
            }))}
          />
        </div>
      </div>

      {loading ? (
        <TableSkeleton columns={5} rows={6} />
      ) : data.content.length === 0 ? (
        <EmptyState title="Không có tin tuyển dụng nào" />
      ) : (
        <>
          <div className="overflow-hidden rounded-[12px] border border-[var(--color-border)] bg-white">
            <div tabIndex={0} role="region" aria-label="Bảng tin tuyển dụng" className="table-wrapper">
              <table className="text-left text-sm">
                <thead className="bg-[#F0F0EC] text-xs font-semibold text-[#434A46] uppercase">
                  <tr>
                    <th scope="col" className="px-4 py-3">Tin tuyển dụng</th>
                    <th scope="col" className="px-4 py-3">Công ty</th>
                    <th scope="col" className="px-4 py-3">Hạn nộp</th>
                    <th scope="col" className="px-4 py-3">Trạng thái</th>
                    <th scope="col" className="px-4 py-3 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)]">
                  {data.content.map((job) => (
                    <tr key={job.id} className="hover:bg-[#F7F7F4]">
                      <td className="px-4 py-3">
                        <Link
                          to={`/jobs/${job.id}`}
                          className="font-semibold text-[#141715] hover:text-[#0E6648]"
                        >
                          {job.title}
                        </Link>
                        {job.hiddenReason && (
                          <p className="mt-0.5 text-xs text-rose-700">Lý do: {job.hiddenReason}</p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-[#434A46]">{job.companyName}</td>
                      <td className="px-4 py-3 whitespace-nowrap text-[#59615D] tabular-nums">
                        {formatDate(job.expiryDate)}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge type="job" status={job.status} />
                      </td>
                      <td className="px-4 py-3 text-right">
                        {job.status !== 'CLOSED' && job.status !== 'HIDDEN' && (
                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() => {
                              setHideTarget(job);
                              setReason('');
                            }}
                          >
                            Ẩn tin
                          </Button>
                        )}
                        {job.status === 'HIDDEN' && (
                          <Button size="sm" variant="outlineEmerald" onClick={() => handleReopen(job)}>
                            Mở lại
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <Pagination page={data.page} totalPages={data.totalPages} onPageChange={setPage} />
        </>
      )}

      <Modal
        open={Boolean(hideTarget)}
        onClose={() => setHideTarget(null)}
        title={`Ẩn tin: ${hideTarget?.title || ''}`}
        size="sm"
      >
        <form onSubmit={handleHideSubmit} className="space-y-4">
          <Textarea
            label="Lý do ẩn tin"
            rows={3}
            required
            placeholder="Nhập lý do gửi đến nhà tuyển dụng..."
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setHideTarget(null)} disabled={updating}>
              Hủy
            </Button>
            <Button type="submit" variant="danger" loading={updating}>
              Xác nhận ẩn tin
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
