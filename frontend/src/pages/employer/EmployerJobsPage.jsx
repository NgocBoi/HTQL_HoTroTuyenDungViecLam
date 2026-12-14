import { Edit3, Eye, Plus, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { jobApi } from '../../api';
import Button from '../../components/Button';
import ConfirmDialog from '../../components/ConfirmDialog';
import EmptyState from '../../components/EmptyState';
import Input from '../../components/Input';
import Pagination from '../../components/Pagination';
import Select from '../../components/Select';
import { TableSkeleton } from '../../components/Skeleton';
import StatusBadge from '../../components/StatusBadge';
import { EMPLOYER_JOB_TRANSITIONS, JOB_STATUS_META } from '../../constants/enums';
import { extractApiError, formatDate } from '../../utils/format';

export default function EmployerJobsPage() {
  const [statusFilter, setStatusFilter] = useState('');
  const [keyword, setKeyword] = useState('');
  const [page, setPage] = useState(0);
  const [data, setData] = useState({ content: [], page: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [transitionTarget, setTransitionTarget] = useState(null);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    let cancelled = false;
    jobApi
      .getEmployerJobs({
        status: statusFilter || undefined,
        keyword: keyword.trim() || undefined,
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
  }, [statusFilter, keyword, page]);

  const handleStatusChange = async () => {
    if (!transitionTarget) return;
    setUpdating(true);
    try {
      const updated = await jobApi.updateStatus(transitionTarget.job.id, transitionTarget.nextStatus);
      toast.success('Cập nhật trạng thái tin thành công');
      setData((prev) => ({
        ...prev,
        content: prev.content.map((j) => (j.id === updated.id ? { ...j, status: updated.status } : j)),
      }));
      setTransitionTarget(null);
    } catch (err) {
      toast.error(extractApiError(err).message);
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-[#141715]">Tin tuyển dụng của tôi</h1>
        <Link
          to="/employer/jobs/new"
          className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#D95B26] px-4 py-2 text-sm font-semibold text-white hover:bg-[#BC4B1B]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Đăng tin mới
        </Link>
      </div>

      <div className="flex flex-col gap-3 rounded-[12px] border border-[var(--color-border)] bg-white p-3 sm:flex-row">
        <div className="flex-1">
          <Input
            aria-label="Tìm theo tiêu đề tin"
            placeholder="Tìm theo tiêu đề công việc..."
            value={keyword}
            onChange={(e) => {
              setKeyword(e.target.value);
              setPage(0);
            }}
          />
        </div>
        <div className="sm:w-52">
          <Select
            aria-label="Lọc theo trạng thái"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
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
        <EmptyState
          title="Chưa có tin tuyển dụng nào"
          action={
            <Link
              to="/employer/jobs/new"
              className="inline-block rounded-[8px] bg-[#D95B26] px-4 py-2 text-sm font-semibold text-white hover:bg-[#BC4B1B]"
            >
              Đăng tin ngay
            </Link>
          }
        />
      ) : (
        <>
          <div className="overflow-hidden rounded-[12px] border border-[var(--color-border)] bg-white">
            <div tabIndex={0} role="region" aria-label="Bảng tin tuyển dụng" className="table-wrapper">
              <table className="text-left text-sm">
                <thead className="bg-[#F0F0EC] text-xs font-semibold text-[#434A46] uppercase">
                  <tr>
                    <th scope="col" className="px-4 py-3">Tin tuyển dụng</th>
                    <th scope="col" className="px-4 py-3">Trạng thái</th>
                    <th scope="col" className="px-4 py-3">Hạn nộp</th>
                    <th scope="col" className="px-4 py-3">Hồ sơ / Xem</th>
                    <th scope="col" className="px-4 py-3 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)]">
                  {data.content.map((job) => {
                    const allowed = EMPLOYER_JOB_TRANSITIONS[job.status] || [];
                    return (
                      <tr key={job.id} className="hover:bg-[#F7F7F4]">
                        <td className="px-4 py-3">
                          <Link
                            to={`/jobs/${job.id}`}
                            className="font-semibold text-[#141715] hover:text-[#0E6648]"
                          >
                            {job.title}
                          </Link>
                          <p className="text-xs text-[#59615D]">
                            {job.provinceName} · {job.occupationName}
                          </p>
                          {job.hiddenReason && job.status === 'HIDDEN' && (
                            <p className="mt-1 text-xs text-rose-700">Lý do ẩn: {job.hiddenReason}</p>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge type="job" status={job.status} />
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-[#434A46] tabular-nums">
                          {formatDate(job.expiryDate)}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap tabular-nums">
                          <div className="flex items-center gap-3 text-xs text-[#434A46]">
                            <Link
                              to={`/employer/jobs/${job.id}/applications`}
                              className="inline-flex items-center gap-1 font-semibold text-[#0E6648] hover:underline"
                            >
                              <Users className="h-3.5 w-3.5" aria-hidden="true" />
                              {job.applicationCount ?? 0}
                            </Link>
                            <span className="inline-flex items-center gap-1 text-[#59615D]">
                              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                              {job.viewCount ?? 0}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap items-center justify-end gap-1.5">
                            {job.status !== 'CLOSED' && (
                              <Link
                                to={`/employer/jobs/${job.id}/edit`}
                                className="inline-flex items-center gap-1 rounded-[8px] border border-[#C5C8C4] px-2.5 py-1 text-xs font-medium text-[#141715] hover:bg-[#F0F0EC]"
                              >
                                <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                                Sửa
                              </Link>
                            )}
                            {allowed.map((nextStatus) => (
                              <Button
                                key={nextStatus}
                                size="sm"
                                variant={nextStatus === 'CLOSED' ? 'secondary' : 'outlineEmerald'}
                                onClick={() => setTransitionTarget({ job, nextStatus })}
                              >
                                {JOB_STATUS_META[nextStatus]?.label || nextStatus}
                              </Button>
                            ))}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
          <Pagination page={data.page} totalPages={data.totalPages} onPageChange={setPage} />
        </>
      )}

      <ConfirmDialog
        open={Boolean(transitionTarget)}
        onClose={() => setTransitionTarget(null)}
        onConfirm={handleStatusChange}
        title="Đổi trạng thái tin tuyển dụng"
        message={`Chuyển tin "${transitionTarget?.job?.title || ''}" sang trạng thái "${
          JOB_STATUS_META[transitionTarget?.nextStatus]?.label || ''
        }"?`}
        confirmText="Xác nhận"
        danger={transitionTarget?.nextStatus === 'CLOSED'}
        loading={updating}
      />
    </div>
  );
}
