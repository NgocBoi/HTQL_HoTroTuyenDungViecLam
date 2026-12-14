import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useParams } from 'react-router-dom';
import { applicationApi, jobApi } from '../../api';
import EmptyState from '../../components/EmptyState';
import Input from '../../components/Input';
import Pagination from '../../components/Pagination';
import Select from '../../components/Select';
import { TableSkeleton } from '../../components/Skeleton';
import StatusBadge from '../../components/StatusBadge';
import { APPLICATION_STATUS_META } from '../../constants/enums';
import { extractApiError, formatDateTime } from '../../utils/format';

export default function EmployerApplicationsPage() {
  const { id: jobId } = useParams();
  const [jobTitle, setJobTitle] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [keyword, setKeyword] = useState('');
  const [page, setPage] = useState(0);
  const [data, setData] = useState({ content: [], page: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!jobId) return undefined;
    let cancelled = false;
    jobApi
      .getById(jobId)
      .then((j) => {
        if (!cancelled) setJobTitle(j.title);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [jobId]);

  useEffect(() => {
    let cancelled = false;
    const params = {
      status: statusFilter || undefined,
      keyword: keyword.trim() || undefined,
      page,
      size: 10,
    };
    const req = jobId
      ? applicationApi.getByJob(jobId, params)
      : applicationApi.getEmployerApplications(params);
    req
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
  }, [jobId, statusFilter, keyword, page]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-[#141715]">
          {jobId ? `Hồ sơ ứng tuyển: ${jobTitle || '...'}` : 'Hồ sơ ứng viên'}
        </h1>
        {jobId && (
          <Link to="/employer/jobs" className="text-sm font-medium text-[#0E6648] hover:underline">
            ← Tin tuyển dụng của tôi
          </Link>
        )}
      </div>

      <div className="flex flex-col gap-3 rounded-[12px] border border-[var(--color-border)] bg-white p-3 sm:flex-row">
        <div className="flex-1">
          <Input
            aria-label="Tìm theo tên hoặc email ứng viên"
            placeholder="Tìm theo tên hoặc email ứng viên..."
            value={keyword}
            onChange={(e) => {
              setKeyword(e.target.value);
              setPage(0);
            }}
          />
        </div>
        <div className="sm:w-52">
          <Select
            aria-label="Lọc trạng thái hồ sơ"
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
        <TableSkeleton columns={jobId ? 5 : 6} rows={6} />
      ) : data.content.length === 0 ? (
        <EmptyState title="Chưa có hồ sơ ứng tuyển nào" />
      ) : (
        <>
          <div className="overflow-hidden rounded-[12px] border border-[var(--color-border)] bg-white">
            <div tabIndex={0} role="region" aria-label="Bảng hồ sơ ứng viên" className="table-wrapper">
              <table className="text-left text-sm">
                <thead className="bg-[#F0F0EC] text-xs font-semibold text-[#434A46] uppercase">
                  <tr>
                    <th scope="col" className="px-4 py-3">Ứng viên</th>
                    {!jobId && <th scope="col" className="px-4 py-3">Vị trí ứng tuyển</th>}
                    <th scope="col" className="px-4 py-3">CV</th>
                    <th scope="col" className="px-4 py-3">Ngày nộp</th>
                    <th scope="col" className="px-4 py-3">Trạng thái</th>
                    <th scope="col" className="px-4 py-3 text-right">Chi tiết</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)]">
                  {data.content.map((app) => (
                    <tr key={app.id} className="hover:bg-[#F7F7F4]">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-[#141715]">{app.candidateName}</p>
                        <p className="text-xs text-[#59615D]">{app.candidateEmail}</p>
                      </td>
                      {!jobId && <td className="px-4 py-3 text-[#434A46]">{app.jobTitle}</td>}
                      <td className="px-4 py-3 text-[#434A46]">{app.cvName}</td>
                      <td className="px-4 py-3 whitespace-nowrap text-[#59615D] tabular-nums">
                        {formatDateTime(app.createdAt)}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge type="application" status={app.status} />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link
                          to={`/employer/applications/${app.id}`}
                          className="inline-block rounded-[8px] border border-[#0E6648] px-3 py-1.5 text-xs font-semibold text-[#0E6648] hover:bg-[#E9F4EF]"
                        >
                          Xem & xử lý
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <Pagination page={data.page} totalPages={data.totalPages} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
