import React, { useState } from 'react';
import { useGame } from '../store/GameContext.js';
import { selectLevelProgress, selectStreak, selectTotalXp } from '../store/selectors.js';
import { CharacterStage } from '../components/game/CharacterStage.js';
import { Card } from '../components/ui/Card.js';
import { Button } from '../components/ui/Button.js';
import { ShareModal } from '../components/share/ShareModal.js';
import { CharacterSelectModal } from '../components/game/CharacterSelectModal.js';
import charactersData from '../data/characters.json' with { type: 'json' };
import { getDateKey, getYesterdayKey, formatVietnameseDate } from '../domain/dates.js';
import {
  User,
  Flame,
  Trophy,
  History,
  Settings,
  Share2,
  RotateCcw,
  FastForward,
  Check,
  Sparkles,
} from 'lucide-react';
import { validateCharacterName, sanitizeCharacterInput } from '../domain/character.js';
import { ResetDataModal } from '../components/ui/ResetDataModal.js';
import { useDecorEnabled } from '../decor/config.js';
import { useTheme } from '../theme/theme.js';

export const ProfilePage: React.FC = () => {
  const { state, dispatch, now, advanceDateByDays } = useGame();
  const levelProg = selectLevelProgress(state);
  const streak = selectStreak(state, now);
  const totalXp = selectTotalXp(state);
  const [decorEnabled, setDecorEnabled] = useDecorEnabled();
  const [theme] = useTheme();

  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isCharModalOpen, setIsCharModalOpen] = useState(false);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [editingNick, setEditingNick] = useState(state.profile.nickname || '');
  const [nickSuccess, setNickSuccess] = useState(false);
  const [nickError, setNickError] = useState<string | null>(null);

  // Compute 7-day completion activity bar chart
  const last7Days = [];
  let curKey = getDateKey(now);
  for (let i = 0; i < 7; i++) {
    last7Days.unshift(curKey);
    curKey = getYesterdayKey(curKey);
  }

  const activityByDay = last7Days.map(dateKey => {
    const count = state.completions.filter(c => c.dateKey === dateKey).length;
    const dayXp = state.completions.filter(c => c.dateKey === dateKey).reduce((s, c) => s + c.xp, 0);
    const dayName = new Date(dateKey).toLocaleDateString('vi-VN', { weekday: 'narrow' });
    return { dateKey, count, dayXp, dayName };
  });

  const maxDayXp = Math.max(1, ...activityByDay.map(d => d.dayXp));

  const handleSaveNickname = (e: React.FormEvent) => {
    e.preventDefault();
    const val = validateCharacterName(editingNick);
    if (!val.isValid) {
      setNickError(val.error || 'Tên nhân vật không hợp lệ.');
      return;
    }

    setNickError(null);
    dispatch({ type: 'SET_PROFILE', payload: { nickname: val.cleanName } });
    setEditingNick(val.cleanName);
    setNickSuccess(true);
    setTimeout(() => setNickSuccess(false), 2000);
  };

  const handleOpenResetModal = () => {
    setIsResetModalOpen(true);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Top Profile Card */}
      <Card variant="surface" className="p-6 relative">
        <div className="flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
          <CharacterStage size="md" showNameplate={false} />

          <div className="flex-1 space-y-3">
            <div className="flex flex-col items-center sm:items-start gap-3">
              <div>
                <span className="text-caption font-bold font-body text-[#E8C27A] uppercase tracking-wider">
                  {levelProg.title}
                </span>
                <h1 className="text-2xl sm:text-3xl font-black font-heading text-[#F3EFE6]">
                  {state.profile.nickname || 'Tân Binh'}
                </h1>
                {(() => {
                  const activeCharId = state.profile.characterId || 'hero';
                  const charObj = state.customCharacters?.find(c => c.id === activeCharId) ||
                    charactersData.find((c: any) => c.id === activeCharId);
                  const desc = charObj?.description || charObj?.tagline;
                  return (
                    <p className="text-caption font-body text-[#9AA0BD] mt-1 break-normal max-w-md">
                      <span className="text-[#2DD4E6] font-semibold">{charObj?.displayName || 'Sinh Viên'}</span>
                      {desc && <span className="text-[#9AA0BD]"> — {desc}</span>}
                    </p>
                  );
                })()}
              </div>

              <div className="profile-actions flex flex-wrap items-center justify-center sm:justify-start gap-2 w-full">
                <Button
                  variant="secondary"
                  size="sm"
                  icon={<Share2 className="w-4 h-4" />}
                  onClick={() => setIsShareOpen(true)}
                >
                  Mời bạn bè
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setIsCharModalOpen(true)}
                >
                  Đổi nhân vật
                </Button>
              </div>
            </div>

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-1 min-[400px]:grid-cols-3 gap-3 pt-2">
              <div className="p-3 rounded-[8px] bg-[#0A0E1B] border-2 border-[#070A15] shadow-[2px_3px_0_0_rgba(0,0,0,0.35)] text-center">
                <div className="text-[12px] text-[#9AA0BD] font-body font-bold uppercase">Cấp Độ</div>
                <div className="text-xl font-black text-[#E8C27A] font-num mt-0.5">LV.{levelProg.level}</div>
              </div>

              <div className="p-3 rounded-[8px] bg-[#0A0E1B] border-2 border-[#070A15] shadow-[2px_3px_0_0_rgba(0,0,0,0.35)] text-center">
                <div className="text-[12px] text-[#9AA0BD] font-body font-bold uppercase">Tổng XP</div>
                <div className="text-xl font-black text-[#62B6F7] font-num mt-0.5">{totalXp.toLocaleString()}</div>
              </div>

              <div className="p-3 rounded-[8px] bg-[#0A0E1B] border-2 border-[#070A15] shadow-[2px_3px_0_0_rgba(0,0,0,0.35)] text-center">
                <div className="text-[12px] text-[#9AA0BD] font-display font-bold uppercase tracking-wider">Streak</div>
                <div className="text-xl font-black text-[#E8C27A] font-num flex items-center justify-center gap-1 mt-0.5">
                  <Flame className="w-4 h-4 fill-[#FF8C6B] text-[#FF8C6B]" />
                  <span>{streak.currentStreak}d</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* 7-Day Activity Chart (Pure CSS) */}
      <Card variant="surface" className="p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold font-heading text-[#F3EFE6] flex items-center gap-2">
            <Trophy className="w-4 h-4 text-[#E8C27A]" />
            <span>Hoạt Động Hoàn Thành 7 Ngày Gần Nhất</span>
          </h2>
          <span className="text-caption text-[#9AA0BD] font-body shrink-0 whitespace-nowrap">
            Hôm nay: {formatVietnameseDate(getDateKey(now))}
          </span>
        </div>

        <div className="h-40 flex items-end justify-between gap-2 pt-6 pb-2 px-2">
          {activityByDay.map(d => {
            const heightPercent = Math.max(8, Math.round((d.dayXp / maxDayXp) * 100));
            const isToday = d.dateKey === getDateKey(now);

            return (
              <div key={d.dateKey} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                <span className="text-caption font-num text-[#E8C27A] opacity-0 group-hover:opacity-100 transition-opacity">
                  +{d.dayXp}
                </span>
                <div
                  className={`w-full max-w-[36px] rounded-t-[4px] border-2 border-[#070A15] transition-all duration-200 ${
                    isToday
                      ? 'bg-[#E8C27A]'
                      : d.count > 0
                      ? 'bg-[#34D3A0]'
                      : 'bg-[#1F2650]'
                  }`}
                  style={{ height: `${heightPercent}%` }}
                />
                <span
                  className={`text-caption font-body font-semibold ${
                    isToday ? 'text-[#E8C27A] font-bold' : 'text-[#9AA0BD]'
                  }`}
                >
                  {d.dayName}
                </span>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Settings & Customization */}
      <Card variant="surface" className="p-5 space-y-4">
        <h2 className="text-base font-bold font-heading text-[#F3EFE6] flex items-center gap-2">
          <Settings className="w-4 h-4 text-[#E8C27A]" />
          <span>Cài Đặt Cá Nhân</span>
        </h2>

        {/* Change Nickname form */}
        <form onSubmit={handleSaveNickname} className="space-y-2">
          <div className="flex items-start justify-between gap-3">
            <label className="text-caption font-bold font-body text-[#F3EFE6]">
              Đổi tên nhân vật / biệt danh (2 - 20 ký tự):
            </label>
            <span className="text-caption text-[#9AA0BD] font-num shrink-0 whitespace-nowrap">
              {editingNick.trim().length}/20
            </span>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={editingNick}
              onChange={e => {
                const clean = sanitizeCharacterInput(e.target.value);
                setEditingNick(clean);
                if (nickError) setNickError(null);
              }}
              onBlur={() => {
                setEditingNick(prev => prev.trim());
              }}
              maxLength={20}
              placeholder="Nhập tên nhân vật mới..."
              className={`flex-1 h-[44px] px-3.5 rounded-[6px] bg-[#161B33] border-2 text-caption sm:text-body font-body text-[#F3EFE6] placeholder:text-[#9AA0BD] shadow-[2px_3px_0_0_rgba(0,0,0,0.35)] focus:outline-none transition-colors ${
                nickError
                  ? 'border-[#FF8C6B] focus:border-[#FF8C6B]'
                  : 'border-[#070A15] focus:border-[#E8C27A] focus:shadow-[0_0_0_2px_#8F6F2C]'
              }`}
            />
            <Button
              variant="primary"
              size="sm"
              type="submit"
              disabled={!editingNick.trim()}
            >
              Lưu
            </Button>
          </div>

          {nickError && (
            <p className="text-caption text-[#FF8C6B] font-body font-medium">
              ⚠️ {nickError}
            </p>
          )}

          {nickSuccess && (
            <p className="text-caption text-[#34D3A0] font-body flex items-center gap-1 font-medium">
              <Check className="w-3.5 h-3.5" />
              <span>Đã cập nhật tên nhân vật mới: "{editingNick.trim()}"!</span>
            </p>
          )}

          {!nickError && !nickSuccess && (
            <p className="text-caption text-[#9AA0BD] font-body">
              * Tên không được để trống, khoảng trắng dư ở đầu & cuối sẽ tự động bị bỏ.
            </p>
          )}
        </form>

        {/* Motion Preference */}
        <div className="space-y-2 pt-3 border-t-2 border-[#070A15]">
          <label className="text-caption font-bold font-body text-[#F3EFE6]">Tùy chỉnh chuyển động & hoạt họa:</label>
          <div className="flex gap-2">
            {(['system', 'reduced', 'full'] as const).map(pref => (
              <button
                key={pref}
                type="button"
                onClick={() =>
                  dispatch({ type: 'SET_PROFILE', payload: { motionPreference: pref } })
                }
                className={`flex-1 min-h-[40px] py-2 px-3 rounded-[6px] text-caption font-body font-bold border-2 transition-colors cursor-pointer ${
                  state.profile.motionPreference === pref
                    ? 'bg-[#E8C27A] border-[#070A15] text-[#070A15]'
                    : 'bg-[#0A0E1B] border-[#070A15] text-[#9AA0BD] hover:text-[#F3EFE6] hover:bg-[#1F2650]'
                }`}
              >
                {pref === 'system' ? 'Theo hệ thống' : pref === 'reduced' ? 'Giảm tối đa' : 'Đầy đủ'}
              </button>
            ))}
          </div>
        </div>

        {/* Decorative Background Toggle (Pixel theme only) */}
        {theme === 'pixel' && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t-2 border-[#070A15]">
            <div className="min-w-0">
              <div className="text-caption font-bold font-body text-[#F3EFE6]">
                Nền trang trí:
              </div>
              <p className="text-caption text-[#9AA0BD] font-body">
                Cảnh đêm pixel, đồ dùng sinh viên ngẫu nhiên và hiệu ứng hạt khi nhấn.
              </p>
            </div>
            <Button
              variant="secondary"
              size="sm"
              type="button"
              aria-pressed={decorEnabled}
              onClick={() => setDecorEnabled(!decorEnabled)}
              className="whitespace-nowrap shrink-0"
            >
              Nền trang trí: {decorEnabled ? 'Bật' : 'Tắt'}
            </Button>
          </div>
        )}

        {/* DEV Time Travel & Testing Tool */}
        {import.meta.env.DEV && advanceDateByDays && (
          <div className="p-3 rounded-[8px] bg-[#1F2650] border-2 border-[#A99BFF] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-caption font-bold text-[#A99BFF] font-body">
                <span className="font-display">DEV Test: Time Travel</span> (Nhảy ngày)
              </span>
              <span className="text-caption text-[#9AA0BD] font-num">{getDateKey(now)}</span>
            </div>
            <div className="flex gap-2">
              <Button
                variant="secondary"
                size="sm"
                icon={<FastForward className="w-3.5 h-3.5" />}
                onClick={() => advanceDateByDays(1)}
              >
                +1 Ngày (Kiểm tra Streak / Sang ngày mới)
              </Button>
            </div>
          </div>
        )}

        {/* Danger zone: Reset Data */}
        <div className="p-3.5 rounded-[10px] bg-[#0A0E1B] border-2 border-[#FF8C6B] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="text-caption font-bold font-body text-[#FF8C6B] flex items-center gap-1.5">
              <span>Đặt lại toàn bộ dữ liệu (Reset Data)</span>
            </div>
            <div className="text-caption text-[#9AA0BD] font-body mt-0.5">
              Xóa sạch tiến trình, level, streak, bộ đếm giờ và chơi lại từ đầu
            </div>
          </div>
          <Button variant="danger" size="sm" onClick={handleOpenResetModal} className="whitespace-nowrap">
            Reset Data
          </Button>
        </div>
      </Card>

      {/* Demo Order History */}
      <Card variant="surface" className="p-5 space-y-3">
        <h2 className="text-base font-bold font-heading text-[#F3EFE6] flex items-center gap-2">
          <History className="w-4 h-4 text-[#E8C27A]" />
          <span>Lịch Sử Đơn Hàng Mở Khóa Demo (<span className="font-num">{state.orders.length}</span>)</span>
        </h2>

        {state.orders.length === 0 ? (
          <p className="text-caption text-[#9AA0BD] font-body italic">
            Chưa có đơn hàng nào. Các gói bạn mở khóa tại Giỏ hàng demo sẽ xuất hiện tại đây.
          </p>
        ) : (
          <div className="space-y-2">
            {state.orders.map(order => (
              <div
                key={order.id}
                className="p-3 rounded-[8px] bg-[#0A0E1B] border-2 border-[#070A15] text-caption font-body flex items-center justify-between gap-3"
              >
                <div>
                  <div className="font-bold text-[#F3EFE6] font-num">{order.id}</div>
                  <div className="text-[#9AA0BD] text-caption">
                    {order.items.map(i => i.title).join(', ')} • {new Date(order.createdAt).toLocaleDateString('vi-VN')}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-[#E8C27A]">
                    <span className="font-num">{order.total.toLocaleString()}</span>
                    <span className="font-body font-extrabold ml-1">₫</span>
                  </div>
                  <span className="text-caption text-[#34D3A0] font-semibold">Đã xác nhận Demo</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Modals */}
      <ShareModal isOpen={isShareOpen} onClose={() => setIsShareOpen(false)} />
      <CharacterSelectModal isOpen={isCharModalOpen} onClose={() => setIsCharModalOpen(false)} />
      <ResetDataModal
        isOpen={isResetModalOpen}
        onClose={() => setIsResetModalOpen(false)}
        onSuccess={() => {
          setIsCharModalOpen(true);
        }}
      />
    </div>
  );
};
