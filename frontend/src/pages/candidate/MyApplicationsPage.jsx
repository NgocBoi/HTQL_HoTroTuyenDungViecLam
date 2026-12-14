import { ChevronDown, ChevronUp, Undo2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { applicationApi } from '../../api';
import Button from '../../components/Button';
import ConfirmDialog from '../../components/ConfirmDialog';
import EmptyState from '../../components/EmptyState';
import Pagination from '../../components/Pagination';
import Select from '../../components/Select';
import { TableSkeleton } from '../../components/Skeleton';
import StatusBadge from '../../components/StatusBadge';
import { APPLICATION_STATUS_META } from '../../constants/enums';
import { extractApiError, formatDateTime } from '../../utils/format';

export default function MyApplicationsPage() {
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(0);
  const [data, setData] = useState({ content: [], page: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);
  const [withdrawTarget, setWithdrawTarget] = useState(null);
  const [withdrawing, setWithdrawing] = useState(false);

  useEffect(() => {
    let cancelled = false;
    applicationApi
      .getMyApplications({
        status: statusFilter || undefined,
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
  }, [statusFilter, page]);

  const handleWithdraw = async () => {
    if (!withdrawTarget) return;
    setWithdrawing(true);
    try {
      const updated = await applicationApi.withdraw(withdrawTarget.id);
      toast.success('Đã rút hồ sơ ứng tuyển');
      setData((prev) => ({
        ...prev,
        content: prev.content.map((a) => (a.id === updated.id ? updated : a)),
      }));
      setWithdrawTarget(null);
    } catch (err) {
      toast.error(extractApiError(err).message);
    } finally {
      setWithdrawing(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-[#141715]">Hồ sơ đã ứng tuyển</h1>
        <div className="w-full sm:w-56">
          <Select
            aria-label="Lọc theo trạng thái"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(0);
            }}
            placeholder="Tất cả trạng thái"
            options={Object.entries(APPLICATION_STATUS_META).map(([value, meta]) => ({
              value,
              label: meta.label,
            }))}
          />
        </div>
      </div>

      {loading ? (
        <TableSkeleton columns={4} rows={5} />
      ) : data.content.length === 0 ? (
        <EmptyState
          title="Chưa có hồ sơ ứng tuyển nào"
          description="Tìm kiếm việc làm phù hợp và nộp CV ngay."
          action={
            <Link
              to="/jobs"
              className="inline-block rounded-[8px] bg-[#D95B26] px-4 py-2 text-sm font-semibold text-white hover:bg-[#BC4B1B]"
            >
              Tìm việc làm
            </Link>
          }
        />
      ) : (
        <>
          <div className="space-y-3">
            {data.content.map((app) => {
              const isOpen = expandedId === app.id;
              return (
                <article
                  key={app.id}
                  className="rounded-[14px] border border-[var(--color-border)] bg-white p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <Link
                        to={`/jobs/${app.jobId}`}
                        className="text-base font-bold text-[#141715] hover:text-[#0E6648]"
                      >
                        {app.jobTitle}
                      </Link>
                      <p className="mt-0.5 text-sm text-[#434A46]">{app.companyName}</p>
                      <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-[#59615D]">
                        <span>
                          CV: <strong className="text-[#141715]">{app.cvName}</strong>
                        </span>
                        <span className="tabular-nums">
                          Ngày nộp: {formatDateTime(app.createdAt)}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge type="application" status={app.status} />
                      {app.canWithdraw && (
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => setWithdrawTarget(app)}
                        >
                          <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Rút hồ sơ
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setExpandedId(isOpen ? null : app.id)}
                        aria-expanded={isOpen}
                      >
                        Lịch sử
                        {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>

                  {isOpen && (
                    <div className="animate-fade-in mt-4 border-t border-[var(--color-border)] pt-3">
                      <h2 className="mb-2 text-xs font-semibold text-[#59615D] uppercase">
                        Lịch sử trạng thái
                      </h2>
                      {app.statusHistory?.length > 0 ? (
                        <ol className="space-y-2 border-l-2 border-[#0E6648]/30 pl-4">
                          {app.statusHistory.map((h, idx) => (
                            <li key={idx} className="text-xs">
                              <div className="flex flex-wrap items-center gap-2">
                                <StatusBadge type="application" status={h.to} />
                                <span className="text-[#59615D] tabular-nums">
                                  {formatDateTime(h.changedAt)}
                                </span>
                                {h.changedByName && (
                                  <span className="text-[#59615D]">bởi {h.changedByName}</span>
                                )}
                              </div>
                              {h.note && <p className="mt-1 text-[#141715]">Ghi chú: {h.note}</p>}
                            </li>
                          ))}
                        </ol>
                      ) : (
                        <p className="text-xs text-[#59615D]">Chưa có cập nhật nào.</p>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
          <Pagination page={data.page} totalPages={data.totalPages} onPageChange={setPage} />
        </>
      )}

      <ConfirmDialog
        open={Boolean(withdrawTarget)}
        onClose={() => setWithdrawTarget(null)}
        onConfirm={handleWithdraw}
        title="Rút hồ sơ ứng tuyển"
        message={`Bạn có chắc muốn rút hồ sơ khỏi vị trí "${withdrawTarget?.jobTitle || ''}"?`}
        confirmText="Rút hồ sơ"
        danger
        loading={withdrawing}
      />
    </div>
  );
}
