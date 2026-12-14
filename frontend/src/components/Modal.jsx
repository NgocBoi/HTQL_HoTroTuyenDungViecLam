import { X } from 'lucide-react';
import { useEffect, useId, useRef } from 'react';

export default function Modal({
  open,
  onClose,
  title,
  size = 'md',
  closeOnBackdrop = true,
  children,
}) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const pressedOutsideRef = useRef(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const isOutside = (e, dialog) => {
    const rect = dialog.getBoundingClientRect();
    return (
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom
    );
  };

  const sizeClass =
    size === 'lg' ? 'w-full max-w-2xl' : size === 'sm' ? 'w-full max-w-md' : 'w-full max-w-lg';

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={() => {
        if (dialogRef.current) {
          dialogRef.current.returnValue = '';
        }
        onClose?.();
      }}
      onPointerDown={(e) => {
        if (closeOnBackdrop && dialogRef.current) {
          pressedOutsideRef.current = isOutside(e, dialogRef.current);
        }
      }}
      onPointerUp={(e) => {
        if (
          closeOnBackdrop &&
          dialogRef.current &&
          pressedOutsideRef.current &&
          isOutside(e, dialogRef.current)
        ) {
          onClose?.();
        }
        pressedOutsideRef.current = false;
      }}
      className={`${sizeClass} rounded-[16px] shadow-xl`}
    >
      <div className="flex flex-col overflow-hidden rounded-[16px] border border-[var(--color-border)] bg-white">
        <div className="flex items-center justify-between border-b border-[var(--color-border)] px-6 py-4">
          <h1 id={titleId} className="text-lg font-semibold text-[#141715]">
            {title}
          </h1>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại"
            className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] text-[#59615D] hover:bg-[#F0F0EC] hover:text-[#141715] cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        <div className="max-h-[75dvh] overflow-y-auto px-6 py-5">{children}</div>
      </div>
    </dialog>
  );
}
