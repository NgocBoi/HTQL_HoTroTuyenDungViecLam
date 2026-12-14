import { Bookmark, Building2, Clock, MapPin } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { resolveAssetUrl } from '../api/client';
import { EMPLOYMENT_TYPE_LABELS } from '../constants/enums';
import { formatDate, formatSalary } from '../utils/format';
import StatusBadge from './StatusBadge';

export default function JobCard({ job, showStatus = false, onToggleSave }) {
  const logoSrc = resolveAssetUrl(job.companyLogoUrl);
  const [popping, setPopping] = useState(false);

  const handleSaveClick = () => {
    setPopping(true);
    setTimeout(() => setPopping(false), 240);
    onToggleSave?.(job);
  };

  return (
    <article className="group flex flex-col justify-between rounded-[14px] border border-[var(--color-border)] bg-white p-4 transition-all duration-150 hover:border-[#0E6648]/40 hover:shadow-sm">
      <div className="flex items-start gap-3.5">
        <Link
          to={`/companies/${job.companyId}`}
          className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-[8px] border border-[var(--color-border)] bg-[#F7F7F4]"
          aria-label={job.companyName}
        >
          {logoSrc ? (
            <img src={logoSrc} alt={job.companyName} className="h-full w-full object-cover" />
          ) : (
            <Building2 className="h-6 w-6 text-[#59615D]" aria-hidden="true" />
          )}
        </Link>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <Link
              to={`/jobs/${job.id}`}
              className="line-clamp-2 text-[15px] leading-snug font-semibold text-[#141715] group-hover:text-[#0E6648]"
            >
              {job.title}
            </Link>
            {onToggleSave && (
              <button
                type="button"
                onClick={handleSaveClick}
                aria-label={job.saved ? 'Bỏ lưu việc làm' : 'Lưu việc làm'}
                aria-pressed={Boolean(job.saved)}
                className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] border transition-colors cursor-pointer ${
                  job.saved
                    ? 'border-[#C6E3D6] bg-[#E9F4EF] text-[#0E6648]'
                    : 'border-[var(--color-border)] text-[#59615D] hover:border-[#0E6648]/40 hover:text-[#0E6648]'
                } ${popping ? 'animate-pop' : ''}`}
              >
                <Bookmark
                  className={`h-4 w-4 ${job.saved ? 'fill-current' : ''}`}
                  aria-hidden="true"
                />
              </button>
            )}
          </div>

          <Link
            to={`/companies/${job.companyId}`}
            className="mt-0.5 block truncate text-sm text-[#434A46] hover:text-[#0E6648]"
          >
            {job.companyName}
          </Link>

          <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
            <span className="font-semibold text-[#0E6648] tabular-nums">
              {formatSalary(job.salaryMin, job.salaryMax, job.salaryNegotiable)}
            </span>
            {job.provinceName && (
              <span className="inline-flex items-center gap-1 text-[#434A46]">
                <MapPin className="h-3.5 w-3.5 text-[#59615D]" aria-hidden="true" />
                {job.provinceName}
              </span>
            )}
            {job.employmentType && (
              <span className="text-[#59615D]">
                {EMPLOYMENT_TYPE_LABELS[job.employmentType] || job.employmentType}
              </span>
            )}
            {showStatus && <StatusBadge type="job" status={job.status} />}
          </div>
        </div>
      </div>

      <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-[var(--color-border)] pt-2.5 text-xs text-[#59615D]">
        <span className="truncate">{job.occupationName || 'Ngành nghề khác'}</span>
        <span className="inline-flex shrink-0 items-center gap-1 tabular-nums">
          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
          {formatDate(job.expiryDate)}
        </span>
      </div>
    </article>
  );
}
