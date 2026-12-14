import {
  Bookmark,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  DollarSign,
  ExternalLink,
  MapPin,
  Send,
  Users,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { applicationApi, cvApi, jobApi, savedApi } from '../../api';
import { resolveAssetUrl } from '../../api/client';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import Select from '../../components/Select';
import { DetailSkeleton } from '../../components/Skeleton';
import Spinner from '../../components/Spinner';
import StatusBadge from '../../components/StatusBadge';
import Textarea from '../../components/Textarea';
import { EMPLOYMENT_TYPE_LABELS, EXPERIENCE_LABELS } from '../../constants/enums';
import { useAuth } from '../../context/useAuth';
import { extractApiError, formatDate, formatSalary, isJobExpired } from '../../utils/format';

export default function JobDetailPage() {
  const { id } = useParams();
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [applyOpen, setApplyOpen] = useState(false);
  const [cvs, setCvs] = useState([]);
  const [cvLoading, setCvLoading] = useState(false);
  const [selectedCvId, setSelectedCvId] = useState('');
  const [coverLetter, setCoverLetter] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [savePopping, setSavePopping] = useState(false);

  useEffect(() => {
    let cancelled = false;
    jobApi
      .getById(id)
      .then((res) => {
        if (!cancelled) {
          setNotFound(false);
          setJob(res);
        }
      })
      .catch((err) => {
        if (cancelled) return;
        if (err?.response?.status === 404) {
          setNotFound(true);
        } else {
          toast.error(extractApiError(err).message);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleOpenApply = async () => {
    if (!isAuthenticated) {
      navigate(`/login?redirect=${encodeURIComponent(`/jobs/${id}`)}`);
      return;
    }
    if (user?.role !== 'CANDIDATE') {
      toast.error('Chỉ tài khoản ứng viên mới có thể ứng tuyển');
      return;
    }
    setApplyOpen(true);
    setCvLoading(true);
    try {
      const list = await cvApi.list();
      setCvs(list || []);
      if (list && list.length > 0) {
        setSelectedCvId(list[0].id);
      }
    } catch (err) {
      toast.error(extractApiError(err).message);
    } finally {
      setCvLoading(false);
    }
  };

  const handleApplySubmit = async (e) => {
    e.preventDefault();
    if (!selectedCvId) {
      toast.error('Vui lòng chọn CV để ứng tuyển');
      return;
    }
    setSubmitting(true);
    try {
      await applicationApi.apply({
        jobId: job.id,
        cvId: selectedCvId,
        coverLetter: coverLetter.trim(),
      });
      toast.success('Ứng tuyển thành công!');
      setApplyOpen(false);
      setCoverLetter('');
      setJob((prev) => (prev ? { ...prev, applied: true } : prev));
    } catch (err) {
      toast.error(extractApiError(err).message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleSave = async () => {
    if (!isAuthenticated) {
      navigate(`/login?redirect=${encodeURIComponent(`/jobs/${id}`)}`);
      return;
    }
    if (user?.role !== 'CANDIDATE') {
      toast.error('Chỉ tài khoản ứng viên mới có thể lưu việc làm');
      return;
    }
    setSavePopping(true);
    setTimeout(() => setSavePopping(false), 240);
    try {
      if (job.saved) {
        await savedApi.unsaveJob(job.id);
        toast.success('Đã bỏ lưu việc làm');
      } else {
        await savedApi.saveJob(job.id);
        toast.success('Đã lưu việc làm');
      }
      setJob((prev) => (prev ? { ...prev, saved: !prev.saved } : prev));
    } catch (err) {
      toast.error(extractApiError(err).message);
    }
  };

  if (loading) return <DetailSkeleton />;

  if (notFound || !job) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-[#141715]">Không tìm thấy tin tuyển dụng</h1>
        <p className="mt-2 text-sm text-[#434A46]">
          Tin tuyển dụng không tồn tại, đã đóng hoặc tạm ẩn.
        </p>
        <Link
          to="/jobs"
          className="mt-6 inline-block rounded-[8px] bg-[#0E6648] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0A5239]"
        >
          Quay lại danh sách việc làm
        </Link>
      </div>
    );
  }

  const expired = isJobExpired(job.expiryDate, job.status);
  const canAcceptApplications = job.status === 'OPEN' && !expired;
  const companyLogo = resolveAssetUrl(job.company?.logoUrl || job.companyLogoUrl);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-[14px] border border-[var(--color-border)] bg-white p-6">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge type="job" status={expired ? 'EXPIRED' : job.status} />
              {job.occupationName && (
                <span className="rounded-[6px] border border-[var(--color-border)] bg-[#F7F7F4] px-2.5 py-0.5 text-xs font-medium text-[#434A46]">
                  {job.occupationName}
                </span>
              )}
            </div>

            <h1 className="mt-3 text-2xl font-bold text-[#141715]">{job.title}</h1>
            <Link
              to={`/companies/${job.companyId}`}
              className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-medium text-[#0E6648] hover:underline"
            >
              <Building2 className="h-4 w-4" aria-hidden="true" />
              {job.companyName}
            </Link>

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <div className="flex items-center gap-3 rounded-[10px] border border-[var(--color-border)] bg-[#F7F7F4] p-3.5">
                <DollarSign className="h-5 w-5 shrink-0 text-[#0E6648]" aria-hidden="true" />
                <div>
                  <p className="text-xs text-[#59615D]">Mức lương</p>
                  <p className="text-sm font-semibold text-[#141715] tabular-nums">
                    {formatSalary(job.salaryMin, job.salaryMax, job.salaryNegotiable)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-[10px] border border-[var(--color-border)] bg-[#F7F7F4] p-3.5">
                <MapPin className="h-5 w-5 shrink-0 text-[#0E6648]" aria-hidden="true" />
                <div>
                  <p className="text-xs text-[#59615D]">Địa điểm</p>
                  <p className="text-sm font-semibold text-[#141715]">{job.provinceName}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-[10px] border border-[var(--color-border)] bg-[#F7F7F4] p-3.5">
                <Briefcase className="h-5 w-5 shrink-0 text-[#0E6648]" aria-hidden="true" />
                <div>
                  <p className="text-xs text-[#59615D]">Kinh nghiệm</p>
                  <p className="text-sm font-semibold text-[#141715] tabular-nums">
                    {EXPERIENCE_LABELS[job.experience] || job.experience}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              {job.applied ? (
                <Button disabled size="lg" className="flex-1 sm:flex-none">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  Đã ứng tuyển
                </Button>
              ) : !canAcceptApplications ? (
                <Button disabled size="lg" className="flex-1 sm:flex-none">
                  {expired ? 'Đã hết hạn ứng tuyển' : 'Ngừng nhận hồ sơ'}
                </Button>
              ) : user && user.role !== 'CANDIDATE' ? (
                <Button disabled variant="secondary" size="lg" className="flex-1 sm:flex-none">
                  Chỉ ứng viên được ứng tuyển
                </Button>
              ) : (
                <Button variant="accent" size="lg" onClick={handleOpenApply} className="flex-1 sm:flex-none">
                  <Send className="h-4 w-4" aria-hidden="true" />
                  Ứng tuyển ngay
                </Button>
              )}

              {(!user || user.role === 'CANDIDATE') && (
                <Button
                  size="lg"
                  variant={job.saved ? 'outlineEmerald' : 'secondary'}
                  onClick={handleToggleSave}
                  className={savePopping ? 'animate-pop' : ''}
                >
                  <Bookmark
                    className={`h-4 w-4 ${job.saved ? 'fill-current' : ''}`}
                    aria-hidden="true"
                  />
                  {job.saved ? 'Đã lưu' : 'Lưu tin'}
                </Button>
              )}
            </div>
          </div>

          <div className="space-y-8 rounded-[14px] border border-[var(--color-border)] bg-white p-6">
            <section>
              <h2 className="text-lg font-bold text-[#141715]">Mô tả công việc</h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#434A46]">
                {job.description}
              </p>
            </section>

            <section className="border-t border-[var(--color-border)] pt-6">
              <h2 className="text-lg font-bold text-[#141715]">Yêu cầu ứng viên</h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#434A46]">
                {job.requirement}
              </p>
            </section>

            <section className="border-t border-[var(--color-border)] pt-6">
              <h2 className="text-lg font-bold text-[#141715]">Quyền lợi</h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#434A46]">
                {job.benefit}
              </p>
            </section>

            {job.address && (
              <section className="border-t border-[var(--color-border)] pt-6">
                <h2 className="text-lg font-bold text-[#141715]">Địa điểm làm việc</h2>
                <p className="mt-2 text-sm text-[#434A46]">
                  {job.address}, {job.provinceName}
                </p>
              </section>
            )}
          </div>
        </div>

        <aside className="space-y-6">
          <div className="rounded-[14px] border border-[var(--color-border)] bg-white p-5">
            <div className="flex items-start gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-[8px] border border-[var(--color-border)] bg-[#F7F7F4]">
                {companyLogo ? (
                  <img
                    src={companyLogo}
                    alt={job.companyName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Building2 className="h-6 w-6 text-[#59615D]" aria-hidden="true" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-base font-bold text-[#141715]">{job.companyName}</h2>
                {job.company?.size && (
                  <p className="mt-0.5 text-xs text-[#59615D] tabular-nums">
                    Quy mô: {job.company.size}
                  </p>
                )}
                {job.company?.address && (
                  <p className="mt-1 text-xs text-[#434A46]">{job.company.address}</p>
                )}
              </div>
            </div>
            <Link
              to={`/companies/${job.companyId}`}
              className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-[8px] border border-[#C5C8C4] px-3 py-2 text-sm font-medium text-[#141715] hover:bg-[#F0F0EC]"
            >
              Xem trang công ty
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="rounded-[14px] border border-[var(--color-border)] bg-white p-5">
            <h2 className="mb-4 text-base font-bold text-[#141715]">Thông tin chung</h2>
            <dl className="space-y-3 text-sm">
              <div className="flex items-center justify-between gap-2">
                <dt className="flex items-center gap-2 text-[#59615D]">
                  <Briefcase className="h-4 w-4" aria-hidden="true" />
                  Hình thức
                </dt>
                <dd className="font-medium text-[#141715]">
                  {EMPLOYMENT_TYPE_LABELS[job.employmentType] || job.employmentType}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="flex items-center gap-2 text-[#59615D]">
                  <Users className="h-4 w-4" aria-hidden="true" />
                  Số lượng tuyển
                </dt>
                <dd className="font-medium text-[#141715] tabular-nums">{job.hiringQuota} người</dd>
              </div>
              {job.workingTime && (
                <div className="flex items-center justify-between gap-2">
                  <dt className="flex items-center gap-2 text-[#59615D]">
                    <Clock className="h-4 w-4" aria-hidden="true" />
                    Thời gian làm việc
                  </dt>
                  <dd className="text-right font-medium text-[#141715]">{job.workingTime}</dd>
                </div>
              )}
              <div className="flex items-center justify-between gap-2">
                <dt className="flex items-center gap-2 text-[#59615D]">
                  <Calendar className="h-4 w-4" aria-hidden="true" />
                  Hạn ứng tuyển
                </dt>
                <dd className="font-medium text-[#141715] tabular-nums">
                  {formatDate(job.expiryDate)}
                </dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>

      <Modal
        open={applyOpen}
        onClose={() => setApplyOpen(false)}
        title={`Ứng tuyển: ${job.title}`}
      >
        {cvLoading ? (
          <Spinner label="Đang tải danh sách CV..." />
        ) : cvs.length === 0 ? (
          <div className="space-y-4 py-2 text-center">
            <p className="text-sm text-[#434A46]">
              Bạn chưa có CV nào trong hệ thống. Vui lòng tạo ít nhất 1 CV trước khi ứng tuyển.
            </p>
            <div className="flex justify-center gap-2">
              <Button variant="secondary" onClick={() => setApplyOpen(false)}>
                Đóng
              </Button>
              <Button variant="accent" onClick={() => navigate('/candidate/cvs/new')}>
                Tạo CV ngay
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleApplySubmit} className="space-y-4">
            <Select
              label="Chọn CV ứng tuyển"
              required
              value={selectedCvId}
              onChange={(e) => setSelectedCvId(e.target.value)}
              options={cvs.map((cv) => ({
                value: cv.id,
                label: `${cv.name}${cv.desiredPosition ? ` (${cv.desiredPosition})` : ''}`,
              }))}
            />

            <Textarea
              label="Thư giới thiệu"
              rows={5}
              maxLength={2000}
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
              placeholder="Giới thiệu ngắn gọn về kinh nghiệm và lý do bạn phù hợp với vị trí này..."
              hint={<span className="tabular-nums">{coverLetter.length}/2000 ký tự</span>}
            />

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="secondary" onClick={() => setApplyOpen(false)} disabled={submitting}>
                Hủy
              </Button>
              <Button type="submit" variant="accent" loading={submitting}>
                Gửi hồ sơ ứng tuyển
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
