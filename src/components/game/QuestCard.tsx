import React, { useState, useEffect } from 'react';
import { Card } from '../ui/Card.js';
import { DifficultyBadge, StatusBadge } from '../ui/Badge.js';
import { Button } from '../ui/Button.js';
import { DifficultyLevel } from '../../config/progression.js';
import { ActiveTaskState } from '../../store/types.js';
import { CATEGORY_HEX, getCategorySlug, isAsciiDisplay } from '../../domain/themeColors.js';
import { Check, Clock, Play, Pause, Lock, ChevronRight, RotateCcw, Flag } from 'lucide-react';

export interface QuestCardProps {
  id: string;
  name: string;
  description: string;
  category: string;
  difficulty: DifficultyLevel;
  xp: number;
  status: 'todo' | 'in_progress' | 'completed' | 'locked' | 'overdue';
  startedAt?: string;
  dueAt?: string;
  activeTaskState?: ActiveTaskState;
  isBoss?: boolean;
  lockReason?: string;
  themeColor?: string;
  themeAccentColor?: string;
  themeRgb?: string;
  sourceLabel?: string;
  onStart?: () => void;
  onReplay?: () => void;
  onPause?: (currentElapsed?: number) => void;
  onResume?: () => void;
  onResetTimer?: () => void;
  onAbandon?: () => void;
  onComplete?: () => void;
  onClickDetail?: () => void;
}

export const QuestCard: React.FC<QuestCardProps> = ({
  id: _id,
  name,
  description,
  category,
  difficulty,
  xp,
  status,
  startedAt,
  activeTaskState,
  isBoss = false,
  lockReason,
  themeAccentColor,
  sourceLabel,
  onStart,
  onReplay,
  onPause,
  onResume,
  onResetTimer,
  onAbandon,
  onComplete,
  onClickDetail,
}) => {
  const isPaused = activeTaskState?.isPaused ?? false;
  const baseElapsed = activeTaskState?.elapsedSeconds ?? 0;
  const lastResumed = activeTaskState?.lastResumedAt || startedAt;

  const [confirmAbandon, setConfirmAbandon] = useState(false);

  // Individual timer starting from 0 for this quest
  const [elapsedSec, setElapsedSec] = useState<number>(() => {
    if (status !== 'in_progress') return 0;
    if (isPaused) return baseElapsed;
    if (lastResumed) {
      const delta = Math.max(0, Math.floor((Date.now() - new Date(lastResumed).getTime()) / 1000));
      return baseElapsed + delta;
    }
    return baseElapsed;
  });

  useEffect(() => {
    if (status !== 'in_progress') {
      setElapsedSec(0);
      setConfirmAbandon(false);
      return;
    }

    if (isPaused) {
      setElapsedSec(baseElapsed);
      return;
    }

    const calcCurrent = () => {
      if (!lastResumed) return baseElapsed;
      const delta = Math.max(0, Math.floor((Date.now() - new Date(lastResumed).getTime()) / 1000));
      return baseElapsed + delta;
    };

    setElapsedSec(calcCurrent());
    const interval = setInterval(() => {
      setElapsedSec(calcCurrent());
    }, 1000);

    return () => clearInterval(interval);
  }, [status, isPaused, baseElapsed, lastResumed]);

  const formatTimer = (totalSec: number) => {
    const hours = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    if (hours > 0) {
      return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const isCompleted = status === 'completed';
  const isLocked = status === 'locked';
  const catSlug = getCategorySlug(category);
  const catHex = CATEGORY_HEX[catSlug];
  const badgeAccent = themeAccentColor || catHex;
  const titleFontClass = isAsciiDisplay(name) ? 'font-display' : 'font-heading';
  const sourceFontClass = sourceLabel && isAsciiDisplay(sourceLabel) ? 'font-display' : 'font-body';

  const updateMouseSpot = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isCompleted || isLocked) return;
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--quest-mouse-x', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--quest-mouse-y', `${e.clientY - rect.top}px`);
  };

  return (
    <Card
      variant={isCompleted ? 'surface' : isBoss ? 'gold' : 'interactive'}
      category={category}
      data-status={status}
      data-daily-tag={sourceLabel === 'Daily' ? 'true' : undefined}
      onMouseEnter={updateMouseSpot}
      onMouseMove={updateMouseSpot}
      className={`quest-card overflow-hidden p-5 transition-transform duration-150 ${
        isCompleted ? 'opacity-80' : ''
      }`}
    >
      <div className="flex flex-col gap-4 min-w-0 relative z-[2]">
        {/* Header row: Source Label, Category & Difficulty & XP Badge */}
        <div className="flex items-center justify-between gap-2 flex-wrap min-w-0">
          <div className="flex flex-wrap items-center gap-2 min-w-0 max-w-full">
            {sourceLabel && (
              <span
                className={`quest-source-badge inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[4px] border-2 text-caption font-bold max-w-full min-w-0 bg-[#1F2650] ${sourceFontClass}`}
                style={{
                  color: isCompleted ? '#9AA0BD' : '#F3EFE6',
                  borderColor: isCompleted ? '#8E93AD' : badgeAccent,
                }}
              >
                <span
                  aria-hidden="true"
                  className="w-1.5 h-1.5 rounded-[2px] shrink-0"
                  style={{ backgroundColor: isCompleted ? '#8E93AD' : badgeAccent }}
                />
                <span className="truncate">{sourceLabel}</span>
              </span>
            )}
            <span
              className="text-caption font-bold uppercase tracking-wider px-2 py-0.5 rounded-[4px] border-2 bg-[#070A15]"
              style={{
                color: isCompleted ? '#9AA0BD' : badgeAccent,
                borderColor: isCompleted ? '#8E93AD' : badgeAccent,
              }}
            >
              {category}
            </span>
            <DifficultyBadge
              difficulty={difficulty}
              className={isCompleted ? 'grayscale opacity-70 shadow-none!' : ''}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {activeTaskState?.isReplay ? (
              <span className="px-2 py-0.5 rounded-[4px] bg-[#1F2650] border-2 border-[#62B6F7] text-[#62B6F7] text-caption font-bold font-body">
                Làm lại (<span className="font-num">0 XP</span>)
              </span>
            ) : (
              <span
                className={`px-2 py-0.5 rounded-[4px] border-2 text-caption font-bold font-num ${
                  isCompleted
                    ? 'bg-[#1F2650] border-[#8E93AD] text-[#9AA0BD]'
                    : 'bg-[#070A15] border-[#8F6F2C] text-[#E8C27A]'
                }`}
              >
                +{xp} XP
              </span>
            )}
            <StatusBadge status={status} />
          </div>
        </div>

        {/* Quest Title & Description */}
        <div
          onClick={onClickDetail}
          className="quest-card-body cursor-pointer group select-none"
          role="button"
          tabIndex={0}
          onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClickDetail?.(); } }}
        >
          <div className="flex items-center justify-between">
            <h4
              className={`font-bold ${titleFontClass} text-lg transition-colors flex items-center gap-1.5 ${
                isCompleted
                  ? 'line-through text-[#9AA0BD] group-hover:text-[#F3EFE6]'
                  : 'text-[#F3EFE6] group-hover:text-[#E8C27A]'
              }`}
            >
              {isBoss && (
                <span className={isCompleted ? 'text-[#9AA0BD] grayscale' : 'text-[#E8C27A]'}>👑</span>
              )}
              <span>{name}</span>
            </h4>
            <ChevronRight
              className={`w-4 h-4 text-[#9AA0BD] transition-transform group-hover:translate-x-0.5 shrink-0 ${
                isCompleted ? 'group-hover:text-[#F3EFE6]' : 'group-hover:text-[#E8C27A]'
              }`}
            />
          </div>
          <p className={`text-body mt-2 leading-relaxed ${isCompleted ? 'text-[#9AA0BD]/80' : 'text-[#9AA0BD]'}`}>
            {description}
          </p>
        </div>

        {/* Real-time individual quest timer */}
        {status === 'in_progress' && (
          <div className="flex items-center justify-between flex-wrap gap-2 pt-1">
            <div className={`flex items-center gap-1.5 text-caption font-body font-bold px-3 py-1.5 rounded-[6px] border-2 ${
              isPaused
                ? 'bg-[#1F2650] border-[#E8C27A] text-[#E8C27A]'
                : 'bg-[#1F2650] border-[#34D3A0] text-[#34D3A0]'
            }`}>
              {isPaused ? (
                <Pause className="w-3.5 h-3.5 text-[#E8C27A] shrink-0" />
              ) : (
                <Clock className="w-3.5 h-3.5 text-[#34D3A0] shrink-0" />
              )}
              <span>
                {isPaused ? 'Đang tạm dừng:' : 'Đang thực hiện:'}{' '}
                <strong className="task-timer-digits text-[#F3EFE6] font-num text-caption tracking-wider">
                  {formatTimer(elapsedSec)}
                </strong>
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <span className={`px-2 py-0.5 rounded-[4px] text-caption font-bold uppercase font-body tracking-wider border-2 ${
                isPaused
                  ? 'bg-[#070A15] text-[#E8C27A] border-[#E8C27A]'
                  : 'bg-[#070A15] text-[#34D3A0] border-[#34D3A0]'
              }`}>
                {isPaused ? 'Tạm dừng' : 'Đang tính giờ'}
              </span>

              {onResetTimer && elapsedSec > 0 && (
                <button
                  type="button"
                  onClick={onResetTimer}
                  title="Đặt lại bộ đếm về 0"
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center p-1 rounded-[6px] border-2 border-[#070A15] bg-[#1F2650] text-[#9AA0BD] hover:text-[#F3EFE6] hover:border-[#E8C27A] transition-colors cursor-pointer"
                  aria-label="Đặt lại bộ đếm giờ về 0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        )}

        {isLocked && lockReason && (
          <div className="flex items-center gap-1.5 text-caption text-[#FF8C6B] bg-[#070A15] px-2.5 py-1.5 rounded-[6px] border-2 border-[#FF8C6B]">
            <Lock className="w-3.5 h-3.5 shrink-0" />
            <span>{lockReason}</span>
          </div>
        )}

        {/* Action Button Row */}
        <div
          className={`quest-actions flex items-center justify-end gap-2 pt-3 border-t-2 flex-wrap ${
            isCompleted ? 'border-[#070A15]/70' : 'border-[#070A15]'
          }`}
        >
          {onClickDetail && (
            <Button
              variant="secondary"
              size="sm"
              onClick={onClickDetail}
              className="whitespace-nowrap"
            >
              Chi tiết
            </Button>
          )}

          {status === 'todo' && onStart && (
            <Button
              variant="primary"
              size="sm"
              icon={<Play className="w-3.5 h-3.5 fill-current" />}
              onClick={onStart}
            >
              Bắt đầu
            </Button>
          )}

          {status === 'in_progress' && (
            <>
              {isPaused ? (
                onResume && (
                  <Button
                    variant="primary"
                    size="sm"
                    icon={<Play className="w-3.5 h-3.5 fill-current" />}
                    onClick={onResume}
                  >
                    Tiếp tục
                  </Button>
                )
              ) : (
                onPause && (
                  <Button
                    variant="secondary"
                    size="sm"
                    icon={<Pause className="w-3.5 h-3.5 text-[#E8C27A]" />}
                    onClick={() => onPause(elapsedSec)}
                  >
                    Tạm dừng
                  </Button>
                )
              )}

              {onAbandon && (
                confirmAbandon ? (
                  <div className="flex items-center gap-1">
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => {
                        setConfirmAbandon(false);
                        onAbandon();
                      }}
                      className="px-2.5 text-caption font-bold"
                    >
                      Bỏ cuộc?
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setConfirmAbandon(false)}
                      className="px-2 text-caption"
                    >
                      Hủy
                    </Button>
                  </div>
                ) : (
                  <Button
                    variant="secondary"
                    size="sm"
                    icon={<Flag className="w-3.5 h-3.5 text-[#FF8C6B]" />}
                    onClick={() => setConfirmAbandon(true)}
                    className="text-[#FF8C6B] border-[#FF8C6B] hover:bg-[#1F2650] hover:text-[#F3EFE6]"
                    title="Bỏ cuộc nhiệm vụ này và đặt lại từ đầu"
                  >
                    Bỏ cuộc
                  </Button>
                )
              )}
            </>
          )}

          {status === 'in_progress' && onComplete && (
            <Button
              variant={isBoss ? 'gold' : 'primary'}
              size="sm"
              icon={<Check className="w-4 h-4" />}
              onClick={onComplete}
            >
              {activeTaskState?.isReplay ? 'Hoàn thành lại (0 XP)' : 'Hoàn thành'}
            </Button>
          )}

          {isCompleted && (
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-1 text-caption font-bold text-[#34D3A0] py-1 px-2 rounded-[4px] border-2 border-[#34D3A0] bg-[#070A15]">
                <Check className="w-4 h-4" />
                <span>Đã nhận <span className="font-num">+{xp} XP</span></span>
              </div>
              {(onReplay || onStart) && (
                <Button
                  variant="secondary"
                  size="sm"
                  icon={<RotateCcw className="w-3.5 h-3.5 text-[#62B6F7]" />}
                  onClick={onReplay || onStart}
                  title="Làm lại nhiệm vụ này (rèn luyện, 0 XP)"
                >
                  Làm lại
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    </Card>
  );
};

