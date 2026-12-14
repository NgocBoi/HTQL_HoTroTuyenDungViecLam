import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useParams } from 'react-router-dom';
import { applicationApi } from '../../api';
import Button from '../../components/Button';
import ConfirmDialog from '../../components/ConfirmDialog';
import CvPreviewCard from '../../components/CvPreviewCard';
import { DetailSkeleton } from '../../components/Skeleton';
import StatusBadge from '../../components/StatusBadge';
import Textarea from '../../components/Textarea';
import { APPLICATION_STATUS_META } from '../../constants/enums';
import { extractApiError, formatDateTime } from '../../utils/format';

export default function ApplicationDetailPage() {
  const { id } = useParams();
  const [app, setApp] = useState(null);
  const [loading, setLoading] = useState(true);
  const [note, setNote] = useState('');
  const [pendingStatus, setPendingStatus] = useState(null);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    let cancelled = false;
    applicationApi
      .getById(id)
      .then((res) => {
        if (!cancelled) setApp(res);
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
  }, [id]);

  const handleConfirmTransition = async () => {
    if (!pendingStatus) return;
    setUpdating(true);
    try {
      const updated = await applicationApi.updateStatus(app.id, {
        status: pendingStatus,
        note: note.trim(),
      });
      setApp(updated);
      setNote('');
      setPendingStatus(null);
      toast.success('Đã cập nhật trạng thái hồ sơ và gửi thông báo cho ứng viên');
    } catch (err) {
      toast.error(extractApiError(err).message);
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return <DetailSkeleton />;

  if (!app) {
    return (
      <div className="rounded-[14px] border border-[var(--color-border)] bg-white p-8 text-center">
        <p className="text-sm text-[#434A46]">Không tìm thấy hồ sơ ứng tuyển.</p>
        <Link
          to="/employer/applications"
          className="mt-3 inline-block text-sm font-semibold text-[#0E6648] hover:underline"
        >
          ← Quay lại danh sách hồ sơ
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            to="/employer/applications"
            className="text-xs font-medium text-[#59615D] hover:text-[#0E6648]"
          >
            ← Danh sách hồ sơ
          </Link>
          <h1 className="mt-1 text-2xl font-bold text-[#141715]">
            Hồ sơ: {app.candidateName}
          </h1>
          <p className="text-sm text-[#434A46] tabular-nums">
            Ứng tuyển vị trí: <strong className="text-[#141715]">{app.jobTitle}</strong> · Nộp lúc{' '}
            {formatDateTime(app.createdAt)}
          </p>
        </div>
        <StatusBadge type="application" status={app.status} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          {app.coverLetter && (
            <section className="rounded-[14px] border border-[var(--color-border)] bg-white p-5">
              <h2 className="text-xs font-semibold tracking-wide text-[#59615D] uppercase">
                Thư giới thiệu
              </h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#141715]">
                {app.coverLetter}
              </p>
            </section>
          )}

          <div>
            <h2 className="mb-2 text-xs font-semibold tracking-wide text-[#59615D] uppercase">
              Bản CV đã nộp ({app.cvName})
            </h2>
            <CvPreviewCard cv={app.cvSnapshot} />
          </div>
        </div>

        <aside className="space-y-5">
          <section className="rounded-[14px] border border-[var(--color-border)] bg-white p-5">
            <h2 className="text-base font-bold text-[#141715]">Xử lý hồ sơ</h2>
            {app.allowedNextStatuses?.length > 0 ? (
              <div className="mt-3 space-y-4">
                <Textarea
                  label="Ghi chú gửi ứng viên (tùy chọn)"
                  rows={3}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Ví dụ: Mời bạn tham gia phỏng vấn lúc 9h thứ Năm..."
                />
                <div className="flex flex-col gap-2">
                  {app.allowedNextStatuses.map((st) => (
                    <Button
                      key={st}
                      variant={
                        st === 'REJECTED' ? 'danger' : st === 'ACCEPTED' ? 'primary' : 'outlineEmerald'
                      }
                      onClick={() => setPendingStatus(st)}
                    >
                      Chuyển sang: {APPLICATION_STATUS_META[st]?.label || st}
                    </Button>
                  ))}
                </div>
              </div>
            ) : (
              <p className="mt-2 text-sm text-[#59615D]">
                Hồ sơ đã ở trạng thái kết thúc, không thể chuyển tiếp.
              </p>
            )}
          </section>

          <section className="rounded-[14px] border border-[var(--color-border)] bg-white p-5">
            <h2 className="mb-3 text-base font-bold text-[#141715]">Lịch sử trạng thái</h2>
            {app.statusHistory?.length > 0 ? (
              <ol className="space-y-3 border-l-2 border-[#0E6648]/30 pl-4">
                {app.statusHistory.map((h, idx) => (
                  <li key={idx} className="text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge type="application" status={h.to} />
                      <span className="text-[#59615D] tabular-nums">
                        {formatDateTime(h.changedAt)}
                      </span>
                    </div>
                    {h.changedByName && (
                      <p className="mt-0.5 text-[#59615D]">Thực hiện: {h.changedByName}</p>
                    )}
                    {h.note && <p className="mt-1 text-[#141715]">{h.note}</p>}
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-xs text-[#59615D]">Chưa có lịch sử.</p>
            )}
          </section>
        </aside>
      </div>

      <ConfirmDialog
        open={Boolean(pendingStatus)}
        onClose={() => setPendingStatus(null)}
        onConfirm={handleConfirmTransition}
        title="Xác nhận đổi trạng thái hồ sơ"
        message={`Bạn chắc chắn muốn chuyển hồ sơ của "${app.candidateName}" sang trạng thái "${
          APPLICATION_STATUS_META[pendingStatus]?.label || ''
        }"?`}
        confirmText="Xác nhận"
        danger={pendingStatus === 'REJECTED'}
        loading={updating}
      />
    </div>
  );
}
