import { Inbox } from 'lucide-react';

export default function EmptyState({ title = 'Không có dữ liệu', description, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[14px] border border-dashed border-[#C5C8C4] bg-white px-6 py-12 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-[10px] bg-[#F0F0EC] text-[#59615D]">
        <Inbox className="h-6 w-6" aria-hidden="true" />
      </div>
      <h3 className="text-base font-semibold text-[#141715]">{title}</h3>
      {description && <p className="mt-1 max-w-md text-sm text-[#434A46]">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
