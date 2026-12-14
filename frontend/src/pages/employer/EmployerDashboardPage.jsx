import { AlertTriangle, Briefcase, ClipboardList, Clock, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { companyApi, jobApi } from '../../api';
import { StatCardSkeleton } from '../../components/Skeleton';
import StatusBadge from '../../components/StatusBadge';
import { extractApiError } from '../../utils/format';

export default function EmployerDashboardPage() {
  const [stats, setStats] = useState(null);
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      jobApi.getEmployerDashboard().catch(() => null),
      companyApi.getMyCompany().catch((err) => {
        if (err?.response?.status === 404) return null;
        throw err;
      }),
    ])
      .then(([dash, comp]) => {
        setStats(dash);
        setCompany(comp);
      })
      .catch((err) => toast.error(extractApiError(err).message))
      .finally(() => setLoading(false));
  }, []);

  const cards = [
    { label: 'Tin đang tuyển', value: stats?.openJobs ?? 0, icon: Briefcase },
    { label: 'Tổng số tin đã tạo', value: stats?.totalJobs ?? 0, icon: Briefcase },
    { label: 'Tổng hồ sơ ứng tuyển', value: stats?.totalApplications ?? 0, icon: ClipboardList },
    { label: 'Hồ sơ chờ xử lý', value: stats?.pendingApplications ?? 0, icon: Clock },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-[#141715]">Tổng quan nhà tuyển dụng</h1>
        {company?.status === 'ACTIVE' && (
          <Link
            to="/employer/jobs/new"
            className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#D95B26] px-4 py-2 text-sm font-semibold text-white hover:bg-[#BC4B1B]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Đăng tin mới
          </Link>
        )}
      </div>

      {loading ? (
        <StatCardSkeleton count={4} />
      ) : (
        <>
          {!company && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
                <span>
                  Bạn chưa tạo hồ sơ công ty. Hãy tạo hồ sơ công ty trước khi đăng tin tuyển dụng.
                </span>
              </div>
              <Link
                to="/employer/company"
                className="rounded-[8px] bg-amber-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-amber-800"
              >
                Tạo hồ sơ công ty
              </Link>
            </div>
          )}

          {company && company.status !== 'ACTIVE' && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
                <span>
                  Công ty <strong>{company.name}</strong> đang ở trạng thái{' '}
                  <StatusBadge type="company" status={company.status} />. Bạn chỉ có thể đăng tin
                  khi được Admin duyệt hoạt động.
                </span>
              </div>
              <Link to="/employer/company" className="text-xs font-semibold text-amber-900 underline">
                Xem hồ sơ công ty
              </Link>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {cards.map((c) => (
              <div
                key={c.label}
                className="rounded-[14px] border border-[var(--color-border)] bg-white p-5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-[#59615D]">{c.label}</span>
                  <c.icon className="h-4.5 w-4.5 text-[#0E6648]" aria-hidden="true" />
                </div>
                <p className="mt-3 text-3xl font-bold text-[#141715] tabular-nums">{c.value}</p>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
