import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useGame } from '../../store/GameContext.js';
import { selectLevelProgress, selectStreak } from '../../store/selectors.js';
import { Logo } from '../ui/Logo.js';
import { CharacterStage } from '../game/CharacterStage.js';
import { ShoppingBag, Flame, Share2, Award, Shirt, User, Menu, RotateCcw, PanelLeftOpen } from 'lucide-react';
import { ShareModal } from '../share/ShareModal.js';
import { ResetDataModal } from '../ui/ResetDataModal.js';
import { CharacterSelectModal } from '../game/CharacterSelectModal.js';
import { ThemeSwitcher } from '../ui/ThemeSwitcher.js';

export interface HeaderProps {
  isSidebarCollapsed?: boolean;
  onToggleSidebar?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ isSidebarCollapsed, onToggleSidebar }) => {
  const { state, now } = useGame();
  const levelProg = selectLevelProgress(state);
  const streak = selectStreak(state, now);

  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [isCharModalOpen, setIsCharModalOpen] = useState(false);

  const cartCount = state.cart.length;

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-[#0A0E1B] border-b-[3px] border-[#070A15] px-4 sm:px-6 py-2.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          {/* Logo & Sidebar toggle */}
          <div className="flex items-center gap-2.5 min-w-0">
            {onToggleSidebar && isSidebarCollapsed && (
              <button
                type="button"
                onClick={onToggleSidebar}
                className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] bg-[#161B33] hover:bg-[#1F2650] border-2 border-[#070A15] hover:border-[#E8C27A] text-[#F3EFE6] shadow-[2px_3px_0_0_rgba(0,0,0,0.35)] transition-colors cursor-pointer"
                title="Mở thanh công cụ bên trái (Expand Toolbar)"
                aria-label="Mở thanh công cụ"
              >
                <PanelLeftOpen className="w-4 h-4 text-[#E8C27A]" />
                <span className="text-caption font-bold font-display">Menu</span>
              </button>
            )}
            <Link to="/" className="flex items-center gap-2 select-none hover:opacity-90 transition-opacity min-w-0">
              <Logo size="sm" showSlogan={false} />
            </Link>
          </div>

          {/* Center / Right controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Streak Counter */}
            <div
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-[4px] border-2 text-xs font-bold font-num transition-colors ${
                streak.hasCompletedToday
                  ? 'bg-[#070A15] border-[#E8C27A] text-[#E8C27A]'
                  : streak.currentStreak > 0
                  ? 'bg-[#161B33] border-[#070A15] text-[#F3EFE6]'
                  : 'bg-[#161B33] border-[#070A15] text-[#8E93AD]'
              }`}
              title={`Streak hiện tại: ${streak.currentStreak} ngày liên tiếp (Kỷ lục: ${streak.longestStreak} ngày)`}
            >
              <Flame className={`w-3.5 h-3.5 ${streak.hasCompletedToday ? 'text-[#E8C27A]' : 'text-[#9AA0BD]'}`} />
              <span>{streak.currentStreak}</span>
            </div>

            {/* Cart Icon with Square Pixel Badge */}
            <Link
              to="/cart"
              className="relative w-11 h-11 rounded-[8px] bg-[#161B33] border-2 border-[#070A15] hover:border-[#E8C27A] hover:bg-[#1F2650] text-[#F3EFE6] shadow-[2px_3px_0_0_rgba(0,0,0,0.35)] transition-colors inline-flex items-center justify-center cursor-pointer"
              aria-label={`Giỏ hàng mở khóa (${cartCount} gói)`}
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-[4px] bg-[#FF8C6B] border-2 border-[#070A15] text-[#070A15] text-[10px] font-bold font-num flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* Share Modal Trigger */}
            <button
              type="button"
              onClick={() => setIsShareOpen(true)}
              className="hidden sm:inline-flex items-center justify-center w-11 h-11 rounded-[8px] bg-[#161B33] border-2 border-[#070A15] hover:border-[#E8C27A] hover:bg-[#1F2650] text-[#F3EFE6] shadow-[2px_3px_0_0_rgba(0,0,0,0.35)] transition-colors cursor-pointer"
              title="Chia sẻ & Quét mã QR"
              aria-label="Chia sẻ ứng dụng"
            >
              <Share2 className="w-4 h-4" />
            </button>

            {/* Theme Switcher (between Share and Avatar) */}
            <ThemeSwitcher variant="header" />

            {/* User Avatar & Menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsUserMenuOpen(prev => !prev)}
                className="inline-flex items-center justify-center gap-0 md:gap-2 p-0 md:p-1 md:pl-1.5 md:pr-2.5 w-11 h-11 md:w-auto md:h-auto rounded-[8px] bg-[#161B33] border-2 border-[#070A15] hover:border-[#E8C27A] shadow-[2px_3px_0_0_rgba(0,0,0,0.35)] transition-colors select-none cursor-pointer"
                aria-label="Menu điều hướng và cá nhân"
                aria-expanded={isUserMenuOpen}
              >
                <span className="hidden md:block"><CharacterStage size="mini" /></span>
                <Menu className="w-5 h-5 md:hidden text-[#F3EFE6]" />
                <div className="flex flex-col text-left leading-tight hidden xs:block">
                  <span className="text-[10px] text-[#E8C27A] uppercase font-bold font-num">
                    LV.{levelProg.level}
                  </span>
                  <span className="text-caption font-extrabold text-[#F3EFE6] max-w-[90px] min-w-0 break-normal">
                    {state.profile.nickname || 'Tân Binh'}
                  </span>
                </div>
              </button>

              {/* Dropdown Menu */}
              {isUserMenuOpen && (
                <div
                  className="mobile-more-menu absolute right-0 mt-2 w-56 bg-[#161B33] border-[3px] border-[#070A15] rounded-[10px] shadow-[4px_6px_0_0_rgba(0,0,0,0.35)] p-2 z-50 flex flex-col gap-1"
                  onClick={() => setIsUserMenuOpen(false)}
                >
                  <div className="px-3 py-2 border-b-2 border-[#070A15] mb-1">
                    <p className="text-caption font-extrabold text-[#F3EFE6] min-w-0 break-normal">
                      {state.profile.nickname || 'Tân Binh'}
                    </p>
                    <p className="text-xs text-[#E8C27A] font-bold mt-0.5">
                      <span className="font-num text-[10px]">LV.{levelProg.level}</span> • {levelProg.title}
                    </p>
                  </div>

                  <div className="md:hidden mobile-extra-links">
                    <Link to="/play/map">Bản đồ &amp; thời khóa biểu</Link>
                    <Link to="/play/events">Sự kiện &amp; lịch thi</Link>
                    <Link to="/packages">Gói nhiệm vụ</Link>
                    <Link to="/play/map?view=assignments">Quản lý bài tập</Link>
                    <Link to="/contact">Liên hệ &amp; FAQ</Link>
                  </div>

                  <Link
                    to="/play/profile"
                    className="flex items-center gap-2.5 px-3 py-2 text-caption font-bold text-[#F3EFE6] hover:bg-[#1F2650] rounded-[6px] transition-colors"
                  >
                    <User className="w-4 h-4 text-[#A99BFF]" />
                    <span>Hồ sơ người chơi</span>
                  </Link>

                  <Link
                    to="/play/wardrobe"
                    className="flex items-center gap-2.5 px-3 py-2 text-caption font-bold text-[#F3EFE6] hover:bg-[#1F2650] rounded-[6px] transition-colors"
                  >
                    <Shirt className="w-4 h-4 text-[#62B6F7]" />
                    <span>Nhân vật</span>
                  </Link>

                  <Link
                    to="/play/achievements"
                    className="flex items-center gap-2.5 px-3 py-2 text-caption font-bold text-[#F3EFE6] hover:bg-[#1F2650] rounded-[6px] transition-colors"
                  >
                    <Award className="w-4 h-4 text-[#E8C27A]" />
                    <span>Thành tựu (17)</span>
                  </Link>

                  <button
                    type="button"
                    onClick={() => setIsShareOpen(true)}
                    className="flex items-center gap-2.5 px-3 py-2 text-caption font-bold text-[#F3EFE6] hover:bg-[#1F2650] rounded-[6px] transition-colors w-full text-left sm:hidden"
                  >
                    <Share2 className="w-4 h-4 text-[#34D3A0]" />
                    <span>Chia sẻ & Mã QR</span>
                  </button>

                  <Link
                    to="/about"
                    className="flex items-center gap-2.5 px-3 py-2 text-caption font-bold text-[#9AA0BD] hover:text-[#F3EFE6] hover:bg-[#1F2650] rounded-[6px] transition-colors"
                  >
                    <span>Về dự án</span>
                  </Link>

                  <div className="pt-1 border-t-2 border-[#070A15] mt-1">
                    <button
                      type="button"
                      onClick={() => setIsResetModalOpen(true)}
                      className="flex items-center gap-2.5 px-3 py-2 text-caption font-bold text-[#FF8C6B] hover:bg-[#1F2650] rounded-[6px] transition-colors w-full text-left cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4 text-[#FF8C6B]" />
                      <span>Đặt lại dữ liệu</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Modals */}
      <ShareModal isOpen={isShareOpen} onClose={() => setIsShareOpen(false)} />
      <ResetDataModal
        isOpen={isResetModalOpen}
        onClose={() => setIsResetModalOpen(false)}
        onSuccess={() => setIsCharModalOpen(true)}
      />
      <CharacterSelectModal
        isOpen={isCharModalOpen}
        onClose={() => setIsCharModalOpen(false)}
        title="Bắt Đầu Hành Trình Mới"
        subtitle="Dữ liệu đã được làm mới thành công! Hãy chọn nhân vật và nhập biệt danh mới để bắt đầu."
      />
    </>
  );
};
