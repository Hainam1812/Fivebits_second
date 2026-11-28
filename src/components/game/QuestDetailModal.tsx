import React, { useState, useEffect } from 'react';
import { Modal } from '../ui/Modal.js';
import { DifficultyBadge, StatusBadge } from '../ui/Badge.js';
import { Button } from '../ui/Button.js';
import { DifficultyLevel } from '../../config/progression.js';
import { ActiveTaskState } from '../../store/types.js';
import { CATEGORY_HEX, getCategorySlug } from '../../domain/themeColors.js';
import { Check, Play, Pause, MapPin, AlertCircle, Sparkles, Clock, Flag, RotateCcw } from 'lucide-react';
import { getLocationById } from '../../data/locations.js';

interface QuestDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  quest: {
    id: string;
    name: string;
    description: string;
    condition: string;
    category: string;
    difficulty: DifficultyLevel;
    xp: number;
    locationId?: string;
    status: 'todo' | 'in_progress' | 'completed' | 'locked' | 'overdue';
    isBoss?: boolean;
    lockReason?: string;
    activeTaskState?: ActiveTaskState;
  } | null;
  onStart?: () => void;
  onPause?: (currentElapsed?: number) => void;
  onResume?: () => void;
  onAbandon?: () => void;
  onComplete?: () => void;
}

export const QuestDetailModal: React.FC<QuestDetailModalProps> = ({
  isOpen,
  onClose,
  quest,
  onStart,
  onPause,
  onResume,
  onAbandon,
  onComplete,
}) => {
  const isPaused = quest?.activeTaskState?.isPaused ?? false;
  const baseElapsed = quest?.activeTaskState?.elapsedSeconds ?? 0;
  const lastResumed = quest?.activeTaskState?.lastResumedAt || quest?.activeTaskState?.startedAt;
  const questStatus = quest?.status;

  const [confirmAbandon, setConfirmAbandon] = useState(false);
  const [elapsedSec, setElapsedSec] = useState<number>(() => {
    if (!quest || questStatus !== 'in_progress') return 0;
    if (isPaused) return baseElapsed;
    if (lastResumed) {
      const delta = Math.max(0, Math.floor((Date.now() - new Date(lastResumed).getTime()) / 1000));
      return baseElapsed + delta;
    }
    return baseElapsed;
  });

  useEffect(() => {
    if (!isOpen || !quest || questStatus !== 'in_progress') {
      setElapsedSec(0);
      setConfirmAbandon(false);
      return;
    }
    if (isPaused) {
      setElapsedSec(baseElapsed);
      return;
    }
    const calc = () => {
      if (!lastResumed) return baseElapsed;
      const delta = Math.max(0, Math.floor((Date.now() - new Date(lastResumed).getTime()) / 1000));
      return baseElapsed + delta;
    };
    setElapsedSec(calc());
    const interval = setInterval(() => setElapsedSec(calc()), 1000);
    return () => clearInterval(interval);
  }, [isOpen, quest, questStatus, isPaused, baseElapsed, lastResumed]);

  if (!isOpen || !quest) return null;

  const loc = quest.locationId ? getLocationById(quest.locationId) : undefined;
  const isCompleted = quest.status === 'completed';
  const isLocked = quest.status === 'locked';
  const catColor = CATEGORY_HEX[getCategorySlug(quest.category)];

  const formatTimer = (totalSec: number) => {
    const hours = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    if (hours > 0) {
      return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={quest.name} maxWidth="md">
      <div className="space-y-5">
        {/* Badges & Meta */}
        <div className="flex items-center justify-between gap-2 flex-wrap pb-3 border-b-2 border-[#070A15]">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className="text-caption font-bold uppercase tracking-wider px-2 py-0.5 rounded-[4px] border-2 bg-[#070A15]"
              style={{ color: catColor, borderColor: catColor }}
            >
              {quest.category}
            </span>
            <DifficultyBadge difficulty={quest.difficulty} />
          </div>

          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-[4px] bg-[#070A15] border-2 border-[#8F6F2C] text-[#E8C27A] text-caption font-bold font-num">
              +{quest.xp} XP
            </span>
            <StatusBadge status={quest.status} />
          </div>
        </div>

        {/* Quest Description */}
        <div className="space-y-1.5">
          <h5 className="text-caption font-bold uppercase tracking-wider text-[#9AA0BD]">
            Nội dung nhiệm vụ:
          </h5>
          <p className="text-body text-[#F3EFE6] leading-relaxed bg-[#1F2650] p-3.5 rounded-[8px] border-2 border-[#070A15]">
            {quest.description}
          </p>
        </div>

        {/* Specific Completion Condition */}
        <div className="space-y-1.5">
          <h5 className="text-caption font-bold uppercase tracking-wider text-[#E8C27A] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Điều kiện hoàn thành xác thực:</span>
          </h5>
          <div className="p-3.5 rounded-[8px] bg-[#0A0E1B] border-2 border-[#E8C27A] text-caption sm:text-body text-[#F3EFE6] leading-relaxed font-medium">
            {quest.condition}
          </div>
        </div>

        {/* Location Lore info */}
        {loc && (
          <div className="flex items-start gap-2.5 p-3 rounded-[8px] bg-[#1F2650] border-2 border-[#070A15] text-caption text-[#9AA0BD]">
            <MapPin className="w-4 h-4 text-[#2DD4E6] shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-[#F3EFE6]">{loc.name}</span>: {loc.lore}
            </div>
          </div>
        )}

        {/* In-progress timer status */}
        {quest.status === 'in_progress' && (
          <div className={`p-3.5 rounded-[8px] border-2 flex items-center justify-between flex-wrap gap-2 bg-[#1F2650] ${
            isPaused
              ? 'border-[#E8C27A] text-[#E8C27A]'
              : 'border-[#34D3A0] text-[#34D3A0]'
          }`}>
            <div className="flex items-center gap-2">
              {isPaused ? (
                <Pause className="w-4 h-4 text-[#E8C27A]" />
              ) : (
                <Clock className="w-4 h-4 text-[#34D3A0]" />
              )}
              <span className="text-caption font-bold text-[#F3EFE6]">
                {isPaused ? 'Nhiệm vụ đang tạm dừng:' : 'Nhiệm vụ đang đếm giờ:'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="task-timer-digits font-num text-caption font-bold text-[#E8C27A] px-2.5 py-1 rounded-[4px] bg-[#070A15] border-2 border-[#070A15]">
                {formatTimer(elapsedSec)}
              </span>
              <span className={`text-caption font-body font-bold px-2 py-0.5 rounded-[4px] border-2 uppercase bg-[#070A15] ${
                isPaused
                  ? 'text-[#E8C27A] border-[#E8C27A]'
                  : 'text-[#34D3A0] border-[#34D3A0]'
              }`}>
                {isPaused ? 'Tạm dừng' : 'Đang làm'}
              </span>
            </div>
          </div>
        )}

        {/* Lock warning */}
        {isLocked && quest.lockReason && (
          <div className="flex items-center gap-2 p-3 rounded-[8px] bg-[#070A15] border-2 border-[#FF8C6B] text-caption text-[#FF8C6B]">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{quest.lockReason}</span>
          </div>
        )}

        {/* Footer Actions */}
        <div className="pt-3 flex items-center justify-end gap-2.5 border-t-2 border-[#070A15] flex-wrap">
          <Button variant="secondary" onClick={onClose}>
            Đóng
          </Button>

          {quest.status === 'todo' && onStart && (
            <Button
              variant="primary"
              icon={<Play className="w-4 h-4 fill-current" />}
              onClick={() => {
                onStart();
                onClose();
              }}
            >
              Bắt đầu
            </Button>
          )}

          {quest.status === 'in_progress' && (
            <>
              {isPaused ? (
                onResume && (
                  <Button
                    variant="primary"
                    icon={<Play className="w-4 h-4 fill-current" />}
                    onClick={onResume}
                  >
                    Tiếp tục làm
                  </Button>
                )
              ) : (
                onPause && (
                  <Button
                    variant="secondary"
                    icon={<Pause className="w-4 h-4 text-[#E8C27A]" />}
                    onClick={() => onPause(elapsedSec)}
                  >
                    Tạm dừng
                  </Button>
                )
              )}

              {onAbandon && (
                confirmAbandon ? (
                  <div className="flex items-center gap-1.5">
                    <Button
                      variant="danger"
                      onClick={() => {
                        setConfirmAbandon(false);
                        onAbandon();
                        onClose();
                      }}
                    >
                      Xác nhận bỏ cuộc
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={() => setConfirmAbandon(false)}
                      className="text-caption"
                    >
                      Hủy
                    </Button>
                  </div>
                ) : (
                  <Button
                    variant="secondary"
                    icon={<Flag className="w-4 h-4 text-[#FF8C6B]" />}
                    onClick={() => setConfirmAbandon(true)}
                    className="text-[#FF8C6B] border-[#FF8C6B] hover:bg-[#1F2650] hover:text-[#F3EFE6]"
                  >
                    Bỏ cuộc
                  </Button>
                )
              )}
            </>
          )}

          {quest.status === 'in_progress' && onComplete && (
            <Button
              variant={quest.isBoss ? 'gold' : 'primary'}
              icon={<Check className="w-4 h-4" />}
              onClick={() => {
                onComplete();
                onClose();
              }}
            >
              {quest.activeTaskState?.isReplay
                ? 'Xác nhận hoàn thành (Làm lại - 0 XP)'
                : `Xác nhận hoàn thành (+${quest.xp} XP)`}
            </Button>
          )}

          {isCompleted && (
            <div className="flex items-center gap-2 flex-wrap">
              <div className="text-caption font-bold text-[#34D3A0] flex items-center gap-1">
                <Check className="w-4 h-4" />
                <span>Đã hoàn thành</span>
              </div>
              {onStart && (
                <Button
                  variant="secondary"
                  icon={<RotateCcw className="w-4 h-4 text-[#62B6F7]" />}
                  onClick={() => {
                    onStart();
                    onClose();
                  }}
                >
                  Làm lại (0 XP)
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
};

