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
  const isPopover = variant === 'header' || collapsed;

  const currentOption = THEMES.find(t => t.id === theme) || THEMES[0];

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (e: PointerEvent) => {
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

    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !isPopover) return;
    const rafId = window.requestAnimationFrame(() => {
      const activeIdx = THEMES.findIndex(t => t.id === theme);
      const target = optionRefs.current[activeIdx >= 0 ? activeIdx : 0];
      target?.focus();
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [isOpen, isPopover, theme]);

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
          className="theme-switcher-trigger inline-flex items-center justify-center w-11 h-11 transition-colors cursor-pointer"
          title={`Đổi giao diện (${currentOption.label})`}
          aria-label={`Đổi giao diện, hiện tại: ${currentOption.label}`}
          aria-haspopup="true"
          aria-expanded={isOpen}
        >
          <Palette className="theme-switcher-icon w-4 h-4" aria-hidden="true" />
        </button>

        {isOpen && (
          <div
            className="theme-switcher-popover absolute right-0 mt-2 w-48 p-1.5 z-50"
            role="radiogroup"
            aria-label="Giao diện"
          >
            <div className="theme-switcher-popover-header px-2.5 py-1.5 text-[11px] font-extrabold uppercase tracking-wider mb-1">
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
                    className="theme-switcher-option w-full flex items-center justify-between gap-2 px-2.5 py-2 text-caption font-bold transition-colors cursor-pointer text-left"
                  >
                    <span>{opt.label}</span>
                    {isSelected && (
                      <Check className="theme-switcher-check w-3.5 h-3.5 shrink-0" aria-hidden="true" />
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
          className="theme-switcher-trigger theme-switcher-trigger-collapsed w-10 h-10 flex items-center justify-center transition-colors cursor-pointer"
          title="Giao diện"
          aria-label={`Giao diện, hiện tại: ${currentOption.label}`}
          aria-haspopup="true"
          aria-expanded={isOpen}
        >
          <Palette className="theme-switcher-icon w-4 h-4 shrink-0" aria-hidden="true" />
        </button>

        {isOpen && (
          <div
            className="theme-switcher-popover absolute left-full ml-2 top-0 w-44 p-1.5 z-50"
            role="radiogroup"
            aria-label="Giao diện"
          >
            <div className="theme-switcher-popover-header px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wider mb-1">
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
                    className="theme-switcher-option w-full flex items-center justify-between gap-2 px-2.5 py-2 text-caption font-bold transition-colors cursor-pointer text-left"
                  >
                    <span>{opt.label}</span>
                    {isSelected && (
                      <Check className="theme-switcher-check w-3.5 h-3.5 shrink-0" aria-hidden="true" />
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
      className="sidebar-theme-switcher px-3.5 py-2.5 space-y-2"
      onMouseEnter={handlePreload}
      onFocus={handlePreload}
    >
      <div className="sidebar-theme-header flex items-center justify-between gap-2 text-caption font-bold">
        <span className="flex items-center gap-3 min-w-0">
          <Palette className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Giao diện</span>
        </span>
        <span className="theme-switcher-badge text-[11px] font-bold shrink-0">
          {currentOption.label}
        </span>
      </div>

      <div
        role="radiogroup"
        aria-label="Giao diện"
        className="sidebar-theme-radiogroup grid grid-cols-2 gap-1 p-1"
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
              className="theme-switcher-option min-h-[36px] px-2 py-1.5 text-xs font-bold transition-colors cursor-pointer text-center whitespace-nowrap"
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};
