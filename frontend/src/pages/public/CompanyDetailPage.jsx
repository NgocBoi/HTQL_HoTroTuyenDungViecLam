import { Building2, Globe, Heart, Mail, MapPin, Phone, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { companyApi, savedApi } from '../../api';
import { resolveAssetUrl } from '../../api/client';
import Button from '../../components/Button';
import EmptyState from '../../components/EmptyState';
import JobCard from '../../components/JobCard';
import Pagination from '../../components/Pagination';
import { DetailSkeleton } from '../../components/Skeleton';
import { useAuth } from '../../context/useAuth';
import { extractApiError } from '../../utils/format';

export default function CompanyDetailPage() {
  const { id } = useParams();
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const [company, setCompany] = useState(null);
  const [jobsData, setJobsData] = useState({ content: [], page: 0, totalPages: 0 });
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [popping, setPopping] = useState(false);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      companyApi.getById(id),
      companyApi.getJobs(id, { page, size: 10 }),
    ])
      .then(([comp, jobs]) => {
        if (!cancelled) {
          setNotFound(false);
          setCompany(comp);
          setJobsData(jobs || { content: [], page: 0, totalPages: 0 });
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
  }, [id, page]);

  const handleToggleFollow = async () => {
    if (!isAuthenticated) {
      navigate(`/login?redirect=${encodeURIComponent(`/companies/${id}`)}`);
      return;
    }
    if (user?.role !== 'CANDIDATE') {
      toast.error('Chỉ tài khoản ứng viên mới có thể theo dõi công ty');
      return;
    }
    setPopping(true);
    setTimeout(() => setPopping(false), 240);
    try {
      if (company.followed) {
        await savedApi.unfollowCompany(company.id);
        toast.success('Đã bỏ theo dõi công ty');
      } else {
        await savedApi.followCompany(company.id);
        toast.success('Đã theo dõi công ty');
      }
      setCompany((prev) => (prev ? { ...prev, followed: !prev.followed } : prev));
    } catch (err) {
      toast.error(extractApiError(err).message);
    }
  };

  if (loading) return <DetailSkeleton />;

  if (notFound || !company) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-[#141715]">Không tìm thấy công ty</h1>
        <Link
          to="/companies"
          className="mt-6 inline-block rounded-[8px] bg-[#0E6648] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Quay lại danh sách công ty
        </Link>
      </div>
    );
  }

  const logoSrc = resolveAssetUrl(company.logoUrl);
  const bgSrc = resolveAssetUrl(company.backgroundImage);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="overflow-hidden rounded-[16px] border border-[var(--color-border)] bg-white">
        <div className="h-44 w-full bg-[#173329] sm:h-52">
          {bgSrc && <img src={bgSrc} alt="" className="h-full w-full object-cover" />}
        </div>

        <div className="flex flex-col justify-between gap-4 px-6 pb-6 sm:flex-row sm:items-end">
          <div className="-mt-12 flex flex-col gap-4 sm:flex-row sm:items-end">
            <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-[12px] border-4 border-white bg-[#F7F7F4] shadow-sm">
              {logoSrc ? (
                <img src={logoSrc} alt={company.name} className="h-full w-full object-cover" />
              ) : (
                <Building2 className="h-10 w-10 text-[#59615D]" aria-hidden="true" />
              )}
            </div>
            <div className="pt-1">
              <h1 className="text-2xl font-bold text-[#141715]">{company.name}</h1>
              <div className="mt-1 flex flex-wrap items-center gap-4 text-sm text-[#434A46]">
                {company.provinceName && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-4 w-4 text-[#59615D]" aria-hidden="true" />
                    {company.provinceName}
                  </span>
                )}
                {company.size && (
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Users className="h-4 w-4 text-[#59615D]" aria-hidden="true" />
                    {company.size}
                  </span>
                )}
              </div>
            </div>
          </div>

          {(!user || user.role === 'CANDIDATE') && (
            <Button
              variant={company.followed ? 'outlineEmerald' : 'primary'}
              onClick={handleToggleFollow}
              className={popping ? 'animate-pop' : ''}
            >
              <Heart
                className={`h-4 w-4 ${company.followed ? 'fill-current' : ''}`}
                aria-hidden="true"
              />
              {company.followed ? 'Đang theo dõi' : 'Theo dõi công ty'}
            </Button>
          )}
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="rounded-[14px] border border-[var(--color-border)] bg-white p-6">
            <h2 className="text-lg font-bold text-[#141715]">Giới thiệu công ty</h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#434A46]">
              {company.description || 'Chưa có thông tin mô tả chi tiết.'}
            </p>
          </section>

          <section>
            <h2 className="mb-4 text-lg font-bold text-[#141715] tabular-nums">
              Việc làm đang tuyển ({jobsData.totalElements ?? jobsData.content.length})
            </h2>
            {jobsData.content.length === 0 ? (
              <EmptyState title="Công ty hiện chưa có tin tuyển dụng nào đang mở" />
            ) : (
              <>
                <div className="grid gap-4 md:grid-cols-2">
                  {jobsData.content.map((job) => (
                    <JobCard key={job.id} job={job} />
                  ))}
                </div>
                <Pagination
                  page={jobsData.page}
                  totalPages={jobsData.totalPages}
                  onPageChange={setPage}
                />
              </>
            )}
          </section>
        </div>

        <aside className="space-y-4">
          <div className="rounded-[14px] border border-[var(--color-border)] bg-white p-5">
            <h2 className="mb-3 text-base font-bold text-[#141715]">Thông tin liên hệ</h2>
            <dl className="space-y-3 text-sm text-[#434A46]">
              {company.address && (
                <div className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#59615D]" aria-hidden="true" />
                  <span>{company.address}</span>
                </div>
              )}
              {company.email && (
                <div className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 shrink-0 text-[#59615D]" aria-hidden="true" />
                  <span>{company.email}</span>
                </div>
              )}
              {company.phoneNumber && (
                <div className="flex items-center gap-2.5 tabular-nums">
                  <Phone className="h-4 w-4 shrink-0 text-[#59615D]" aria-hidden="true" />
                  <span>{company.phoneNumber}</span>
                </div>
              )}
              {company.website && (
                <div className="flex items-center gap-2.5">
                  <Globe className="h-4 w-4 shrink-0 text-[#59615D]" aria-hidden="true" />
                  <a
                    href={
                      company.website.startsWith('http')
                        ? company.website
                        : `https://${company.website}`
                    }
                    target="_blank"
                    rel="noreferrer"
                    className="truncate text-[#0E6648] hover:underline"
                  >
                    {company.website}
                  </a>
                </div>
              )}
            </dl>
          </div>
        </aside>
      </div>
    </div>
  );
}
