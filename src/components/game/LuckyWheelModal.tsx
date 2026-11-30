import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { Sparkles, X, RotateCw, Gift, Mail } from 'lucide-react';
import {
  WHEEL_PRIZES,
  WHEEL_UNLOCK_LEVEL,
  WheelPrizeDef,
} from '../../data/wheelPrizes.js';
import {
  StoredWheelWin,
  computeSpinTargetRotation,
  describeWheelWedgePath,
  pickWeightedPrize,
  polarToCartesian,
  readStoredWheelWin,
  saveStoredWheelWin,
} from '../../domain/wheel.js';
import { LuckyWheelCardBanner, WheelPrizeMedia, WheelSegmentSprite } from './WheelIcons.js';

export interface LuckyWheelModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentLevel: number;
  openTarget?: 'wheel' | 'prizes';
}

const SPIN_DURATION_MS = 4500;
const REDUCED_SPIN_DURATION_MS = 320;
const SLICE_COUNT = WHEEL_PRIZES.length;
const SLICE_DEG = 360 / SLICE_COUNT;

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export const LuckyWheelModal: React.FC<LuckyWheelModalProps> = ({
  isOpen,
  onClose,
  currentLevel,
  openTarget = 'wheel',
}) => {
  const navigate = useNavigate();
  const safeLevel = Math.max(1, Number.isFinite(currentLevel) ? Math.floor(currentLevel) : 1);
  const isUnlocked = safeLevel >= WHEEL_UNLOCK_LEVEL;
  const remainingLevels = Math.max(0, WHEEL_UNLOCK_LEVEL - safeLevel);

  const [storedRealWin, setStoredRealWin] = useState<StoredWheelWin | null>(() => readStoredWheelWin());
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotationDeg, setRotationDeg] = useState(0);
  const [useReducedSpin, setUseReducedSpin] = useState(false);
  const [reducedFading, setReducedFading] = useState(false);
  const [trialBonusSpins, setTrialBonusSpins] = useState(0);
  const [spinResult, setSpinResult] = useState<{
    prize: WheelPrizeDef;
    mode: 'real' | 'trial';
    sparkleBurstKey: number;
  } | null>(null);

  const modalRef = useRef<HTMLDivElement>(null);
  const prizeListRef = useRef<HTMLDivElement>(null);
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);
  const spinTimerRef = useRef<number | null>(null);
  const fadeTimerRef = useRef<number | null>(null);
  const isSpinningRef = useRef(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  isSpinningRef.current = isSpinning;

  const clearTimers = useCallback(() => {
    if (spinTimerRef.current !== null) {
      window.clearTimeout(spinTimerRef.current);
      spinTimerRef.current = null;
    }
    if (fadeTimerRef.current !== null) {
      window.clearTimeout(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
  }, []);

  // Sync saved real win and scroll to prizes if opened via "chi tiết >"
  useEffect(() => {
    if (!isOpen) return;
    const saved = readStoredWheelWin();
    setStoredRealWin(saved);
    setUseReducedSpin(prefersReducedMotion());
    setReducedFading(false);

    if (isUnlocked && saved) {
      const matched = WHEEL_PRIZES.find(p => p.id === saved.prizeId) || null;
      if (matched) {
        setSpinResult({ prize: matched, mode: 'real', sparkleBurstKey: 0 });
      }
    } else if (!isUnlocked && spinResult?.mode === 'real') {
      setSpinResult(null);
    }

    if (openTarget === 'prizes') {
      const scrollTimer = window.setTimeout(() => {
        prizeListRef.current?.scrollIntoView({
          behavior: prefersReducedMotion() ? 'auto' : 'smooth',
          block: 'start',
        });
      }, 90);
      return () => window.clearTimeout(scrollTimer);
    }
  }, [isOpen, isUnlocked, openTarget]);

  // Body scroll lock, ESC key, Focus Trap, and Focus Restoration
  useEffect(() => {
    if (!isOpen) return;

    previouslyFocusedRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      if (modalRef.current && !modalRef.current.contains(document.activeElement)) {
        modalRef.current.focus();
      }
    }, 30);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        if (!isSpinningRef.current) {
          onCloseRef.current();
        }
        return;
      }

      if (event.key === 'Tab' && modalRef.current) {
        const focusables = Array.from(
          modalRef.current.querySelectorAll<HTMLElement>(
            'button:not(:disabled), a[href], [tabindex]:not([tabindex="-1"])'
          )
        ).filter(el => el.offsetParent !== null);

        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (event.shiftKey) {
          if (document.activeElement === first || document.activeElement === modalRef.current) {
            event.preventDefault();
            last.focus();
          }
        } else if (document.activeElement === last || document.activeElement === modalRef.current) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      clearTimers();
      isSpinningRef.current = false;
      setIsSpinning(false);
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      if (previouslyFocusedRef.current?.isConnected) {
        previouslyFocusedRef.current.focus({ preventScroll: true });
      }
    };
  }, [isOpen, clearTimers]);

  const handleRequestClose = useCallback(() => {
    if (isSpinningRef.current) return;
    clearTimers();
    onClose();
  }, [clearTimers, onClose]);

  const handleSpin = useCallback(() => {
    if (isSpinningRef.current) return;
    if (isUnlocked && storedRealWin) return;

    clearTimers();
    const reduced = prefersReducedMotion();
    setUseReducedSpin(reduced);

    const { prize, index } = pickWeightedPrize(WHEEL_PRIZES);
    const nextRot = computeSpinTargetRotation(rotationDeg, index, SLICE_COUNT);
    const mode: 'real' | 'trial' = isUnlocked ? 'real' : 'trial';

    setSpinResult(null);
    setIsSpinning(true);
    isSpinningRef.current = true;

    if (reduced) {
      setReducedFading(true);
      setRotationDeg(nextRot);
      fadeTimerRef.current = window.setTimeout(() => {
        setReducedFading(false);
      }, Math.min(200, REDUCED_SPIN_DURATION_MS));
    } else {
      setRotationDeg(nextRot);
    }

    const duration = reduced ? REDUCED_SPIN_DURATION_MS : SPIN_DURATION_MS;
    spinTimerRef.current = window.setTimeout(() => {
      spinTimerRef.current = null;
      setIsSpinning(false);
      isSpinningRef.current = false;

      if (prize.isExtraSpin) {
        setTrialBonusSpins(prev => prev + 1);
      } else if (mode === 'real') {
        const record: StoredWheelWin = {
          prizeId: prize.id,
          prizeLabel: prize.label,
          spunAt: new Date().toISOString(),
        };
        saveStoredWheelWin(record);
        setStoredRealWin(record);
      }

      setSpinResult({
        prize,
        mode,
        sparkleBurstKey: Date.now(),
      });
    }, duration);
  }, [clearTimers, isUnlocked, rotationDeg, storedRealWin]);

  const handleGoContact = () => {
    if (isSpinningRef.current) return;
    clearTimers();
    onClose();
    navigate('/contact');
  };

  // Precompute 8 SVG wheel segments + rim dots
  const wheelGeometry = useMemo(() => {
    const cx = 180;
    const cy = 180;
    const sliceRadius = 148;
    const iconRadius = 104;
    const dotRadius = 160;
    const dotCount = 16;

    const slices = WHEEL_PRIZES.map((prize, idx) => {
      const startDeg = idx * SLICE_DEG;
      const endDeg = (idx + 1) * SLICE_DEG;
      const midDeg = (idx + 0.5) * SLICE_DEG;
      const path = describeWheelWedgePath(cx, cy, sliceRadius, startDeg, endDeg);
      const dividerEnd = polarToCartesian(cx, cy, sliceRadius, startDeg);
      const iconPos = polarToCartesian(cx, cy, iconRadius, midDeg);
      return {
        prize,
        idx,
        path,
        dividerEnd,
        iconPos,
        midDeg,
      };
    });

    const dots = Array.from({ length: dotCount }, (_, i) => {
      const angle = i * (360 / dotCount);
      return polarToCartesian(cx, cy, dotRadius, angle);
    });

    return { cx, cy, sliceRadius, slices, dots };
  }, []);

  if (!isOpen) return null;

  const isRealLockedAfterSpin = isUnlocked && Boolean(storedRealWin);
  const statusText = !isUnlocked
    ? `Chế độ quay thử (còn ${remainingLevels} cấp nữa để mở lượt thật)`
    : isRealLockedAfterSpin
      ? 'Bạn đã hoàn tất lượt quay thật (chỉ quay 1 lần mỗi tài khoản)'
      : 'Bạn có 1 lượt quay thật';
  const statusChip = !isUnlocked ? 'QUAY THỬ' : isRealLockedAfterSpin ? 'ĐÃ QUAY' : 'LƯỢT THẬT';

  return createPortal(
    <div
      className="rw-modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rw-modal-title"
      onClick={e => {
        if (e.target === e.currentTarget) handleRequestClose();
      }}
    >
      <div
        ref={modalRef}
        tabIndex={-1}
        className="rw-modal-container"
      >
        {/* 1. Header */}
        <div className="rw-modal-header">
          <div className="rw-modal-title-wrap">
            <Sparkles className="rw-title-icon w-5 h-5 shrink-0" aria-hidden="true" />
            <h3 id="rw-modal-title" className="rw-modal-title">
              Vòng Quay May Mắn · LV.30
            </h3>
          </div>
          <button
            type="button"
            onClick={handleRequestClose}
            disabled={isSpinning}
            aria-label="Đóng hộp thoại"
            className="rw-close-btn"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="rw-modal-body">
          {/* 2. Status Bar */}
          <div className="rw-status-bar">
            <span className="rw-status-text">
              {statusText}
              {!isUnlocked && trialBonusSpins > 0 && (
                <strong className="rw-bonus-note"> (+{trialBonusSpins} lượt thêm)</strong>
              )}
            </span>
            <span className={`rw-status-chip ${isUnlocked ? 'is-real' : 'is-trial'}`}>
              {statusChip}
            </span>
          </div>

          {/* 3. Wheel Stage */}
          <div className="rw-wheel-stage">
            <div className={`rw-wheel-box ${reducedFading ? 'is-reduced-fading' : ''}`}>
              {/* Fixed Pointer at Top */}
              <svg
                viewBox="0 0 40 36"
                className={`rw-pointer ${isSpinning && !useReducedSpin ? 'is-spinning' : ''}`}
                aria-hidden="true"
              >
                <g className="rw-navy-only">
                  <path
                    d="M20 33 L6 6 Q5 3 9 3 H31 Q35 3 34 6 Z"
                    fill="#F57C1F"
                    stroke="#FFE98F"
                    strokeWidth="2.4"
                    strokeLinejoin="round"
                  />
                </g>
                <g className="rw-pixel-only" shapeRendering="crispEdges">
                  <polygon points="20,33 5,5 35,5" fill="#070A15" />
                  <rect x="7" y="5" width="26" height="5" fill="#FF8C6B" />
                  <rect x="10" y="10" width="20" height="5" fill="#FF8C6B" />
                  <rect x="13" y="15" width="14" height="5" fill="#FF8C6B" />
                  <rect x="16" y="20" width="8" height="5" fill="#FF8C6B" />
                  <rect x="18" y="25" width="4" height="5" fill="#FF8C6B" />
                  <rect x="11" y="7" width="12" height="3" fill="#FFB59E" />
                </g>
              </svg>

              {/* Rotating Wheel SVG */}
              <div
                className={`rw-wheel-spinner ${useReducedSpin ? 'is-reduced' : ''}`}
                style={{ transform: `rotate(${rotationDeg}deg)` }}
              >
                <svg viewBox="0 0 360 360" className="rw-wheel-svg" aria-label="Vòng quay may mắn 8 phần thưởng">
                  {/* Outer Rim */}
                  <circle cx={wheelGeometry.cx} cy={wheelGeometry.cy} r="172" className="rw-rim-ink" />
                  <circle cx={wheelGeometry.cx} cy={wheelGeometry.cy} r="168" className="rw-rim-outer" />
                  <circle cx={wheelGeometry.cx} cy={wheelGeometry.cy} r="151" className="rw-rim-inner-border" />

                  {/* 8 Slices */}
                  {wheelGeometry.slices.map(({ prize, idx, path, dividerEnd, iconPos, midDeg }) => (
                    <g key={prize.id}>
                      <path
                        d={path}
                        className={idx % 2 === 0 ? 'rw-slice-light' : 'rw-slice-dark'}
                      />
                      <line
                        x1={wheelGeometry.cx}
                        y1={wheelGeometry.cy}
                        x2={dividerEnd.x}
                        y2={dividerEnd.y}
                        className="rw-slice-divider"
                      />
                      <g transform={`translate(${iconPos.x.toFixed(2)}, ${iconPos.y.toFixed(2)}) rotate(${midDeg})`}>
                        <WheelSegmentSprite prize={prize} />
                      </g>
                    </g>
                  ))}

                  {/* Inner clip ring */}
                  <circle cx={wheelGeometry.cx} cy={wheelGeometry.cy} r={wheelGeometry.sliceRadius} fill="none" className="rw-slice-ring" />

                  {/* Rim Dots */}
                  {wheelGeometry.dots.map((dot, i) => (
                    <g key={i} transform={`translate(${dot.x.toFixed(2)}, ${dot.y.toFixed(2)})`}>
                      <circle r="4" className="rw-rim-dot rw-navy-only" />
                      <rect x="-3" y="-3" width="6" height="6" className="rw-rim-dot rw-pixel-only" />
                    </g>
                  ))}
                </svg>
              </div>

              {/* Fixed Center Teardrop / Flame Hub */}
              <svg viewBox="0 0 68 78" className="rw-center-hub" aria-hidden="true">
                <g className="rw-navy-only">
                  <path
                    d="M34 4 C40 18 56 30 56 46 A22 22 0 1 1 12 46 C12 30 28 18 34 4 Z"
                    fill="#F57C1F"
                    stroke="#FFE98F"
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M32 16 C35 25 44 33 44 44 A11 11 0 0 1 23 47 C23 36 29 25 32 16 Z"
                    fill="#FF9E3D"
                    opacity="0.85"
                  />
                  <circle cx="27" cy="40" r="4" fill="#FFE98F" opacity="0.6" />
                </g>
                <g className="rw-pixel-only" shapeRendering="crispEdges">
                  {/* Stepped pixel teardrop with 3px-equivalent crisp ink border */}
                  <rect x="30" y="4" width="8" height="6" fill="#070A15" />
                  <rect x="26" y="10" width="16" height="6" fill="#070A15" />
                  <rect x="20" y="16" width="28" height="8" fill="#070A15" />
                  <rect x="14" y="24" width="40" height="12" fill="#070A15" />
                  <rect x="10" y="36" width="48" height="20" fill="#070A15" />
                  <rect x="14" y="56" width="40" height="10" fill="#070A15" />
                  <rect x="22" y="66" width="24" height="6" fill="#070A15" />

                  {/* Inner coral fill */}
                  <rect x="32" y="10" width="4" height="6" fill="#FF8C6B" />
                  <rect x="26" y="16" width="16" height="8" fill="#FF8C6B" />
                  <rect x="20" y="24" width="28" height="12" fill="#FF8C6B" />
                  <rect x="16" y="36" width="36" height="20" fill="#FF8C6B" />
                  <rect x="20" y="56" width="28" height="8" fill="#FF8C6B" />
                  <rect x="26" y="64" width="16" height="4" fill="#FF8C6B" />

                  {/* Highlight pixels */}
                  <rect x="24" y="28" width="8" height="8" fill="#FFB59E" />
                  <rect x="22" y="36" width="8" height="10" fill="#FFB59E" />
                </g>
              </svg>
            </div>
          </div>

          {/* 4 & 6. Action Button OR Result Panel */}
          <div aria-live="polite" className="rw-outcome-region">
            {!spinResult ? (
              <div className="rw-spin-action-wrap">
                <button
                  type="button"
                  onClick={handleSpin}
                  disabled={isSpinning || isRealLockedAfterSpin}
                  className="rw-spin-btn"
                >
                  <RotateCw className={`w-5 h-5 shrink-0 ${isSpinning ? 'animate-spin' : ''}`} aria-hidden="true" />
                  <span>
                    {isSpinning
                      ? 'Đang Quay...'
                      : isUnlocked
                        ? 'Quay Ngay'
                        : 'Quay Thử Ngay'}
                  </span>
                </button>
              </div>
            ) : (
              <div key={spinResult.sparkleBurstKey} className="rw-result-panel">
                <div className="rw-sparkles" aria-hidden="true">
                  <span className="rw-sparkle rw-s1" />
                  <span className="rw-sparkle rw-s2" />
                  <span className="rw-sparkle rw-s3" />
                  <span className="rw-sparkle rw-s4" />
                  <span className="rw-sparkle rw-s5" />
                  <span className="rw-sparkle rw-s6" />
                </div>

                <div className="rw-result-thumb">
                  <WheelPrizeMedia prize={spinResult.prize} size="lg" />
                </div>

                <h4 className="rw-result-title">{spinResult.prize.label}</h4>

                {spinResult.prize.isExtraSpin ? (
                  <>
                    <p className="rw-result-desc">
                      Bạn được thêm 1 lượt quay thử!
                    </p>
                    <div className="rw-result-actions">
                      <button
                        type="button"
                        onClick={handleSpin}
                        className="rw-spin-btn"
                      >
                        <RotateCw className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Quay tiếp</span>
                      </button>
                    </div>
                  </>
                ) : spinResult.mode === 'real' ? (
                  <>
                    <p className="rw-result-desc">
                      Chúc mừng! Bạn quay trúng <strong>{spinResult.prize.label}</strong>. Hãy liên hệ qua trang web (mục{' '}
                      <strong>Liên Hệ &amp; FAQ</strong>) để nhận thưởng.
                    </p>
                    <div className="rw-result-actions">
                      <button
                        type="button"
                        onClick={handleGoContact}
                        className="rw-spin-btn"
                      >
                        <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Đến trang Liên Hệ</span>
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <p className="rw-result-desc">
                      Đây là lượt quay thử, bạn quay trúng <strong>{spinResult.prize.label}</strong>. Đạt LV.30 để quay thật. Phần thưởng thật sẽ nhận qua trang{' '}
                      <strong>Liên Hệ &amp; FAQ</strong>.
                    </p>
                    <div className="rw-result-actions">
                      <button
                        type="button"
                        onClick={handleSpin}
                        className="rw-spin-btn"
                      >
                        <RotateCw className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Quay thử lại</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Prize Showcase List (scroll target for "chi tiết >") */}
          <div id="rw-prize-list" ref={prizeListRef} className="rw-prize-list-section">
            <div className="rw-prize-list-header">
              <Gift className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Danh sách 8 phần quà Vòng Quay LV.30</span>
            </div>
            <div className="rw-prize-grid">
              {WHEEL_PRIZES.map(prize => (
                <div key={prize.id} className="rw-prize-item">
                  <div className="rw-prize-item-thumb">
                    <WheelPrizeMedia prize={prize} size="sm" />
                  </div>
                  <span className="rw-prize-item-name">{prize.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 5. Footer */}
        <div className="rw-modal-footer">
          <button
            type="button"
            onClick={handleRequestClose}
            disabled={isSpinning}
            className="rw-close-footer-btn"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export { LuckyWheelCardBanner };
