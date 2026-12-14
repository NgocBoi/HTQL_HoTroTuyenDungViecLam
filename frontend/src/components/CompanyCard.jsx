import { Briefcase, Building2, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { resolveAssetUrl } from '../api/client';

export default function CompanyCard({ company }) {
  const logoSrc = resolveAssetUrl(company.logoUrl);

  return (
    <article className="group flex flex-col justify-between rounded-[14px] border border-[var(--color-border)] bg-white p-4 transition-all duration-150 hover:border-[#0E6648]/40 hover:shadow-sm">
      <div className="flex items-start gap-3.5">
        <Link
          to={`/companies/${company.id}`}
          className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-[8px] border border-[var(--color-border)] bg-[#F7F7F4]"
          aria-label={company.name}
        >
          {logoSrc ? (
            <img src={logoSrc} alt={company.name} className="h-full w-full object-cover" />
          ) : (
            <Building2 className="h-6 w-6 text-[#59615D]" aria-hidden="true" />
          )}
        </Link>
        <div className="min-w-0 flex-1">
          <Link
            to={`/companies/${company.id}`}
            className="line-clamp-1 text-[15px] font-semibold text-[#141715] group-hover:text-[#0E6648]"
          >
            {company.name}
          </Link>
          {company.provinceName && (
            <p className="mt-0.5 flex items-center gap-1 text-xs text-[#59615D]">
              <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{company.provinceName}</span>
            </p>
          )}
          {company.description && (
            <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#434A46]">
              {company.description}
            </p>
          )}
        </div>
      </div>

      <div className="mt-3.5 flex items-center justify-between border-t border-[var(--color-border)] pt-2.5 text-xs">
        <span className="inline-flex items-center gap-1.5 font-semibold text-[#0E6648] tabular-nums">
          <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
          {company.openJobCount ?? 0} việc làm đang tuyển
        </span>
        <Link
          to={`/companies/${company.id}`}
          className="font-medium text-[#434A46] hover:text-[#0E6648]"
        >
          Xem trang
        </Link>
      </div>
    </article>
  );
}
