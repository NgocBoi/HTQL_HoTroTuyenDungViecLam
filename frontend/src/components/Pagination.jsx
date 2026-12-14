import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ page = 0, totalPages = 0, onPageChange }) {
  if (!totalPages || totalPages <= 1) return null;

  const pages = [];
  const start = Math.max(0, page - 2);
  const end = Math.min(totalPages - 1, page + 2);
  for (let i = start; i <= end; i += 1) {
    pages.push(i);
  }

  return (
    <nav aria-label="Phân trang" className="mt-6 flex items-center justify-center gap-1.5 tabular-nums">
      <button
        type="button"
        disabled={page <= 0}
        onClick={() => onPageChange(page - 1)}
        aria-label="Trang trước"
        className="inline-flex h-9 min-w-[36px] items-center justify-center rounded-[8px] border border-[#C5C8C4] bg-white px-2 text-sm text-[#141715] hover:bg-[#F0F0EC] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
      >
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
      </button>

      {start > 0 && (
        <>
          <button
            type="button"
            onClick={() => onPageChange(0)}
            className="inline-flex h-9 min-w-[36px] items-center justify-center rounded-[8px] border border-[#C5C8C4] bg-white px-2.5 text-sm text-[#141715] hover:bg-[#F0F0EC] cursor-pointer"
          >
            1
          </button>
          {start > 1 && <span className="px-1 text-[#59615D]">…</span>}
        </>
      )}

      {pages.map((p) => (
        <button
          key={p}
          type="button"
          onClick={() => onPageChange(p)}
          aria-current={p === page ? 'page' : undefined}
          className={`inline-flex h-9 min-w-[36px] items-center justify-center rounded-[8px] border px-2.5 text-sm font-medium cursor-pointer ${
            p === page
              ? 'border-[#0E6648] bg-[#0E6648] text-white'
              : 'border-[#C5C8C4] bg-white text-[#141715] hover:bg-[#F0F0EC]'
          }`}
        >
          {p + 1}
        </button>
      ))}

      {end < totalPages - 1 && (
        <>
          {end < totalPages - 2 && <span className="px-1 text-[#59615D]">…</span>}
          <button
            type="button"
            onClick={() => onPageChange(totalPages - 1)}
            className="inline-flex h-9 min-w-[36px] items-center justify-center rounded-[8px] border border-[#C5C8C4] bg-white px-2.5 text-sm text-[#141715] hover:bg-[#F0F0EC] cursor-pointer"
          >
            {totalPages}
          </button>
        </>
      )}

      <button
        type="button"
        disabled={page >= totalPages - 1}
        onClick={() => onPageChange(page + 1)}
        aria-label="Trang sau"
        className="inline-flex h-9 min-w-[36px] items-center justify-center rounded-[8px] border border-[#C5C8C4] bg-white px-2 text-sm text-[#141715] hover:bg-[#F0F0EC] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
      >
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </nav>
  );
}
