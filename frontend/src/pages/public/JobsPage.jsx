import { RotateCcw, Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { catalogApi, jobApi, savedApi } from '../../api';
import Button from '../../components/Button';
import EmptyState from '../../components/EmptyState';
import JobCard from '../../components/JobCard';
import Pagination from '../../components/Pagination';
import Select from '../../components/Select';
import { JobCardSkeleton } from '../../components/Skeleton';
import { EMPLOYMENT_TYPE_LABELS, EXPERIENCE_LABELS, SALARY_PRESETS } from '../../constants/enums';
import { useAuth } from '../../context/useAuth';
import { extractApiError } from '../../utils/format';

export default function JobsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const [provinces, setProvinces] = useState([]);
  const [occupations, setOccupations] = useState([]);
  const [data, setData] = useState({ content: [], page: 0, totalElements: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);

  const keyword = searchParams.get('keyword') || '';
  const provinceId = searchParams.get('provinceId') || '';
  const occupationId = searchParams.get('occupationId') || '';
  const salaryPreset = searchParams.get('salary') || '';
  const experience = searchParams.get('experience') || '';
  const employmentType = searchParams.get('employmentType') || '';
  const sort = searchParams.get('sort') || 'newest';
  const page = Number(searchParams.get('page') || 0);

  const [prevKeyword, setPrevKeyword] = useState(keyword);
  const [keywordInput, setKeywordInput] = useState(keyword);
  if (keyword !== prevKeyword) {
    setPrevKeyword(keyword);
    setKeywordInput(keyword);
  }

  useEffect(() => {
    Promise.all([catalogApi.getProvinces(), catalogApi.getOccupations()])
      .then(([p, o]) => {
        setProvinces(p || []);
        setOccupations(o || []);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    let cancelled = false;
    const preset = SALARY_PRESETS.find((s) => s.value === salaryPreset);
    jobApi
      .search({
        keyword: keyword || undefined,
        provinceId: provinceId || undefined,
        occupationId: occupationId || undefined,
        salaryMin: preset?.min,
        salaryMax: preset?.max,
        experience: experience || undefined,
        employmentType: employmentType || undefined,
        sort,
        page,
        size: 12,
      })
      .then((res) => {
        if (!cancelled) setData(res || { content: [], page: 0, totalElements: 0, totalPages: 0 });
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
  }, [keyword, provinceId, occupationId, salaryPreset, experience, employmentType, sort, page]);

  const updateFilter = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    if (key !== 'page') {
      next.set('page', '0');
    }
    setSearchParams(next);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateFilter('keyword', keywordInput.trim());
  };

  const resetFilters = () => {
    setKeywordInput('');
    setSearchParams({});
  };

  const handleToggleSave = async (job) => {
    if (!isAuthenticated) {
      navigate(`/login?redirect=${encodeURIComponent(`/jobs?${searchParams.toString()}`)}`);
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
      setData((prev) => ({
        ...prev,
        content: prev.content.map((j) => (j.id === job.id ? { ...j, saved: !job.saved } : j)),
      }));
    } catch (err) {
      toast.error(extractApiError(err).message);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="mb-5 text-2xl font-bold text-[#141715]">Việc làm đang tuyển</h1>

      <search className="mb-7">
        <form
          onSubmit={handleSearchSubmit}
          className="flex flex-col gap-2 rounded-[14px] border border-[#C5C8C4] bg-white p-1.5 shadow-xs sm:flex-row sm:items-center"
        >
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#59615D]"
              aria-hidden="true"
            />
            <label htmlFor="jobs-keyword" className="visually-hidden">
              Từ khóa tìm kiếm
            </label>
            <input
              id="jobs-keyword"
              type="search"
              value={keywordInput}
              onChange={(e) => setKeywordInput(e.target.value)}
              placeholder="Nhập tên vị trí, công ty hoặc ngành nghề..."
              className="min-h-[44px] w-full rounded-[8px] border border-transparent py-2 pr-3 pl-10 text-sm text-[#141715] placeholder:text-[#666E6A]"
            />
          </div>
          <Button type="submit" variant="accent">
            Tìm kiếm
          </Button>
        </form>
      </search>

      <div className="flex flex-col gap-8 lg:flex-row">
        <aside className="w-full shrink-0 lg:w-72">
          <div className="rounded-[14px] border border-[var(--color-border)] bg-white p-4">
            <div className="mb-4 flex items-center justify-between border-b border-[var(--color-border)] pb-3">
              <span className="text-sm font-semibold text-[#141715]">Bộ lọc</span>
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#59615D] hover:text-[#0E6648] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Đặt lại
              </button>
            </div>

            <div className="space-y-4">
              <Select
                label="Tỉnh / Thành phố"
                value={provinceId}
                onChange={(e) => updateFilter('provinceId', e.target.value)}
                placeholder="Tất cả địa điểm"
                options={provinces.map((p) => ({ value: p.id, label: p.name }))}
              />

              <Select
                label="Ngành nghề"
                value={occupationId}
                onChange={(e) => updateFilter('occupationId', e.target.value)}
                placeholder="Tất cả ngành nghề"
                options={occupations.map((o) => ({ value: o.id, label: o.name }))}
              />

              <Select
                label="Mức lương"
                value={salaryPreset}
                onChange={(e) => updateFilter('salary', e.target.value)}
                options={SALARY_PRESETS.map((s) => ({ value: s.value, label: s.label }))}
              />

              <Select
                label="Kinh nghiệm"
                value={experience}
                onChange={(e) => updateFilter('experience', e.target.value)}
                placeholder="Tất cả kinh nghiệm"
                options={Object.entries(EXPERIENCE_LABELS).map(([value, label]) => ({
                  value,
                  label,
                }))}
              />

              <Select
                label="Hình thức làm việc"
                value={employmentType}
                onChange={(e) => updateFilter('employmentType', e.target.value)}
                placeholder="Tất cả hình thức"
                options={Object.entries(EMPLOYMENT_TYPE_LABELS).map(([value, label]) => ({
                  value,
                  label,
                }))}
              />
            </div>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-[var(--color-border)] bg-white px-4 py-3">
            <p className="text-sm text-[#434A46] tabular-nums">
              <strong className="font-semibold text-[#141715]">{data.totalElements}</strong> việc làm phù hợp
            </p>
            <div className="flex items-center gap-2">
              <label htmlFor="jobs-sort" className="text-xs font-medium text-[#59615D]">
                Sắp xếp:
              </label>
              <select
                id="jobs-sort"
                value={sort}
                onChange={(e) => updateFilter('sort', e.target.value)}
                className="rounded-[8px] border border-[#C5C8C4] bg-white px-2.5 py-1.5 text-sm text-[#141715]"
              >
                <option value="newest">Mới nhất</option>
                <option value="salary_desc">Lương cao nhất</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="grid gap-4 md:grid-cols-2">
              {Array.from({ length: 6 }).map((_, i) => (
                <JobCardSkeleton key={i} />
              ))}
            </div>
          ) : data.content.length === 0 ? (
            <EmptyState
              title="Không tìm thấy việc làm phù hợp"
              description="Thử thay đổi từ khóa hoặc xóa bớt điều kiện lọc để xem nhiều kết quả hơn."
              action={
                <Button variant="secondary" onClick={resetFilters}>
                  Xóa bộ lọc
                </Button>
              }
            />
          ) : (
            <>
              <div className="grid gap-4 md:grid-cols-2">
                {data.content.map((job) => (
                  <JobCard key={job.id} job={job} onToggleSave={handleToggleSave} />
                ))}
              </div>
              <Pagination
                page={data.page}
                totalPages={data.totalPages}
                onPageChange={(nextPage) => updateFilter('page', String(nextPage))}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
