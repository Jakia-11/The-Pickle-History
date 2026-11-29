import React from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'whatsapp' | 'ghost' | 'accent';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#4A2511] text-white hover:bg-[#381B0B] active:bg-[#301102] border border-transparent',
  secondary:
    'bg-transparent text-[#4A2511] border border-[#4A2511] hover:bg-[#4A2511]/5 active:bg-[#4A2511]/10',
  whatsapp:
    'bg-[#1E5E3A] text-white hover:bg-[#174B2E] active:bg-[#123D25] border border-transparent',
  ghost:
    'bg-transparent text-[#4A2511] hover:bg-[#F4EBD9] border border-transparent',
  accent:
    'bg-[#D99B26] text-[#301102] hover:bg-[#C68A1E] border border-transparent font-semibold',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-xs min-h-[36px]',
  md: 'px-5 py-2.5 text-sm min-h-[42px]',
  lg: 'px-6 py-3 text-base min-h-[48px]',
};

export function Button({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled,
  className = '',
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={`inline-flex items-center justify-center gap-2 rounded-sm font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...props}
    >
      {isLoading && (
        <span
          className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
          aria-hidden="true"
        />
      )}
      {children}
    </button>
  );
}
