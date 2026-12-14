import { Loader2 } from 'lucide-react';

const VARIANTS = {
  primary: 'bg-[#0E6648] text-white hover:bg-[#0A5239] disabled:bg-[#82B5A3]',
  accent: 'bg-[#D95B26] text-white hover:bg-[#BC4B1B] shadow-xs disabled:bg-[#E7A285]',
  secondary:
    'bg-white text-[#141715] border border-[#C5C8C4] hover:bg-[#F0F0EC] disabled:opacity-50',
  danger: 'bg-rose-700 text-white hover:bg-rose-800 disabled:bg-rose-300',
  ghost: 'text-[#434A46] hover:bg-[#F0F0EC] hover:text-[#141715] disabled:opacity-50',
  outlineEmerald:
    'bg-white text-[#0E6648] border border-[#0E6648] hover:bg-[#E9F4EF] disabled:opacity-50',
};

const SIZES = {
  sm: 'px-3 py-1.5 text-sm min-h-[36px]',
  md: 'px-4 py-2 text-sm min-h-[42px]',
  lg: 'px-5 py-2.5 text-[15px] min-h-[48px]',
};

export default function Button({
  type = 'button',
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  children,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-[8px] font-semibold transition-all duration-150 active:scale-[0.985] cursor-pointer disabled:cursor-not-allowed disabled:active:scale-100 ${
        VARIANTS[variant] || VARIANTS.primary
      } ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}
