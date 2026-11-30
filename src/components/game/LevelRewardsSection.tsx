import React, { useState } from 'react';
import { LEVEL_REWARDS, LevelRewardDef } from '../../data/levelRewards.js';
import { WHEEL_UNLOCK_LEVEL } from '../../data/wheelPrizes.js';
import { Card } from '../ui/Card.js';
import { Button } from '../ui/Button.js';
import { LevelRewardModal } from './LevelRewardModal.js';
import { LuckyWheelCardBanner, LuckyWheelModal } from './LuckyWheelModal.js';
import { Gift, Lock, CheckCircle2, Gamepad2, Sparkles, Award, RotateCw } from 'lucide-react';

interface LevelRewardsSectionProps {
  currentLevel: number;
}

const STORAGE_KEY_CLAIMED = 'solo_levelling_claimed_rewards';

export const LevelRewardsSection: React.FC<LevelRewardsSectionProps> = ({ currentLevel }) => {
  const [selectedReward, setSelectedReward] = useState<LevelRewardDef | null>(null);
  const [wheelModalOpen, setWheelModalOpen] = useState(false);
  const [wheelOpenTarget, setWheelOpenTarget] = useState<'wheel' | 'prizes'>('wheel');
  const [claimedRewardIds, setClaimedRewardIds] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_CLAIMED);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // Đồng bộ lưu trạng thái nhận mã vào localStorage
  const handleClaim = (rewardId: string) => {
    setClaimedRewardIds(prev => {
      if (prev.includes(rewardId)) return prev;
      const next = [...prev, rewardId];
      try {
        localStorage.setItem(STORAGE_KEY_CLAIMED, JSON.stringify(next));
      } catch (e) {
        console.error('Không thể lưu trạng thái nhận thưởng vào localStorage:', e);
      }
      return next;
    });
  };

  // Xử lý an toàn cấp độ (fallback nếu thiếu hoặc không hợp lệ)
  const safeLevel = Math.max(1, Number.isFinite(currentLevel) ? Math.floor(currentLevel) : 1);

  // Đếm số gói đã mở khóa
  const unlockedRewardsCount = LEVEL_REWARDS.filter(r => safeLevel >= r.requiredLevel).length;
  const isWheelUnlocked = safeLevel >= WHEEL_UNLOCK_LEVEL;
  const wheelRemainingLevels = Math.max(0, WHEEL_UNLOCK_LEVEL - safeLevel);

  const openWheelModal = (target: 'wheel' | 'prizes') => {
    setWheelOpenTarget(target);
    setWheelModalOpen(true);
  };

  const baseUrl = (import.meta.env?.BASE_URL || './').replace(/\/$/, '');

  return (
    <div className="lr-section space-y-6">
      {/* Banner Tiêu đề & Cấp độ hiện tại */}
      <div className="pixel-frame flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 bg-[#161B33] border-[#E8C27A]">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-xl sm:text-2xl">🎁</span>
            <h2 className="text-xl sm:text-2xl font-black font-heading text-[#F3EFE6] flex items-center gap-2">
              <span>Thưởng Cấp (<span className="font-display">Level Rewards</span>)</span>
            </h2>
          </div>
          <p className="text-caption sm:text-body text-[#9AA0BD]">
            Đạt cấp độ yêu cầu để nhận giftcode game miễn phí
          </p>
        </div>

        {/* Cấp độ người chơi hiện tại */}
        <div className="flex items-center gap-3 px-4 py-2.5 rounded-[8px] bg-[#070A15] border-2 border-[#E8C27A]">
          <Award className="w-5 h-5 text-[#E8C27A] shrink-0" />
          <div className="text-left">
            <div className="text-caption uppercase font-bold text-[#9AA0BD]">Cấp hiện tại</div>
            <div className="text-body sm:text-base font-bold text-[#E8C27A]">
              <span className="font-num">LV.{safeLevel}</span>{' '}
              <span className="text-caption text-[#9AA0BD] font-body font-normal">
                (<span className="font-num">{unlockedRewardsCount}/{LEVEL_REWARDS.length}</span> đã mở)
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Lưới các gói phần thưởng: 3 cột desktop, 2 cột tablet, 1 cột mobile */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {LEVEL_REWARDS.map(reward => {
          const isUnlocked = safeLevel >= reward.requiredLevel;
          const isClaimed = claimedRewardIds.includes(reward.id);
          const remainingLevels = Math.max(0, reward.requiredLevel - safeLevel);

          const imageUrl = reward.gameImage.startsWith('http')
            ? reward.gameImage
            : `${baseUrl}${reward.gameImage.startsWith('/') ? '' : '/'}${reward.gameImage}`;

          return (
            <Card
              key={reward.id}
              variant={isUnlocked ? 'gold' : 'surface'}
              className={`lr-reward-card p-4 sm:p-5 flex flex-col justify-between space-y-4 transition-transform duration-150 hover:-translate-y-0.5 ${
                !isUnlocked ? 'opacity-85' : ''
              }`}
            >
              <div className="space-y-3">
                {/* Ảnh Game 16:9 với Fallback */}
                <div className="lr-card-thumb relative aspect-[16/9] w-full rounded-[8px] overflow-hidden bg-[#1F2650] border-2 border-[#070A15]">
                  <img
                    src={imageUrl}
                    alt={`${reward.gameName} - ${reward.rewardName}`}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      const target = e.currentTarget;
                      target.style.display = 'none';
                      const parent = target.parentElement;
                      if (parent) {
                        const fallbackDiv = document.createElement('div');
                        fallbackDiv.className = 'w-full h-full flex flex-col items-center justify-center bg-[#1F2650] text-center p-3';
                        fallbackDiv.innerHTML = `<span class="text-caption font-bold text-[#F3EFE6]">${reward.gameName}</span><span class="text-caption text-[#9AA0BD]">${reward.rewardName}</span>`;
                        parent.appendChild(fallbackDiv);
                      }
                    }}
                  />

                  {/* Badge Cấp độ yêu cầu */}
                  <div className="absolute top-2 left-2 z-10">
                    <span className="px-2 py-0.5 rounded-[4px] bg-[#070A15] border-2 border-[#E8C27A] text-[#E8C27A] text-caption font-bold font-num inline-block">
                      LV.{reward.requiredLevel}
                    </span>
                  </div>

                  {/* Tên game ở góc dưới */}
                  <div className="absolute bottom-2 right-2">
                    <span className="px-2 py-0.5 rounded-[4px] bg-[#070A15] border-2 border-[#070A15] text-[#F3EFE6] text-caption font-bold flex items-center gap-1">
                      <Gamepad2 className="w-3 h-3 text-[#62B6F7]" />
                      <span>{reward.gameName}</span>
                    </span>
                  </div>
                </div>

                {/* Tên & Trạng thái */}
                <div>
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className="text-caption font-bold text-[#62B6F7] uppercase font-display tracking-wider">
                      {reward.gameName}
                    </span>
                    {/* Badge trạng thái */}
                    {isUnlocked ? (
                      <span className="text-caption font-bold text-[#E8C27A] flex items-center gap-1 font-body">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#34D3A0]" />
                        <span>{isClaimed ? 'Đã nhận mã' : 'Đã mở khóa'}</span>
                      </span>
                    ) : (
                      <span className="text-caption font-semibold text-[#9AA0BD] flex items-center gap-1">
                        <Lock className="w-3.5 h-3.5 text-[#8E93AD]" />
                        <span>Còn {remainingLevels} cấp nữa</span>
                      </span>
                    )}
                  </div>

                  <h3
                    className={`font-bold font-heading text-base ${
                      isUnlocked ? 'text-[#E8C27A]' : 'text-[#F3EFE6]'
                    }`}
                  >
                    {reward.rewardName}
                  </h3>

                  <p className="text-caption text-[#9AA0BD] mt-1 break-normal leading-relaxed">
                    {reward.description}
                  </p>
                </div>
              </div>

              {/* Khung hành động */}
              <div className="pt-3 border-t-2 border-[#070A15] grid grid-cols-2 gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setSelectedReward(reward)}
                  className="font-body font-bold text-caption flex items-center justify-center cursor-pointer min-h-[38px] px-2"
                >
                  <span>chi tiết &gt;</span>
                </Button>

                {isUnlocked ? (
                  <Button
                    variant="gold"
                    size="sm"
                    onClick={() => setSelectedReward(reward)}
                    className="font-body font-bold text-caption flex items-center justify-center gap-1 cursor-pointer min-h-[38px] px-2"
                    icon={<Gift className="w-3.5 h-3.5 shrink-0" />}
                  >
                    <span>{isClaimed ? 'Xem Mã' : 'Nhận Thưởng'}</span>
                  </Button>
                ) : (
                  <button
                    type="button"
                    disabled
                    aria-disabled="true"
                    className="inline-flex items-center justify-center font-bold rounded-[8px] text-caption px-2 py-2 min-h-[38px] bg-[#1F2650] text-[#8E93AD] border-2 border-[#070A15] opacity-60 cursor-not-allowed select-none gap-1 font-body pointer-events-none"
                  >
                    <Lock className="w-3 h-3 text-[#8E93AD] shrink-0" />
                    <span>Nhận Thưởng</span>
                  </button>
                )}
              </div>
            </Card>
          );
        })}

        {/* Thẻ Đặc Quyền LV.30: Vòng Quay May Mắn */}
        <Card
          variant={isWheelUnlocked ? 'gold' : 'surface'}
          className="lr-reward-card rw-reward-card p-4 sm:p-5 flex flex-col justify-between space-y-4 transition-transform duration-150 hover:-translate-y-0.5"
        >
          <div className="space-y-3">
            {/* Banner SVG vòng quay thu nhỏ trên nền tối có sao */}
            <div className="lr-card-thumb rw-card-thumb relative aspect-[16/9] w-full rounded-[8px] overflow-hidden bg-[#1F2650] border-2 border-[#070A15]">
              <LuckyWheelCardBanner />

              {/* Huy hiệu LV.30 */}
              <div className="absolute top-2 left-2 z-10">
                <span className="rw-lv-badge px-2 py-0.5 rounded-[4px] bg-[#070A15] border-2 border-[#E8C27A] text-[#E8C27A] text-caption font-bold font-num inline-block">
                  LV.30
                </span>
              </div>

              {/* Chip Đặc quyền LV.30 */}
              <div className="absolute bottom-2 right-2 z-10">
                <span className="rw-card-perk-chip px-2 py-0.5 rounded-[4px] bg-[#070A15] border-2 border-[#070A15] text-[#E8C27A] text-caption font-bold flex items-center gap-1">
                  <Sparkles className="w-3 h-3 shrink-0" />
                  <span>Đặc quyền LV.30</span>
                </span>
              </div>
            </div>

            {/* Nhãn nhỏ & Trạng thái */}
            <div>
              <div className="flex items-center justify-between gap-1 mb-1">
                <span className="rw-card-kicker text-caption font-bold uppercase font-display tracking-wider">
                  ĐẶC QUYỀN LV.30
                </span>
                {isWheelUnlocked ? (
                  <span className="text-caption font-bold text-[#E8C27A] flex items-center gap-1 font-body">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#34D3A0]" />
                    <span>Đã mở khóa</span>
                  </span>
                ) : (
                  <span className="text-caption font-semibold text-[#9AA0BD] flex items-center gap-1">
                    <Lock className="w-3.5 h-3.5 text-[#8E93AD]" />
                    <span>Còn {wheelRemainingLevels} cấp nữa</span>
                  </span>
                )}
              </div>

              <h3 className="rw-card-title font-bold font-heading text-base text-[#E8C27A]">
                Vòng Quay May Mắn
              </h3>

              <p className="text-caption text-[#9AA0BD] mt-1 break-normal leading-relaxed">
                Cột mốc tối thượng dành cho Thợ Săn đạt LV.30! Quay ngay để có cơ hội trúng PS5, Tai nghe Sony, 500K tiền mặt, Thùng sữa Milo, Áo khoa, Mũ khoa hoặc Gấu bông khoa.
              </p>
            </div>
          </div>

          {/* Hai nút hành động */}
          <div className="pt-3 border-t-2 border-[#070A15] grid grid-cols-2 gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => openWheelModal('prizes')}
              className="rw-card-detail-btn font-body font-bold text-caption flex items-center justify-center cursor-pointer min-h-[44px] sm:min-h-[38px] px-2"
            >
              <span>chi tiết &gt;</span>
            </Button>

            <Button
              variant="gold"
              size="sm"
              onClick={() => openWheelModal('wheel')}
              className="rw-card-spin-btn font-body font-bold text-caption flex items-center justify-center gap-1 cursor-pointer min-h-[44px] sm:min-h-[38px] px-2"
              icon={<RotateCw className="w-3.5 h-3.5 shrink-0" />}
            >
              <span>{isWheelUnlocked ? 'Quay Ngay' : 'Quay Thử'}</span>
            </Button>
          </div>
        </Card>
      </div>

      {/* Popup / Modal Chi Tiết Phần Thưởng */}
      <LevelRewardModal
        reward={selectedReward}
        isOpen={!!selectedReward}
        onClose={() => setSelectedReward(null)}
        currentLevel={safeLevel}
        isClaimed={selectedReward ? claimedRewardIds.includes(selectedReward.id) : false}
        onClaim={handleClaim}
      />

      {/* Popup / Modal Vòng Quay May Mắn LV.30 */}
      <LuckyWheelModal
        isOpen={wheelModalOpen}
        onClose={() => setWheelModalOpen(false)}
        currentLevel={safeLevel}
        openTarget={wheelOpenTarget}
      />
    </div>
  );
};
