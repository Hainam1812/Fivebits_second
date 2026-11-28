import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Compass, UserRound } from 'lucide-react';
import { useGame } from '../../store/GameContext.js';
import { selectDailyQuestsStatus } from '../../store/selectors.js';

export const BottomNav: React.FC = () => {
  const { state, now } = useGame();
  const dailyStatus = selectDailyQuestsStatus(state, now);
  const uncompletedDailies = dailyStatus.totalCount - dailyStatus.completedCount;

  const navItems = [
    { to: '/play', label: 'Tổng quan', icon: LayoutDashboard, exact: true },
    { to: '/play/quests', label: 'Nhiệm vụ', icon: Compass, badge: uncompletedDailies > 0 ? uncompletedDailies : undefined },
    { to: '/play/wardrobe', label: 'Nhân vật', icon: UserRound },
  ];

  return (
    <nav
      className="mobile-bottom-nav md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0A0E1B] border-t-[3px] border-[#070A15] px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
      aria-label="Điều hướng chính di động"
    >
      <div className="flex items-center justify-around h-[68px]">
        {navItems.map(item => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.exact}
              className={({ isActive }) =>
                `relative flex flex-col items-center justify-center w-full h-full py-1 min-w-0 min-h-[48px] select-none rounded-[8px] border-2 transition-colors ${
                  isActive
                    ? 'text-[#E8C27A] bg-[#1F2650] border-[#E8C27A] font-extrabold'
                    : 'text-[#9AA0BD] border-transparent hover:text-[#F3EFE6]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div className="relative">
                    <Icon className={`w-5 h-5 ${isActive ? 'text-[#E8C27A]' : ''}`} />
                    {item.badge !== undefined && (
                      <span className="absolute -top-1.5 -right-2.5 px-1.5 py-0.5 rounded-[4px] bg-[#FF8C6B] border border-[#070A15] text-[10px] font-bold text-[#070A15] font-num">
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <span className="text-xs mt-1 font-bold tracking-tight">
                    {item.label}
                  </span>
                </>
              )}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
};
