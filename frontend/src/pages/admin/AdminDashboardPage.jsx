import { Briefcase, Building2, ClipboardList, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { adminApi } from '../../api';
import { SkeletonLine, StatCardSkeleton } from '../../components/Skeleton';
import { APPLICATION_STATUS_META } from '../../constants/enums';
import { extractApiError } from '../../utils/format';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi
      .statistics()
      .then((res) => setStats(res))
      .catch((err) => toast.error(extractApiError(err).message))
      .finally(() => setLoading(false));
  }, []);

  const cards = [
    {
      label: 'Tổng người dùng',
      value: stats?.totalUsers ?? 0,
      sub: `${stats?.candidates ?? 0} ứng viên · ${stats?.employers ?? 0} NTD · ${stats?.admins ?? 0} Admin`,
      icon: Users,
    },
    {
      label: 'Doanh nghiệp',
      value: stats?.totalCompanies ?? 0,
      sub: `${stats?.activeCompanies ?? 0} hoạt động · ${stats?.pendingCompanies ?? 0} chờ duyệt`,
      icon: Building2,
    },
    {
      label: 'Tin tuyển dụng',
      value: stats?.totalJobs ?? 0,
      sub: `${stats?.openJobs ?? 0} tin đang mở công khai`,
      icon: Briefcase,
    },
    {
      label: 'Hồ sơ ứng tuyển',
      value: stats?.totalApplications ?? 0,
      sub: 'Tổng số lượt nộp hồ sơ',
      icon: ClipboardList,
    },
  ];

  const byStatus = stats?.applicationsByStatus || {};
  const maxVal = Math.max(1, ...Object.values(byStatus));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[#141715]">Thống kê hệ thống</h1>

      {loading ? (
        <>
          <StatCardSkeleton count={4} />
          <div className="rounded-[14px] border border-[var(--color-border)] bg-white p-6 space-y-3">
            <SkeletonLine className="h-5 w-60" />
            <SkeletonLine className="h-3.5 w-full" />
            <SkeletonLine className="h-3.5 w-full" />
            <SkeletonLine className="h-3.5 w-full" />
          </div>
        </>
      ) : (
        <>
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
                <p className="mt-1 text-xs text-[#59615D] tabular-nums">{c.sub}</p>
              </div>
            ))}
          </div>

          <section className="rounded-[14px] border border-[var(--color-border)] bg-white p-6">
            <h2 className="mb-4 text-base font-bold text-[#141715]">
              Phân bố hồ sơ ứng tuyển theo trạng thái
            </h2>
            <div className="space-y-3">
              {Object.entries(APPLICATION_STATUS_META).map(([key, meta]) => {
                const count = byStatus[key] ?? 0;
                const pct = Math.round((count / maxVal) * 100);
                return (
                  <div key={key} className="grid grid-cols-12 items-center gap-3 text-sm">
                    <span className="col-span-4 font-medium text-[#434A46] sm:col-span-3">
                      {meta.label}
                    </span>
                    <div className="col-span-6 h-3 overflow-hidden rounded-full bg-[#F0F0EC] sm:col-span-8">
                      <div
                        className="h-full rounded-full bg-[#0E6648] transition-[width] duration-300 ease-out"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="col-span-2 text-right font-semibold text-[#141715] tabular-nums sm:col-span-1">
                      {count}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
