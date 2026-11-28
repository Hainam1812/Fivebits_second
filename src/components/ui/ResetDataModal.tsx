import React, { useState } from 'react';
import { Button } from './Button.js';
import { Trash2, ShieldAlert, X, CheckCircle2 } from 'lucide-react';
import { useGame } from '../../store/GameContext.js';
import { saveStateToStorageImmediate } from '../../store/persistence.js';

interface ResetDataModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const ResetDataModal: React.FC<ResetDataModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { state, dispatch } = useGame();
  const [isResetting, setIsResetting] = useState(false);
  const [successNotice, setSuccessNotice] = useState(false);

  if (!isOpen) return null;

  const handleConfirmReset = async () => {
    setIsResetting(true);
    try {
      dispatch({ type: 'RESET_DATA' });

      const resetState = {
        ...state,
        completions: [],
        activeTasks: {},
        abandonedPackages: [],
        unlockedAchievements: [],
        examHistory: [],
        personalExams: [],
        lastLocationId: 'classroom',
      };
      saveStateToStorageImmediate(resetState);

      setSuccessNotice(true);
      setTimeout(() => {
        setIsResetting(false);
        setSuccessNotice(false);
        onClose();
        onSuccess?.();
      }, 1200);
    } catch (err) {
      console.error('Lỗi khi reset data:', err);
      setIsResetting(false);
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#070A15]/85"
      role="dialog"
      aria-modal="true"
    >
      <div className="relative w-full max-w-lg bg-[#161B33] border-[3px] border-[#FF8C6B] rounded-[10px] shadow-[4px_6px_0_0_rgba(0,0,0,0.35)] p-6 overflow-hidden flex flex-col space-y-5">
        {!isResetting && !successNotice && (
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 w-11 h-11 flex items-center justify-center text-[#9AA0BD] hover:text-[#F3EFE6] rounded-[8px] bg-[#1F2650] border-2 border-[#070A15] hover:border-[#E8C27A] transition-colors cursor-pointer"
            aria-label="Đóng"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        {/* Header with warning icon */}
        <div className="flex items-center gap-3.5 pb-3 border-b-2 border-[#070A15] pr-12">
          <div className="w-12 h-12 rounded-[8px] bg-[#070A15] border-2 border-[#FF8C6B] flex items-center justify-center text-[#FF8C6B] shrink-0">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#FF8C6B]">
              Vùng Nguy Hiểm • <span className="font-display">Danger Zone</span>
            </span>
            <h3 className="text-xl font-extrabold font-heading text-[#F3EFE6]">
              Đặt Lại Tiến Độ Chơi (Reset Progression)
            </h3>
          </div>
        </div>

        {successNotice ? (
          <div className="py-8 text-center space-y-3">
            <CheckCircle2 className="w-12 h-12 text-[#34D3A0] mx-auto" />
            <h4 className="text-lg font-extrabold text-[#F3EFE6] font-heading">
              Đặt lại tiến độ thành công!
            </h4>
            <p className="text-caption text-[#9AA0BD]">
              Tiến độ chơi và XP đã được làm mới. Mọi gói nhiệm vụ đã mua vẫn được giữ nguyên vẹn!
            </p>
          </div>
        ) : (
          <>
            <div className="space-y-3 text-caption sm:text-body text-[#F3EFE6] leading-relaxed bg-[#1F2650] p-4 rounded-[8px] border-2 border-[#070A15]">
              <div className="p-2.5 rounded-[6px] bg-[#070A15] border-2 border-[#34D3A0] text-[#F3EFE6] text-caption flex items-start gap-2">
                <span className="text-base shrink-0">🛡️</span>
                <span>
                  <strong className="text-[#34D3A0]">Bảo vệ vật phẩm vĩnh viễn:</strong> Toàn bộ <strong>gói nhiệm vụ đã mua</strong>, lịch sử thanh toán, giỏ hàng và nhân vật của bạn sẽ được <strong>GIỮ NGUYÊN VẸN</strong>!
                </span>
              </div>

              <p className="font-bold text-[#FF8C6B]">
                Chỉ các thông số tiến độ chơi sau đây sẽ được làm mới để bạn bắt đầu lại hành trình:
              </p>
              <ul className="space-y-1.5 text-caption text-[#9AA0BD] list-disc list-inside">
                <li><strong className="text-[#F3EFE6]">Cấp độ & XP:</strong> Đặt lại về Level 1 (0 XP)</li>
                <li><strong className="text-[#F3EFE6]">Chuỗi ngày (Streak):</strong> Đặt lại về 0 ngày</li>
                <li><strong className="text-[#F3EFE6]">Bộ đếm nhiệm vụ:</strong> Hủy các timer đang chạy/tạm dừng</li>
                <li><strong className="text-[#F3EFE6]">Tiến độ quest:</strong> Đưa nhiệm vụ về trạng thái sẵn sàng cày lại</li>
              </ul>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <Button
                variant="secondary"
                size="md"
                onClick={onClose}
                disabled={isResetting}
              >
                Hủy bỏ
              </Button>
              <Button
                variant="danger"
                size="md"
                icon={<Trash2 className="w-4 h-4" />}
                onClick={handleConfirmReset}
                disabled={isResetting}
              >
                {isResetting ? 'Đang đặt lại...' : 'Xác Nhận Reset Data'}
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
