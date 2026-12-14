import {
  APPLICATION_STATUS_META,
  COMPANY_STATUS_META,
  JOB_STATUS_META,
  USER_STATUS_META,
} from '../constants/enums';

const MAP_BY_TYPE = {
  application: APPLICATION_STATUS_META,
  job: JOB_STATUS_META,
  company: COMPANY_STATUS_META,
  user: USER_STATUS_META,
};

export default function StatusBadge({ type = 'application', status }) {
  const meta = MAP_BY_TYPE[type]?.[status] || {
    label: status || '—',
    dotClass: 'bg-[#59615D]',
    className: 'bg-[#F0F0EC] text-[#434A46] border-[#D4D7D3]',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-[6px] border px-2 py-0.5 text-xs font-medium whitespace-nowrap ${meta.className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} aria-hidden="true" />
      {meta.label}
    </span>
  );
}
