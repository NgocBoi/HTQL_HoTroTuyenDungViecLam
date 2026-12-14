export function SkeletonLine({ className = 'h-4 w-full' }) {
  return <div aria-hidden="true" className={`skeleton rounded-[6px] ${className}`} />;
}

export function JobCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex flex-col justify-between rounded-[14px] border border-[var(--color-border)] bg-white p-4"
    >
      <div className="flex items-start gap-3.5">
        <div className="skeleton h-12 w-12 shrink-0 rounded-[8px]" />
        <div className="min-w-0 flex-1 space-y-2">
          <SkeletonLine className="h-4 w-4/5" />
          <SkeletonLine className="h-3.5 w-1/2" />
          <div className="flex gap-2 pt-1">
            <SkeletonLine className="h-4 w-24" />
            <SkeletonLine className="h-4 w-28" />
          </div>
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between border-t border-[var(--color-border)] pt-3">
        <SkeletonLine className="h-3 w-28" />
        <SkeletonLine className="h-3 w-20" />
      </div>
    </div>
  );
}

export function CompanyCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex flex-col justify-between rounded-[14px] border border-[var(--color-border)] bg-white p-4"
    >
      <div className="flex items-start gap-3.5">
        <div className="skeleton h-12 w-12 shrink-0 rounded-[8px]" />
        <div className="min-w-0 flex-1 space-y-2">
          <SkeletonLine className="h-4 w-2/3" />
          <SkeletonLine className="h-3.5 w-1/3" />
          <SkeletonLine className="h-3 w-full" />
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between border-t border-[var(--color-border)] pt-3">
        <SkeletonLine className="h-3 w-32" />
        <SkeletonLine className="h-3 w-16" />
      </div>
    </div>
  );
}

export function StatCardSkeleton({ count = 4 }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="rounded-[14px] border border-[var(--color-border)] bg-white p-5 space-y-3"
        >
          <SkeletonLine className="h-3.5 w-1/2" />
          <SkeletonLine className="h-8 w-20" />
          <SkeletonLine className="h-3 w-3/4" />
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ columns = 5, rows = 6 }) {
  return (
    <div
      aria-label="Đang tải dữ liệu"
      role="status"
      className="overflow-hidden rounded-[12px] border border-[var(--color-border)] bg-white"
    >
      <div className="border-b border-[var(--color-border)] bg-[var(--color-surface-subtle)] px-4 py-3">
        <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
          {Array.from({ length: columns }).map((_, idx) => (
            <SkeletonLine key={idx} className="h-3.5 w-2/3" />
          ))}
        </div>
      </div>
      <div className="divide-y divide-[var(--color-border)]">
        {Array.from({ length: rows }).map((_, rIdx) => (
          <div
            key={rIdx}
            className="grid items-center gap-4 px-4 py-3.5"
            style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
          >
            {Array.from({ length: columns }).map((_, cIdx) => (
              <SkeletonLine
                key={cIdx}
                className={cIdx === 0 ? 'h-4 w-4/5' : 'h-3.5 w-3/5'}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8" role="status" aria-label="Đang tải chi tiết">
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-[14px] border border-[var(--color-border)] bg-white p-6 space-y-4">
            <SkeletonLine className="h-4 w-28" />
            <SkeletonLine className="h-7 w-3/4" />
            <SkeletonLine className="h-4 w-1/3" />
            <div className="grid gap-3 pt-2 sm:grid-cols-3">
              <SkeletonLine className="h-16 w-full" />
              <SkeletonLine className="h-16 w-full" />
              <SkeletonLine className="h-16 w-full" />
            </div>
          </div>
          <div className="rounded-[14px] border border-[var(--color-border)] bg-white p-6 space-y-3">
            <SkeletonLine className="h-5 w-40" />
            <SkeletonLine className="h-4 w-full" />
            <SkeletonLine className="h-4 w-5/6" />
            <SkeletonLine className="h-4 w-4/6" />
          </div>
        </div>
        <div className="space-y-4">
          <div className="rounded-[14px] border border-[var(--color-border)] bg-white p-5 space-y-3">
            <SkeletonLine className="h-12 w-12 rounded-[8px]" />
            <SkeletonLine className="h-5 w-2/3" />
            <SkeletonLine className="h-9 w-full rounded-[8px]" />
          </div>
        </div>
      </div>
    </div>
  );
}
