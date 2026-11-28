import React, { useState, useEffect, useRef } from 'react';
import { LevelRewardDef } from '../../data/levelRewards.js';
import { Button } from '../ui/Button.js';
import { X, Lock, CheckCircle2, Copy, Check, Gift, Gamepad2, Sparkles, AlertCircle } from 'lucide-react';

interface LevelRewardModalProps {
  reward: LevelRewardDef | null;
  isOpen: boolean;
  onClose: () => void;
  currentLevel: number;
  isClaimed: boolean;
  onClaim: (rewardId: string) => void;
}

export const LevelRewardModal: React.FC<LevelRewardModalProps> = ({
  reward,
  isOpen,
  onClose,
  currentLevel,
  isClaimed,
  onClaim,
}) => {
  const [copied, setCopied] = useState(false);
  const [imgError, setImgError] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);

  // Reset image error state when reward changes
  useEffect(() => {
    setImgError(false);
    setCopied(false);
  }, [reward?.id]);

  // Handle ESC key and focus restoration
  useEffect(() => {
    if (isOpen) {
      previouslyFocusedRef.current = document.activeElement as HTMLElement;

      const timer = setTimeout(() => {
        if (modalRef.current && !modalRef.current.contains(document.activeElement)) {
          modalRef.current.focus();
        }
      }, 50);

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          onClose();
        }
      };

      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';

      return () => {
        clearTimeout(timer);
        window.removeEventListener('keydown', handleKeyDown);
        document.body.style.overflow = 'unset';
        previouslyFocusedRef.current?.focus();
      };
    }
  }, [isOpen, onClose]);

  if (!isOpen || !reward) return null;

  // Xử lý an toàn: kiểm tra cấp độ hợp lệ (fallback nếu âm hoặc NaN)
  const safeLevel = Math.max(1, Number.isFinite(currentLevel) ? Math.floor(currentLevel) : 1);
  const isUnlocked = safeLevel >= reward.requiredLevel;
  const remainingLevels = Math.max(0, reward.requiredLevel - safeLevel);

  const handleCopyCode = async () => {
    if (!reward.giftcode) return;
    try {
      await navigator.clipboard.writeText(reward.giftcode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback nếu trình duyệt chặn clipboard
      const textarea = document.createElement('textarea');
      textarea.value = reward.giftcode;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleClaimReward = () => {
    onClaim(reward.id);
  };

  const baseUrl = (import.meta.env?.BASE_URL || './').replace(/\/$/, '');
  const imageUrl = reward.gameImage.startsWith('http')
    ? reward.gameImage
    : `${baseUrl}${reward.gameImage.startsWith('/') ? '' : '/'}${reward.gameImage}`;

  return (
    <div
      className="lr-modal-overlay fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#070A15]/85"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lr-modal-title"
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={modalRef}
        tabIndex={-1}
        className="lr-modal-container w-full max-w-2xl bg-[#161B33] border-[3px] border-[#070A15] rounded-[10px] shadow-[4px_6px_0_0_rgba(0,0,0,0.35)] overflow-hidden focus:outline-none max-h-[90vh] flex flex-col"
      >
        {/* Header Modal */}
        <div className="lr-modal-header flex items-center justify-between px-5 py-4 border-b-2 border-[#070A15] shrink-0 bg-[#0A0E1B]">
          <div className="flex items-center gap-2">
            <Gift className="w-5 h-5 text-[#E8C27A]" />
            <h3 id="lr-modal-title" className="text-base sm:text-lg font-bold font-heading text-[#F3EFE6] min-w-0 break-normal">
              {reward.rewardName}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại"
            className="lr-close-btn p-1.5 rounded-[8px] border-2 border-[#070A15] bg-[#161B33] text-[#9AA0BD] hover:text-[#F3EFE6] hover:border-[#E8C27A] transition-colors cursor-pointer min-w-[44px] min-h-[44px] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Nội dung Modal */}
        <div className="lr-modal-body p-4 sm:p-5 overflow-y-auto space-y-4 flex-1">
          {/* Ảnh Game 16:9 với Fallback */}
          <div className="lr-image-wrapper relative aspect-[16/9] w-full rounded-[8px] overflow-hidden bg-[#1F2650] border-2 border-[#070A15]">
            {!imgError ? (
              <img
                src={imageUrl}
                alt={`${reward.gameName} - ${reward.rewardName}`}
                className="w-full h-full object-cover"
                onError={() => setImgError(true)}
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-[#1F2650] p-4 text-center">
                <Gamepad2 className="w-12 h-12 text-[#E8C27A] mb-2" />
                <span className="font-bold text-body text-[#F3EFE6]">{reward.gameName}</span>
                <span className="text-caption text-[#9AA0BD]">{reward.rewardName}</span>
              </div>
            )}

            {/* Badges nổi trên ảnh */}
            <div className="absolute top-3 left-3 z-10 flex items-center gap-1.5">
              <span className="px-2.5 py-1 rounded-[4px] bg-[#070A15] border-2 border-[#E8C27A] text-[#E8C27A] text-caption font-bold font-num inline-block">
                LV.{reward.requiredLevel}
              </span>
            </div>

            <div className="absolute bottom-2.5 right-2.5">
              <span className="px-2.5 py-1 rounded-[4px] bg-[#070A15] border-2 border-[#070A15] text-[#F3EFE6] text-caption font-semibold flex items-center gap-1">
                <Gamepad2 className="w-3.5 h-3.5 text-[#62B6F7]" />
                <span>{reward.gameName}</span>
              </span>
            </div>
          </div>

          {/* Khung chia 2 phần */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
            {/* Phần bên trái: Chi tiết */}
            <div className="lr-col-details flex flex-col justify-between p-4 rounded-[8px] bg-[#1F2650] border-2 border-[#070A15] space-y-3">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-caption font-bold text-[#9AA0BD] uppercase font-body tracking-wider flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-[#34D3A0]" />
                    <span>Chi Tiết</span>
                  </span>
                  <span className="px-2 py-0.5 rounded-[4px] bg-[#070A15] border-2 border-[#62B6F7] text-[#62B6F7] text-caption font-bold font-display min-w-0 break-normal max-w-[140px]">
                    {reward.gameName}
                  </span>
                </div>

                <h4 className="text-base sm:text-lg font-black font-heading text-[#F3EFE6]">
                  {reward.rewardName}
                </h4>

                <p className="text-caption text-[#F3EFE6] leading-relaxed bg-[#161B33] p-3 rounded-[6px] border-2 border-[#070A15]">
                  {reward.description}
                </p>
              </div>

              <div className="pt-2 border-t-2 border-[#070A15] text-caption text-[#9AA0BD] flex items-start gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 text-[#62B6F7] shrink-0 mt-0.5" />
                <span>Nhập mã tại mục Cài đặt / Đổi quà trong <strong className="text-[#F3EFE6]">{reward.gameName}</strong>.</span>
              </div>
            </div>

            {/* Phần bên phải: Nhận thưởng */}
            <div
              className={`lr-col-claim flex flex-col justify-between p-4 rounded-[8px] border-2 ${
                !isUnlocked
                  ? 'bg-[#0A0E1B] border-[#8E93AD] opacity-70 pointer-events-none select-none cursor-not-allowed'
                  : 'bg-[#1F2650] border-[#E8C27A]'
              }`}
            >
              <div>
                {/* Tiêu đề nhận thưởng */}
                <div className="flex items-center justify-between gap-2 mb-3 pb-2 border-b-2 border-[#070A15]">
                  <div className="flex items-center gap-1.5">
                    <Gift className={`w-4 h-4 ${isUnlocked ? 'text-[#E8C27A]' : 'text-[#8E93AD]'}`} />
                    <span className="font-body font-bold text-caption sm:text-body text-[#E8C27A] uppercase tracking-wider">
                      Nhận Thưởng
                    </span>
                  </div>
                  {isUnlocked ? (
                    <span className="px-2 py-0.5 rounded-[4px] text-caption font-body font-bold bg-[#070A15] text-[#E8C27A] border-2 border-[#E8C27A]">
                      {isClaimed ? 'ĐÃ NHẬN MÃ' : 'SẴN SÀNG'}
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-[4px] text-caption font-body font-bold bg-[#070A15] text-[#8E93AD] border-2 border-[#8E93AD] flex items-center gap-1">
                      <Lock className="w-3 h-3 text-[#8E93AD]" />
                      <span>CHƯA MỞ</span>
                    </span>
                  )}
                </div>

                {!isUnlocked ? (
                  <div className="space-y-3 py-1">
                    <div className="flex items-center gap-2 p-2.5 rounded-[6px] bg-[#070A15] border-2 border-[#8E93AD]">
                      <div className="w-8 h-8 rounded-[6px] bg-[#1F2650] border-2 border-[#070A15] flex items-center justify-center shrink-0">
                        <Lock className="w-4 h-4 text-[#8E93AD]" />
                      </div>
                      <div className="text-left text-caption">
                        <div className="font-bold text-[#E8C27A]">
                          CẦN ĐẠT <span className="font-num">LV.{reward.requiredLevel}</span>
                        </div>
                        <div className="text-[#9AA0BD] text-caption">Còn thiếu {remainingLevels} cấp độ nữa</div>
                      </div>
                    </div>

                    <p className="text-caption text-[#9AA0BD] leading-relaxed">
                      Phần thưởng đang bị khóa. Bạn hiện đang ở <strong className="font-num text-[#F3EFE6]">LV.{safeLevel}</strong>. Hãy tiếp tục luyện tập và hoàn thành nhiệm vụ để mở khóa!
                    </p>
                  </div>
                ) : !isClaimed ? (
                  <div className="space-y-3 py-1">
                    <div className="p-2.5 rounded-[6px] bg-[#070A15] border-2 border-[#E8C27A] text-caption">
                      <div className="font-bold text-[#E8C27A] flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5 text-[#E8C27A]" />
                        <span>ĐỦ ĐIỀU KIỆN (<span className="font-num">LV.{safeLevel}</span>)</span>
                      </div>
                      <div className="text-[#F3EFE6] text-caption mt-0.5">
                        Bấm nút bên dưới để nhận mã Giftcode game độc quyền.
                      </div>
                    </div>

                    <p className="text-caption text-[#9AA0BD] leading-relaxed">
                      Chúc mừng bạn! Mã quà tặng dành riêng cho bạn đã sẵn sàng kích hoạt.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2.5 py-1">
                    <div className="text-caption text-[#E8C27A] font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#34D3A0]" />
                      <span>MÃ GIFTCODE CỦA BẠN:</span>
                    </div>

                    <div className="p-2.5 rounded-[6px] bg-[#070A15] border-2 border-[#E8C27A] flex items-center justify-between gap-2">
                      <code className="font-num font-bold text-caption text-[#E8C27A] tracking-wider min-w-0 break-all select-all">
                        {reward.giftcode}
                      </code>
                    </div>

                    <p className="text-caption text-[#9AA0BD] leading-normal">
                      Mã đã được lưu lại, bạn có thể sao chép bất kỳ lúc nào.
                    </p>
                  </div>
                )}
              </div>

              {/* Nút hành động ở đáy cột Nhận thưởng */}
              <div className="pt-3 mt-3 border-t-2 border-[#070A15]">
                {!isUnlocked ? (
                  <button
                    type="button"
                    disabled
                    aria-disabled="true"
                    className="w-full py-2.5 px-4 rounded-[8px] bg-[#1F2650] text-[#8E93AD] text-caption font-bold border-2 border-[#070A15] cursor-not-allowed select-none flex items-center justify-center gap-1.5"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Chưa đủ cấp (Khóa)</span>
                  </button>
                ) : !isClaimed ? (
                  <Button
                    variant="gold"
                    fullWidth
                    onClick={handleClaimReward}
                    className="py-2.5 text-caption cursor-pointer"
                    icon={<Gift className="w-4 h-4" />}
                  >
                    <span>Nhận Giftcode Ngay</span>
                  </Button>
                ) : (
                  <Button
                    variant={copied ? 'secondary' : 'gold'}
                    fullWidth
                    onClick={handleCopyCode}
                    className="py-2.5 text-caption cursor-pointer"
                    icon={copied ? <Check className="w-3.5 h-3.5 text-[#34D3A0]" /> : <Copy className="w-3.5 h-3.5" />}
                  >
                    <span>{copied ? 'Đã sao chép!' : 'Sao chép mã'}</span>
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="lr-modal-footer px-5 py-3 border-t-2 border-[#070A15] shrink-0 bg-[#0A0E1B] flex justify-end">
          <Button variant="secondary" size="sm" onClick={onClose}>
            Đóng
          </Button>
        </div>
      </div>
    </div>
  );
};

