import { ArrowRight, MapPin, Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';
import { catalogApi, companyApi, jobApi, savedApi } from '../../api';
import Button from '../../components/Button';
import CompanyCard from '../../components/CompanyCard';
import JobCard from '../../components/JobCard';
import { CompanyCardSkeleton, JobCardSkeleton } from '../../components/Skeleton';
import { useAuth } from '../../context/useAuth';
import { extractApiError } from '../../utils/format';

export default function HomePage() {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState('');
  const [provinceId, setProvinceId] = useState('');
  const [provinces, setProvinces] = useState([]);
  const [occupations, setOccupations] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [totalJobs, setTotalJobs] = useState(0);
  const [companies, setCompanies] = useState([]);
  const [totalCompanies, setTotalCompanies] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const [provRes, occRes, jobRes, compRes] = await Promise.all([
          catalogApi.getProvinces(),
          catalogApi.getOccupations(),
          jobApi.search({ page: 0, size: 6, sort: 'newest' }),
          companyApi.list({ page: 0, size: 6 }),
        ]);
        if (!active) return;
        setProvinces(provRes || []);
        setOccupations((occRes || []).slice(0, 8));
        setJobs(jobRes?.content || []);
        setTotalJobs(jobRes?.totalElements ?? 0);
        setCompanies(compRes?.content || []);
        setTotalCompanies(compRes?.totalElements ?? 0);
      } catch {
        // Keep home functional even when backend is offline
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (keyword.trim()) params.set('keyword', keyword.trim());
    if (provinceId) params.set('provinceId', provinceId);
    navigate(`/jobs${params.toString() ? `?${params.toString()}` : ''}`);
  };

  const handleToggleSave = async (job) => {
    if (!isAuthenticated) {
      navigate(`/login?redirect=${encodeURIComponent('/')}`);
      return;
    }
    if (user?.role !== 'CANDIDATE') {
      toast.error('Chỉ tài khoản ứng viên mới có thể lưu việc làm');
      return;
    }
    try {
      if (job.saved) {
        await savedApi.unsaveJob(job.id);
        toast.success('Đã bỏ lưu việc làm');
      } else {
        await savedApi.saveJob(job.id);
        toast.success('Đã lưu việc làm');
      }
      setJobs((prev) => prev.map((j) => (j.id === job.id ? { ...j, saved: !job.saved } : j)));
    } catch (err) {
      toast.error(extractApiError(err).message);
    }
  };

  return (
    <div>
      <section className="border-b border-[var(--color-border)] bg-[#F0EFEA] py-10 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <h1 className="text-3xl leading-[1.15] font-bold text-[#141715] sm:text-4xl lg:text-[2.625rem]">
              Tìm đúng việc làm từ doanh nghiệp đã xác thực
            </h1>
            {!loading && (totalJobs > 0 || totalCompanies > 0) && (
              <p className="mt-2.5 text-sm text-[#434A46] tabular-nums">
                Đang mở <strong className="font-semibold text-[#141715]">{totalJobs}</strong> vị trí
                tại <strong className="font-semibold text-[#141715]">{totalCompanies}</strong> doanh nghiệp
              </p>
            )}
          </div>

          <search className="mt-6 max-w-4xl">
            <form
              onSubmit={handleSearch}
              className="flex flex-col gap-2 rounded-[14px] border border-[#C5C8C4] bg-white p-1.5 shadow-sm sm:flex-row sm:items-center"
            >
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-[#59615D]"
                  aria-hidden="true"
                />
                <label htmlFor="home-keyword" className="visually-hidden">
                  Từ khóa tìm kiếm việc làm
                </label>
                <input
                  id="home-keyword"
                  type="search"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="Vị trí ứng tuyển, tên công ty, ngành nghề..."
                  className="min-h-[48px] w-full rounded-[8px] border border-transparent py-2.5 pr-3 pl-11 text-[15px] text-[#141715] placeholder:text-[#666E6A]"
                />
              </div>

              <div className="hidden h-7 w-px bg-[var(--color-border)] sm:block" aria-hidden="true" />

              <div className="relative sm:w-56">
                <MapPin
                  className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#59615D]"
                  aria-hidden="true"
                />
                <label htmlFor="home-province" className="visually-hidden">
                  Tỉnh thành phố
                </label>
                <select
                  id="home-province"
                  value={provinceId}
                  onChange={(e) => setProvinceId(e.target.value)}
                  className="min-h-[48px] w-full rounded-[8px] border border-transparent bg-white py-2.5 pr-3 pl-9 text-sm text-[#141715]"
                >
                  <option value="">Tất cả địa điểm</option>
                  {provinces.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <Button type="submit" variant="accent" size="lg" className="sm:px-6">
                Tìm việc ngay
              </Button>
            </form>
          </search>

          {occupations.length > 0 && (
            <div className="mt-5 flex max-w-4xl flex-wrap items-center gap-2">
              {occupations.map((occ) => (
                <Link
                  key={occ.id}
                  to={`/jobs?occupationId=${occ.id}`}
                  className="rounded-[8px] border border-[#D4D7D3] bg-white px-3 py-1.5 text-xs font-medium text-[#434A46] transition-colors hover:border-[#0E6648] hover:text-[#0E6648]"
                >
                  {occ.name}
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-12 px-4 py-10 sm:px-6 lg:px-8">
        <section>
          <div className="mb-5 flex items-baseline justify-between gap-4">
            <h2 className="text-xl font-bold text-[#141715]">Việc làm mới nhất</h2>
            <Link
              to="/jobs"
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#0E6648] hover:underline"
            >
              Xem tất cả
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {loading ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <JobCardSkeleton key={i} />
              ))}
            </div>
          ) : jobs.length === 0 ? (
            <div className="rounded-[14px] border border-[var(--color-border)] bg-white p-8 text-center text-sm text-[#59615D]">
              Chưa có tin tuyển dụng nào hoặc máy chủ chưa khởi động.
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {jobs.map((job) => (
                <JobCard key={job.id} job={job} onToggleSave={handleToggleSave} />
              ))}
            </div>
          )}
        </section>

        <section>
          <div className="mb-5 flex items-baseline justify-between gap-4">
            <h2 className="text-xl font-bold text-[#141715]">Doanh nghiệp đang tuyển</h2>
            <Link
              to="/companies"
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#0E6648] hover:underline"
            >
              Xem tất cả
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {loading ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <CompanyCardSkeleton key={i} />
              ))}
            </div>
          ) : companies.length === 0 ? (
            <div className="rounded-[14px] border border-[var(--color-border)] bg-white p-8 text-center text-sm text-[#59615D]">
              Chưa có dữ liệu công ty.
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {companies.map((c) => (
                <CompanyCard key={c.id} company={c} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
