import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { savedApi } from '../../api';
import EmptyState from '../../components/EmptyState';
import JobCard from '../../components/JobCard';
import Pagination from '../../components/Pagination';
import { JobCardSkeleton } from '../../components/Skeleton';
import { extractApiError } from '../../utils/format';

export default function SavedJobsPage() {
  const [data, setData] = useState({ content: [], page: 0, totalPages: 0 });
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    savedApi
      .getSavedJobs({ page, size: 10 })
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

  const handleUnsave = async (job) => {
    try {
      await savedApi.unsaveJob(job.id);
      toast.success('Đã bỏ lưu việc làm');
      setData((prev) => ({
        ...prev,
        content: prev.content.filter((j) => j.id !== job.id),
      }));
    } catch (err) {
      toast.error(extractApiError(err).message);
    }
  };

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-[#141715]">Việc làm đã lưu</h1>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          <JobCardSkeleton />
          <JobCardSkeleton />
        </div>
      ) : data.content.length === 0 ? (
        <EmptyState
          title="Chưa có việc làm đã lưu"
          action={
            <Link
              to="/jobs"
              className="inline-block rounded-[8px] bg-[#0E6648] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0A5239]"
            >
              Khám phá việc làm
            </Link>
          }
        />
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            {data.content.map((job) => (
              <JobCard
                key={job.id}
                job={{ ...job, saved: true }}
                showStatus
                onToggleSave={handleUnsave}
              />
            ))}
          </div>
          <Pagination page={data.page} totalPages={data.totalPages} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
