import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Map,
  Compass,
  CalendarCheck2,
  Layers,
  Award,
  Shirt,
  User,
  Info,
  Mail,
  Flame,
  ChevronRight,
  PanelLeftClose,
} from 'lucide-react';
import { Logo } from '../ui/Logo.js';
import { CharacterStage } from '../game/CharacterStage.js';
import { useGame } from '../../store/GameContext.js';
import { selectLevelProgress, selectStreak } from '../../store/selectors.js';
import { isAsciiDisplay } from '../../domain/themeColors.js';
import { ThemeSwitcher } from '../ui/ThemeSwitcher.js';

export interface SidebarProps {
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isCollapsed = false, onToggleCollapse }) => {
  const { state, now } = useGame();
  const levelProg = selectLevelProgress(state);
  const streak = selectStreak(state, now);

  const mainLinks = [
    { to: '/play', label: 'Tổng quan', icon: LayoutDashboard, exact: true },
    { to: '/play/map', label: 'Campus Map & TKB', icon: Map },
    { to: '/play/quests', label: 'Quests', icon: Compass },
    { to: '/play/events', label: 'Events & Thi', icon: CalendarCheck2 },
    { to: '/packages', label: 'Quest Packages', icon: Layers },
    { to: '/play/wardrobe', label: 'Nhân vật', icon: Shirt },
    { to: '/play/achievements', label: 'Thành Tựu', icon: Award },
    { to: '/play/profile', label: 'Hồ Sơ', icon: User },
  ];

  const secondaryLinks = [
    { to: '/about', label: 'Về Dự Án', icon: Info },
    { to: '/contact', label: 'Liên Hệ & FAQ', icon: Mail },
  ];

  if (isCollapsed) {
    return null;
  }

  return (
    <aside className="hidden md:flex flex-col w-64 lg:w-72 bg-[#0A0E1B] border-r-[3px] border-[#070A15] shrink-0 h-screen sticky top-0 overflow-y-auto">
      {/* Brand Logo Header with Collapse Button */}
      <div className="p-4 border-b-2 border-[#070A15] flex items-center justify-between gap-2">
        <Link to="/" className="inline-block hover:opacity-90 transition-opacity min-w-0">
          <Logo size="md" showSlogan={true} />
        </Link>
        {onToggleCollapse && (
          <button
            type="button"
            onClick={onToggleCollapse}
            className="w-10 h-10 flex items-center justify-center text-[#F3EFE6] hover:text-[#E8C27A] bg-[#161B33] hover:bg-[#1F2650] rounded-[8px] border-2 border-[#070A15] shadow-[2px_3px_0_0_rgba(0,0,0,0.35)] transition-colors cursor-pointer shrink-0"
            title="Thu gọn thanh công cụ (Collapse)"
            aria-label="Thu gọn thanh công cụ"
          >
            <PanelLeftClose className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Main Navigation */}
      <nav className="flex-1 p-3.5 space-y-1" aria-label="Sidebar navigation">
        <div className="px-3 py-1.5 text-xs font-extrabold text-[#9AA0BD] uppercase tracking-widest">
          Khu Chơi Game
        </div>
        {mainLinks.map(item => {
          const Icon = item.icon;
          const labelFontClass = isAsciiDisplay(item.label) ? 'font-display font-bold' : 'font-body font-extrabold';
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.exact}
              className={({ isActive }) =>
                `sidebar-nav-link flex items-center gap-3 px-3.5 py-2.5 rounded-[8px] text-body transition-colors border-2 ${labelFontClass} ${
                  isActive
                    ? 'is-active bg-[#1F2650] text-[#F3EFE6] border-[#E8C27A] shadow-[2px_3px_0_0_rgba(0,0,0,0.35)]'
                    : 'text-[#9AA0BD] border-transparent hover:text-[#F3EFE6] hover:bg-[#1F2650]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-[#E8C27A]' : 'text-[#9AA0BD]'
                    }`}
                  />
                  <span className="flex-1 min-w-0 break-normal">{item.label}</span>
                  {isActive && <ChevronRight className="w-4 h-4 text-[#E8C27A]" />}
                </>
              )}
            </NavLink>
          );
        })}

        <div className="pt-4 px-3 py-1.5 text-xs font-extrabold text-[#9AA0BD] uppercase tracking-widest">
          Thông Tin
        </div>
        {secondaryLinks.map(item => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `sidebar-nav-link flex items-center gap-3 px-3.5 py-2 rounded-[8px] text-caption font-bold border-2 transition-colors ${
                  isActive
                    ? 'is-active text-[#F3EFE6] bg-[#1F2650] border-[#E8C27A]'
                    : 'text-[#9AA0BD] border-transparent hover:text-[#F3EFE6] hover:bg-[#1F2650]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#E8C27A]' : 'text-[#9AA0BD]'}`} />
                  <span>{item.label}</span>
                </>
              )}
            </NavLink>
          );
        })}

        {/* Theme Switcher at end of Thông Tin group, above bottom player card */}
        <ThemeSwitcher variant="sidebar" />
      </nav>

      {/* Mini Player Profile Card at Bottom */}
      <div className="p-3 border-t-2 border-[#070A15] bg-[#0A0E1B]">
        <Link
          to="/play/profile"
          className="flex items-center gap-2.5 p-2.5 rounded-[8px] bg-[#161B33] border-2 border-[#070A15] hover:border-[#E8C27A] shadow-[2px_3px_0_0_rgba(0,0,0,0.35)] transition-colors group overflow-hidden"
        >
          <div className="shrink-0 flex items-center justify-center">
            <CharacterStage size="xs" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-1">
              <span className="text-caption font-extrabold text-[#F3EFE6] min-w-0 break-normal group-hover:text-[#E8C27A] transition-colors">
                {state.profile.nickname || 'Tân Binh'}
              </span>
              <span className="text-[11px] font-bold text-[#E8C27A] font-num shrink-0">
                LV.{levelProg.level}
              </span>
            </div>

            {/* Segmented Progress Bar */}
            <div className="pixel-progress-track w-full h-3 mt-1.5" style={{ padding: '2px' }}>
              <div
                className="pixel-progress-fill"
                style={{
                  width: `${levelProg.progressPercent}%`,
                  ['--bar-fill' as string]: 'var(--green)',
                }}
              />
            </div>

            <div className="flex items-center justify-between text-[10px] text-[#9AA0BD] mt-1.5 font-num">
              <span className="min-w-0 break-normal">
                {levelProg.xpInCurrentLevel}/{levelProg.xpRequiredForNextLevel} XP
              </span>
              <span className="flex items-center text-[#E8C27A] shrink-0 ml-1">
                <Flame className="w-3 h-3 mr-0.5 text-[#E8C27A]" />
                {streak.currentStreak}d
              </span>
            </div>
          </div>
        </Link>
      </div>
    </aside>
  );
};
