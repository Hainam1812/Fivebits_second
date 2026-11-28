import characters from '../../data/characters.json' with { type: 'json' };
import React from 'react';
import { useGame } from '../../store/GameContext.js';
import { Button } from './Button.js';
import { Sparkles, Trophy, Award } from 'lucide-react';
import { ACHIEVEMENTS } from '../../data/achievements.js';

export const NotificationModal: React.FC = () => {
  const { currentNotification, dismissNotification } = useGame();

  if (!currentNotification) return null;

  const renderContent = () => {
    switch (currentNotification.type) {
      case 'characters_unlocked':
        return (
          <div className="text-center py-4 space-y-5 character-unlock-notice">
            <Sparkles className="w-10 h-10 text-[#E8C27A] mx-auto" />
            <h2 className="text-xl font-extrabold text-[#F3EFE6]">{currentNotification.title}</h2>
            <div className="flex items-center justify-center gap-4">
              {characters.filter(c => currentNotification.characterIds?.includes(c.id)).map(c => (
                <div key={c.id} className="rounded-[8px] bg-[#1F2650] border-2 border-[#E8C27A] p-3">
                  <img src={`${import.meta.env.BASE_URL}${c.idle.src}`} alt={c.displayName} className="w-20 h-24 object-contain pixelated" />
                  <p className="text-body font-bold text-[#F3EFE6] mt-2">{c.displayName}</p>
                </div>
              ))}
            </div>
            <p className="text-body text-[#9AA0BD] leading-relaxed">{currentNotification.message}</p>
            <Button variant="primary" fullWidth onClick={dismissNotification}>Tuyệt vời!</Button>
          </div>
        );
      case 'level_up':
        return (
          <div className="text-center py-4 space-y-4">
            <div className="w-20 h-20 mx-auto rounded-[10px] bg-[#070A15] border-[3px] border-[#E8C27A] flex flex-col items-center justify-center shadow-[4px_6px_0_0_rgba(0,0,0,0.35)]">
              <span className="text-xs uppercase font-bold text-[#E8C27A] font-display tracking-wider">Level</span>
              <span className="text-2xl font-bold text-[#F3EFE6] font-num mt-0.5">{currentNotification.level}</span>
            </div>

            <div>
              <h2 className="text-2xl font-bold font-display text-[#E8C27A] tracking-wider">
                LEVEL UP!
              </h2>
              <p className="text-body text-[#9AA0BD] mt-1">
                Bạn đã nâng cấp sức mạnh và mở khóa thêm nhiều đặc quyền mới!
              </p>
            </div>

            <Button variant="gold" fullWidth onClick={dismissNotification}>
              Tuyệt Vời! Tiếp Tục Lên Cấp
            </Button>
          </div>
        );

      case 'achievement_unlocked': {
        const ach = ACHIEVEMENTS.find(a => a.id === currentNotification.achievementId);
        return (
          <div className="text-center py-4 space-y-4">
            <div className="w-20 h-20 mx-auto rounded-[10px] bg-[#1F2650] border-[3px] border-[#E8C27A] p-2 flex items-center justify-center shadow-[4px_6px_0_0_rgba(0,0,0,0.35)]">
              <Trophy className="w-10 h-10 text-[#E8C27A]" />
            </div>

            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[4px] bg-[#070A15] border-2 border-[#E8C27A] text-[#E8C27A] text-xs font-bold mb-2">
                <Award className="w-3.5 h-3.5" />
                <span>Thành Tựu Mới</span>
              </div>
              <h2 className="text-xl font-extrabold font-heading text-[#F3EFE6]">
                {ach ? ach.title : currentNotification.title}
              </h2>
              <p className="text-body text-[#9AA0BD] mt-2">
                {ach ? ach.description : currentNotification.message}
              </p>
            </div>

            <Button variant="primary" fullWidth onClick={dismissNotification}>
              Đã Nhận Thành Tựu
            </Button>
          </div>
        );
      }

      default:
        return (
          <div className="text-center py-4 space-y-4">
            <div className="w-16 h-16 mx-auto rounded-[10px] bg-[#1F2650] border-2 border-[#34D3A0] flex items-center justify-center text-[#34D3A0]">
              <Sparkles className="w-8 h-8" />
            </div>

            <div>
              <h2 className="text-xl font-extrabold font-heading text-[#F3EFE6]">
                {currentNotification.title}
              </h2>
              <p className="text-body text-[#9AA0BD] mt-1">
                {currentNotification.message}
              </p>
              {currentNotification.xpEarned && (
                <div className="inline-block mt-3 px-3 py-1.5 rounded-[4px] bg-[#070A15] border-2 border-[#8F6F2C] text-[#E8C27A] font-bold font-num text-sm">
                  +{currentNotification.xpEarned} XP
                </div>
              )}
            </div>

            <Button variant="primary" fullWidth onClick={dismissNotification}>
              Tiếp tục
            </Button>
          </div>
        );
    }
  };

  return (
    <div
      className="xp-notification-layer fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#070A15]/85"
      role="dialog"
      aria-modal="true"
    >
      <div className="xp-notification-sheet w-full max-w-sm bg-[#161B33] border-[3px] border-[#E8C27A] rounded-[10px] shadow-[4px_6px_0_0_rgba(0,0,0,0.35)] overflow-hidden p-6 relative">
        <div className="relative">{renderContent()}</div>
      </div>
    </div>
  );
};
