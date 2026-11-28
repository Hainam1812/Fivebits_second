import React from 'react';
import { BRAND } from '../../config/brand.js';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  showSlogan?: boolean;
  className?: string;
}

export const Logo: React.FC<LogoProps> = ({ size = 'md', showSlogan = false, className = '' }) => {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const logoSrc = `${base}/assets/aistudio/ava_231acbe6.png`;

  const imgSizes = {
    sm: 'h-11 sm:h-12 w-auto max-w-[140px]',
    md: 'h-14 lg:h-16 w-auto max-w-[168px]',
    lg: 'h-20 sm:h-24 w-auto max-w-[220px]',
  };

  return (
    <div className={`flex flex-col items-start gap-1 select-none ${className}`}>
      <img
        src={logoSrc}
        alt={BRAND.name}
        draggable={false}
        className={`${imgSizes[size]} object-contain shrink-0 pointer-events-none`}
      />
      {showSlogan && (
        <span className="text-[11px] text-[#9AA0BD] font-display font-semibold tracking-wider uppercase leading-tight">
          {BRAND.slogan}
        </span>
      )}
    </div>
  );
};
