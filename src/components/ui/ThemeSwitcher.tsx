import React, { useEffect, useRef, useState } from 'react';
import { Palette, Check } from 'lucide-react';
import {
  THEMES,
  ThemeId,
  preloadAlternateThemeFonts,
  useTheme,
} from '../../theme/theme.js';

export interface ThemeSwitcherProps {
  variant: 'header' | 'sidebar';
  collapsed?: boolean;
}

export const ThemeSwitcher: React.FC<ThemeSwitcherProps> = ({
  variant,
  collapsed = false,
}) => {
  const [theme, setTheme] = useTheme();
  const [isOpen, setIsOpen] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const currentOption = THEMES.find(t => t.id === theme) || THEMES[0];

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handleSelect = (nextId: ThemeId, closePopover = false) => {
    setTheme(nextId);
    if (closePopover) {
      setIsOpen(false);
      triggerRef.current?.focus();
    }
  };

  const handleRadioKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
    closePopover = false
  ) => {
    const count = THEMES.length;
    if (
      e.key === 'ArrowRight' ||
      e.key === 'ArrowDown' ||
      e.key === 'ArrowLeft' ||
      e.key === 'ArrowUp'
    ) {
      e.preventDefault();
      const dir = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1;
      const nextIdx = (index + dir + count) % count;
      const nextTheme = THEMES[nextIdx].id;
      setTheme(nextTheme);
      optionRefs.current[nextIdx]?.focus();
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleSelect(THEMES[index].id, closePopover);
    }
  };

  const handlePreload = () => {
    preloadAlternateThemeFonts(theme);
  };

  if (variant === 'header') {
    return (
      <div
        ref={containerRef}
        className="relative"
        onMouseEnter={handlePreload}
        onFocus={handlePreload}
      >
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setIsOpen(prev => !prev)}
          className="theme-switcher-trigger inline-flex items-center justify-center w-11 h-11 rounded-[8px] bg-[#161B33] border-2 border-[#070A15] hover:border-[#E8C27A] hover:bg-[#1F2650] text-[#F3EFE6] shadow-[2px_3px_0_0_rgba(0,0,0,0.35)] transition-colors cursor-pointer"
          title={`Đổi giao diện (${currentOption.label})`}
          aria-label={`Đổi giao diện, hiện tại: ${currentOption.label}`}
          aria-haspopup="true"
          aria-expanded={isOpen}
        >
          <Palette className="theme-switcher-icon w-4 h-4 text-[#E8C27A]" aria-hidden="true" />
        </button>

        {isOpen && (
          <div
            className="theme-switcher-popover absolute right-0 mt-2 w-48 bg-[#161B33] border-[3px] border-[#070A15] rounded-[10px] shadow-[4px_6px_0_0_rgba(0,0,0,0.35)] p-1.5 z-50"
            role="radiogroup"
            aria-label="Giao diện"
          >
            <div className="px-2.5 py-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#9AA0BD] border-b-2 border-[#070A15] mb-1">
              Giao diện
            </div>
            <div className="flex flex-col gap-1">
              {THEMES.map((opt, idx) => {
                const isSelected = theme === opt.id;
                return (
                  <button
                    key={opt.id}
                    ref={el => {
                      optionRefs.current[idx] = el;
                    }}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    tabIndex={isSelected ? 0 : -1}
                    onClick={() => handleSelect(opt.id, true)}
                    onKeyDown={e => handleRadioKeyDown(e, idx, true)}
                    className={`theme-switcher-option w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-[6px] text-caption font-bold border-2 transition-colors cursor-pointer text-left ${
                      isSelected
                        ? 'bg-[#1F2650] text-[#F3EFE6] border-[#E8C27A]'
                        : 'text-[#9AA0BD] border-transparent hover:text-[#F3EFE6] hover:bg-[#1F2650]'
                    }`}
                  >
                    <span>{opt.label}</span>
                    {isSelected && (
                      <Check className="theme-switcher-check w-3.5 h-3.5 text-[#E8C27A] shrink-0" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  }

  // variant === 'sidebar'
  if (collapsed) {
    return (
      <div
        ref={containerRef}
        className="relative flex justify-center"
        onMouseEnter={handlePreload}
        onFocus={handlePreload}
      >
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setIsOpen(prev => !prev)}
          className="theme-switcher-trigger w-10 h-10 flex items-center justify-center rounded-[8px] text-[#9AA0BD] hover:text-[#F3EFE6] hover:bg-[#1F2650] border-2 border-transparent transition-colors cursor-pointer"
          title="Giao diện"
          aria-label={`Giao diện, hiện tại: ${currentOption.label}`}
          aria-haspopup="true"
          aria-expanded={isOpen}
        >
          <Palette className="theme-switcher-icon w-4 h-4 shrink-0" aria-hidden="true" />
        </button>

        {isOpen && (
          <div
            className="theme-switcher-popover absolute left-full ml-2 top-0 w-44 bg-[#161B33] border-[3px] border-[#070A15] rounded-[10px] shadow-[4px_6px_0_0_rgba(0,0,0,0.35)] p-1.5 z-50"
            role="radiogroup"
            aria-label="Giao diện"
          >
            <div className="px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#9AA0BD] border-b-2 border-[#070A15] mb-1">
              Giao diện
            </div>
            <div className="flex flex-col gap-1">
              {THEMES.map((opt, idx) => {
                const isSelected = theme === opt.id;
                return (
                  <button
                    key={opt.id}
                    ref={el => {
                      optionRefs.current[idx] = el;
                    }}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    tabIndex={isSelected ? 0 : -1}
                    onClick={() => handleSelect(opt.id, true)}
                    onKeyDown={e => handleRadioKeyDown(e, idx, true)}
                    className={`theme-switcher-option w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-[6px] text-caption font-bold border-2 transition-colors cursor-pointer text-left ${
                      isSelected
                        ? 'bg-[#1F2650] text-[#F3EFE6] border-[#E8C27A]'
                        : 'text-[#9AA0BD] border-transparent hover:text-[#F3EFE6] hover:bg-[#1F2650]'
                    }`}
                  >
                    <span>{opt.label}</span>
                    {isSelected && (
                      <Check className="theme-switcher-check w-3.5 h-3.5 text-[#E8C27A] shrink-0" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className="sidebar-theme-switcher px-3.5 py-2.5 rounded-[8px] border-2 border-transparent space-y-2"
      onMouseEnter={handlePreload}
      onFocus={handlePreload}
    >
      <div className="flex items-center justify-between gap-2 text-caption font-bold text-[#9AA0BD]">
        <span className="flex items-center gap-3 min-w-0">
          <Palette className="w-4 h-4 shrink-0 text-[#9AA0BD]" aria-hidden="true" />
          <span>Giao diện</span>
        </span>
        <span className="theme-switcher-badge text-[11px] font-bold text-[#E8C27A] shrink-0">
          {currentOption.label}
        </span>
      </div>

      <div
        role="radiogroup"
        aria-label="Giao diện"
        className="sidebar-theme-radiogroup grid grid-cols-2 gap-1 p-1 rounded-[8px] bg-[#070A15] border-2 border-[#070A15]"
      >
        {THEMES.map((opt, idx) => {
          const isSelected = theme === opt.id;
          return (
            <button
              key={opt.id}
              ref={el => {
                optionRefs.current[idx] = el;
              }}
              type="button"
              role="radio"
              aria-checked={isSelected}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => handleSelect(opt.id)}
              onKeyDown={e => handleRadioKeyDown(e, idx)}
              className={`theme-switcher-option min-h-[36px] px-2 py-1.5 rounded-[6px] text-xs font-bold border-2 transition-colors cursor-pointer text-center whitespace-nowrap ${
                isSelected
                  ? 'bg-[#1F2650] text-[#F3EFE6] border-[#E8C27A] shadow-[2px_3px_0_0_rgba(0,0,0,0.35)]'
                  : 'text-[#9AA0BD] border-transparent hover:text-[#F3EFE6] hover:bg-[#161B33]'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};
