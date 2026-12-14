import { Loader2 } from 'lucide-react';

export default function Spinner({ size = 'md', label = 'Đang tải...' }) {
  const sizeClass =
    size === 'lg' ? 'h-8 w-8' : size === 'sm' ? 'h-4 w-4' : 'h-6 w-6';
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-6 text-slate-500" role="status">
      <Loader2 className={`${sizeClass} animate-spin text-emerald-600`} aria-hidden="true" />
      {label && <span className="text-sm">{label}</span>}
    </div>
  );
}
