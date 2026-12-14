import { useId } from 'react';

export default function Input({
  label,
  error,
  hint,
  required = false,
  id,
  className = '',
  ...props
}) {
  const autoId = useId();
  const inputId = id || autoId;
  const errorId = `${inputId}-error`;
  const hintId = `${inputId}-hint`;
  const describedBy =
    [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(' ') || undefined;

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={inputId} className="text-sm font-medium text-[#141715]">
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
      <input
        id={inputId}
        required={required}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy}
        className={`w-full rounded-[8px] border px-3 py-2 text-sm text-[#141715] placeholder:text-[#666E6A] transition-colors bg-white min-h-[42px] ${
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
