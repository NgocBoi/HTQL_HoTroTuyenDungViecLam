import { Edit3, FileText, Plus, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { cvApi } from '../../api';
import Button from '../../components/Button';
import ConfirmDialog from '../../components/ConfirmDialog';
import EmptyState from '../../components/EmptyState';
import { JobCardSkeleton } from '../../components/Skeleton';
import { extractApiError, formatDateTime } from '../../utils/format';

export default function CvListPage() {
  const [cvs, setCvs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    cvApi
      .list()
      .then((list) => {
        if (!cancelled) setCvs(list || []);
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
  }, []);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await cvApi.remove(deleteTarget.id);
      toast.success('Đã xóa CV');
      setCvs((prev) => prev.filter((c) => c.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (err) {
      toast.error(extractApiError(err).message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-baseline gap-3">
          <h1 className="text-2xl font-bold text-[#141715]">Quản lý CV</h1>
          <span className="text-sm font-medium text-[#59615D] tabular-nums">
            {cvs.length}/5 CV
          </span>
        </div>

        {cvs.length < 5 ? (
          <Link
            to="/candidate/cvs/new"
            className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#D95B26] px-4 py-2 text-sm font-semibold text-white hover:bg-[#BC4B1B]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Tạo CV mới
          </Link>
        ) : (
          <Button disabled>Đã đạt tối đa 5 CV</Button>
        )}
      </div>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          <JobCardSkeleton />
          <JobCardSkeleton />
        </div>
      ) : cvs.length === 0 ? (
        <EmptyState
          title="Bạn chưa có CV nào"
          description="Tạo CV đầu tiên để sẵn sàng ứng tuyển các công việc phù hợp."
          action={
            <Link
              to="/candidate/cvs/new"
              className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#D95B26] px-4 py-2 text-sm font-semibold text-white hover:bg-[#BC4B1B]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Tạo CV ngay
            </Link>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {cvs.map((cv) => (
            <article
              key={cv.id}
              className="flex flex-col justify-between rounded-[14px] border border-[var(--color-border)] bg-white p-5"
            >
              <div>
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] bg-[#E9F4EF] text-[#0E6648]">
                    <FileText className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h2 className="truncate text-base font-bold text-[#141715]">{cv.name}</h2>
                    {cv.desiredPosition && (
                      <p className="text-sm font-medium text-[#0E6648]">{cv.desiredPosition}</p>
                    )}
                    <p className="mt-1 text-xs text-[#59615D] tabular-nums">
                      Cập nhật: {formatDateTime(cv.updatedAt || cv.createdAt)}
                    </p>
                  </div>
                </div>
                {cv.skills?.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {cv.skills.slice(0, 5).map((s, idx) => (
                      <span
                        key={idx}
                        className="rounded-[6px] bg-[#F0F0EC] px-2 py-0.5 text-xs font-medium text-[#434A46]"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-4 flex items-center justify-end gap-2 border-t border-[var(--color-border)] pt-3">
                <Link
                  to={`/candidate/cvs/${cv.id}/edit`}
                  className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#C5C8C4] px-3 py-1.5 text-xs font-medium text-[#141715] hover:bg-[#F0F0EC]"
                >
                  <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                  Chỉnh sửa
                </Link>
                <Button
                  size="sm"
                  variant="secondary"
                  className="text-rose-700 hover:bg-rose-50"
                  onClick={() => setDeleteTarget(cv)}
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Xóa
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Xóa CV"
        message={`Bạn có chắc muốn xóa CV "${deleteTarget?.name || ''}"?`}
        confirmText="Xóa CV"
        danger
        loading={deleting}
      />
    </div>
  );
}
