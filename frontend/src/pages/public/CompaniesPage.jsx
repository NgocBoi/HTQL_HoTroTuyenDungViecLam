import { Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useSearchParams } from 'react-router-dom';
import { catalogApi, companyApi } from '../../api';
import Button from '../../components/Button';
import CompanyCard from '../../components/CompanyCard';
import EmptyState from '../../components/EmptyState';
import Pagination from '../../components/Pagination';
import { CompanyCardSkeleton } from '../../components/Skeleton';
import { extractApiError } from '../../utils/format';

export default function CompaniesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [provinces, setProvinces] = useState([]);
  const [data, setData] = useState({ content: [], page: 0, totalElements: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);

  const keyword = searchParams.get('keyword') || '';
  const provinceId = searchParams.get('provinceId') || '';
  const page = Number(searchParams.get('page') || 0);
  const [keywordInput, setKeywordInput] = useState(keyword);

  useEffect(() => {
    catalogApi.getProvinces().then((res) => setProvinces(res || [])).catch(() => {});
  }, []);

  useEffect(() => {
    let cancelled = false;
    companyApi
      .list({
        keyword: keyword || undefined,
        provinceId: provinceId || undefined,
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
  }, [keyword, provinceId, page]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.set('page', '0');
    setSearchParams(next);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    updateParam('keyword', keywordInput.trim());
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="mb-5 text-2xl font-bold text-[#141715]">Doanh nghiệp đang tuyển dụng</h1>

      <search className="mb-6">
        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-2 rounded-[14px] border border-[#C5C8C4] bg-white p-1.5 shadow-xs sm:flex-row sm:items-center"
        >
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#59615D]"
              aria-hidden="true"
            />
            <label htmlFor="comp-keyword" className="visually-hidden">
              Tìm tên công ty
            </label>
            <input
              id="comp-keyword"
              type="search"
              value={keywordInput}
              onChange={(e) => setKeywordInput(e.target.value)}
              placeholder="Nhập tên công ty..."
              className="min-h-[44px] w-full rounded-[8px] border border-transparent py-2 pr-3 pl-10 text-sm text-[#141715] placeholder:text-[#666E6A]"
            />
          </div>

          <div className="hidden h-6 w-px bg-[var(--color-border)] sm:block" aria-hidden="true" />

          <div className="sm:w-56">
            <label htmlFor="comp-province" className="visually-hidden">
              Tỉnh thành phố
            </label>
            <select
              id="comp-province"
              value={provinceId}
              onChange={(e) => updateParam('provinceId', e.target.value)}
              className="min-h-[44px] w-full rounded-[8px] border border-transparent bg-white px-3 py-2 text-sm text-[#141715]"
            >
              <option value="">Tất cả tỉnh/thành</option>
              {provinces.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <Button type="submit" variant="accent">
            Tìm kiếm
          </Button>
        </form>
      </search>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <CompanyCardSkeleton key={i} />
          ))}
        </div>
      ) : data.content.length === 0 ? (
        <EmptyState title="Không tìm thấy công ty nào" />
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {data.content.map((c) => (
              <CompanyCard key={c.id} company={c} />
            ))}
          </div>
          <Pagination
            page={data.page}
            totalPages={data.totalPages}
            onPageChange={(p) => updateParam('page', String(p))}
          />
        </>
      )}
    </div>
  );
}
