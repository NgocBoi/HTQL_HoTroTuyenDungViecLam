import { useId } from 'react';

export default function Textarea({
  label,
  error,
  hint,
  required = false,
  id,
  rows = 4,
  className = '',
  ...props
}) {
  const autoId = useId();
  const textareaId = id || autoId;
  const errorId = `${textareaId}-error`;
  const hintId = `${textareaId}-hint`;
  const describedBy =
    [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(' ') || undefined;

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={textareaId} className="text-sm font-medium text-[#141715]">
          {label}{' '}
          {required && (
            <span className="text-rose-700" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      {hint && (
        <span id={hintId} className="text-xs text-[#59615D]">
          {hint}
        </span>
      )}
      <textarea
        id={textareaId}
        rows={rows}
        required={required}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy}
        className={`w-full rounded-[8px] border px-3 py-2 text-sm text-[#141715] placeholder:text-[#666E6A] bg-white transition-colors ${
          error
            ? 'border-rose-600 bg-rose-50/40'
            : 'border-[#C5C8C4] hover:border-[#8F9692]'
        } ${className}`}
        {...props}
      />
      {error && (
        <p id={errorId} role="alert" className="text-xs font-medium text-rose-700">
          {error}
        </p>
      )}
    </div>
  );
}
