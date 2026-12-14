import { HeartOff } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { savedApi } from '../../api';
import Button from '../../components/Button';
import CompanyCard from '../../components/CompanyCard';
import EmptyState from '../../components/EmptyState';
import Pagination from '../../components/Pagination';
import { CompanyCardSkeleton } from '../../components/Skeleton';
import { extractApiError } from '../../utils/format';

export default function FollowedCompaniesPage() {
  const [data, setData] = useState({ content: [], page: 0, totalPages: 0 });
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    savedApi
      .getFollowedCompanies({ page, size: 10 })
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
  }, [page]);

  const handleUnfollow = async (companyId) => {
    try {
      await savedApi.unfollowCompany(companyId);
      toast.success('Đã bỏ theo dõi công ty');
      setData((prev) => ({
        ...prev,
        content: prev.content.filter((c) => c.id !== companyId),
      }));
    } catch (err) {
      toast.error(extractApiError(err).message);
    }
  };

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-[#141715]">Công ty đang theo dõi</h1>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          <CompanyCardSkeleton />
          <CompanyCardSkeleton />
        </div>
      ) : data.content.length === 0 ? (
        <EmptyState
          title="Chưa theo dõi công ty nào"
          action={
            <Link
              to="/companies"
              className="inline-block rounded-[8px] bg-[#0E6648] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0A5239]"
            >
              Xem danh sách công ty
            </Link>
          }
        />
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            {data.content.map((c) => (
              <div key={c.id} className="space-y-2">
                <CompanyCard company={c} />
                <div className="flex justify-end">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => handleUnfollow(c.id)}
                  >
                    <HeartOff className="h-3.5 w-3.5" aria-hidden="true" />
                    Bỏ theo dõi
                  </Button>
                </div>
              </div>
            ))}
          </div>
          <Pagination page={data.page} totalPages={data.totalPages} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
