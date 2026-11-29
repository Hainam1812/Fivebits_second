import { canSelectCharacter } from '../../domain/characterUnlocks.js';
import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { Header } from './Header.js';
import { Sidebar } from './Sidebar.js';
import { BottomNav } from './BottomNav.js';
import { NotificationModal } from '../ui/NotificationModal.js';
import { CharacterSelectModal } from '../game/CharacterSelectModal.js';
import { useGame } from '../../store/GameContext.js';
import charactersData from '../../data/characters.json' with { type: 'json' };
import { DecorRoot, DecorScatterLayer } from '../../decor/DecorRoot.js';

interface AppShellProps {
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const location = useLocation();
  const { state } = useGame();
  const decorStageRef = useRef<HTMLDivElement>(null);

  useEffect(() => { window.scrollTo(0, 0); }, [location.pathname]);

  const isPlayArea = location.pathname.startsWith('/play');
  const hasNickname = Boolean(state.profile.nickname && state.profile.nickname.trim());

  // Check if character ID in profile is still in manifest
  const characters = Array.isArray(charactersData) ? charactersData : [];
  const charExists = canSelectCharacter(state, state.profile.characterId);

  // If visiting play area for the first time without nickname OR character in profile changed
  const [showOnboarding, setShowOnboarding] = useState(false);

  useEffect(() => {
    if (isPlayArea && (!hasNickname || !charExists)) {
      setShowOnboarding(true);
    }
  }, [isPlayArea, hasNickname, charExists]);

  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem('solo_levelling_sidebar_collapsed') === 'true';
  });

  const toggleSidebar = () => {
    setIsSidebarCollapsed(prev => {
      const next = !prev;
      try {
        localStorage.setItem('solo_levelling_sidebar_collapsed', String(next));
      } catch {}
      return next;
    });
  };

  return (
    <div className="app-shell min-h-screen bg-[#0C1020] text-[#F3EFE6] flex flex-col md:flex-row">
      <DecorRoot />

      {/* Desktop Sidebar (Collapsible) */}
      <Sidebar isCollapsed={isSidebarCollapsed} onToggleCollapse={toggleSidebar} />

      {/* Main Content Column */}
      <div className="app-main-column flex-1 flex flex-col min-w-0 min-h-screen pb-[calc(96px+env(safe-area-inset-bottom))] md:pb-8 transition-all duration-300">
        <Header isSidebarCollapsed={isSidebarCollapsed} onToggleSidebar={toggleSidebar} />

        <div ref={decorStageRef} className="relative flex-1 flex flex-col min-w-0">
          <DecorScatterLayer stageRef={decorStageRef} />
          <main className="decor-main-content flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8">
            {children}
          </main>
        </div>
      </div>


      {/* Mobile Bottom Navigation */}
      <BottomNav />

      {/* Notification Queue Modal (Level up, Achievements, etc.) */}
      <NotificationModal />

      {/* Character Select Onboarding Modal */}
      <CharacterSelectModal
        isOpen={showOnboarding}
        onClose={() => setShowOnboarding(false)}
        title={!charExists && hasNickname ? 'Bộ nhân vật đã thay đổi' : 'Chào Mừng Thợ Săn Mới'}
        subtitle={
          !charExists && hasNickname
            ? 'Bộ nhân vật đã được cập nhật. Hãy chọn lại bạn đồng hành, mọi tiến trình và XP của bạn vẫn được giữ nguyên vẹn!'
            : 'Hãy chọn bạn đồng hành và đặt danh xưng để bắt đầu hành trình Solo Leveling!'
        }
      />
    </div>
  );
};
