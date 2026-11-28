import React from 'react';
import { getCategorySlug } from '../../domain/themeColors.js';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'surface' | 'elevated' | 'glow' | 'gold' | 'interactive';
  category?: string;
  children: React.ReactNode;
}

export const Card: React.FC<CardProps> = ({
  variant = 'surface',
  category,
  children,
  className = '',
  ...props
}) => {
  const baseStyles = 'ui-card pixel-frame relative min-w-0';

  const variantStyles = {
    surface: 'bg-[#161B33]',
    elevated: 'bg-[#1F2650]',
    glow: 'bg-[#161B33] border-[#62B6F7]',
    gold: 'bg-[#161B33] border-[#E8C27A]',
    interactive: 'bg-[#161B33] hover:border-[#E8C27A] cursor-pointer',
  };

  const dataCategory =
    (props as Record<string, string | undefined>)['data-category'] ??
    (category ? getCategorySlug(category) : undefined);

  return (
    <div
      data-surface={variant}
      data-category={dataCategory}
      className={`${baseStyles} ${variantStyles[variant]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
