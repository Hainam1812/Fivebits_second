import React from 'react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'cyan' | 'gold' | 'rose' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  isLoading?: boolean;
  icon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  isLoading = false,
  icon,
  children,
  className = '',
  disabled,
  ...props
}) => {
  const baseStyles =
    'inline-flex items-center justify-center font-bold rounded-[8px] select-none cursor-pointer focus-visible:outline-3 focus-visible:outline-[#62B6F7] focus-visible:outline-offset-2 disabled:opacity-100 disabled:bg-[#1F2650] disabled:text-[#9AA0BD] disabled:border-[#070A15] disabled:shadow-none disabled:cursor-not-allowed disabled:transform-none min-h-[44px] min-w-0 max-w-full whitespace-normal';

  const sizeStyles = {
    sm: 'text-caption px-3 py-1.5 gap-1.5',
    md: 'text-caption px-4 py-2 gap-1.5',
    lg: 'text-body px-5 py-2.5 gap-2',
  };

  const primaryGold =
    'bg-[#E8C27A] hover:bg-[#f0cf8e] text-[#070A15] border-[3px] border-[#070A15] shadow-[0_4px_0_0_#8F6F2C] font-extrabold';

  const variantStyles = {
    primary: primaryGold,
    cyan: primaryGold,
    gold: primaryGold,
    rose: primaryGold,
    secondary:
      'bg-transparent hover:bg-[#1F2650] text-[#F3EFE6] border-2 border-[#9AA0BD] hover:border-[#F3EFE6] shadow-[2px_3px_0_0_rgba(0,0,0,0.35)]',
    danger:
      'bg-[#FF8C6B] hover:bg-[#ffa085] text-[#070A15] border-[3px] border-[#070A15] shadow-[0_4px_0_0_#9F3E26] font-extrabold',
    ghost:
      'bg-transparent hover:bg-[#1F2650] text-[#F3EFE6] border-2 border-transparent hover:border-[#070A15]',
  };

  return (
    <button
      data-variant={variant}
      className={`ui-button ${baseStyles} ${sizeStyles[size]} ${variantStyles[variant]} ${
        fullWidth ? 'w-full' : ''
      } ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <svg className="animate-spin shrink-0 h-4 w-4 text-current" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
        </svg>
      ) : (
        icon && <span className="shrink-0">{icon}</span>
      )}
      <span className="ui-button-label">{children}</span>
    </button>
  );
};
