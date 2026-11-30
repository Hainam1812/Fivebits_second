import { WHEEL_PRIZES, WHEEL_REAL_SPIN_STORAGE_KEY, WheelPrizeDef } from '../data/wheelPrizes.js';

export interface StoredWheelWin {
  prizeId: string;
  prizeLabel: string;
  spunAt: string;
}

export function pickWeightedPrize<T extends { weight: number }>(
  prizes: readonly T[],
  rng: () => number = Math.random
): { prize: T; index: number } {
  if (prizes.length === 0) {
    throw new Error('Cannot pick from an empty prize list');
  }

  let totalWeight = 0;
  let firstValidIndex = -1;
  for (let i = 0; i < prizes.length; i++) {
    const w = prizes[i].weight;
    if (Number.isFinite(w) && w > 0) {
      totalWeight += w;
      if (firstValidIndex === -1) firstValidIndex = i;
    }
  }

  if (totalWeight <= 0 || firstValidIndex === -1) {
    return { prize: prizes[0], index: 0 };
  }

  const raw = rng();
  const clamped = Number.isFinite(raw) ? Math.min(0.999999999999, Math.max(0, raw)) : 0;
  let threshold = clamped * totalWeight;

  let lastValidIndex = firstValidIndex;
  for (let i = 0; i < prizes.length; i++) {
    const w = prizes[i].weight;
    if (!Number.isFinite(w) || w <= 0) continue;
    lastValidIndex = i;
    threshold -= w;
    if (threshold < 0) {
      return { prize: prizes[i], index: i };
    }
  }

  return { prize: prizes[lastValidIndex], index: lastValidIndex };
}

/**
 * Tính góc xoay đích (độ theo chiều kim đồng hồ) để kim cố định ở đỉnh (12 giờ)
 * dừng đúng bên trong ô `prizeIndex` (cách mép ô một khoảng an toàn), quay tối thiểu `minFullTurns` vòng.
 */
export function computeSpinTargetRotation(
  currentRotationDeg: number,
  prizeIndex: number,
  prizeCount: number,
  rng: () => number = Math.random,
  minFullTurns = 5
): number {
  const safeCount = Math.max(1, prizeCount);
  const safeIndex = ((prizeIndex % safeCount) + safeCount) % safeCount;
  const sliceDeg = 360 / safeCount;
  const centerDeg = (safeIndex + 0.5) * sliceDeg;

  // Lệch ngẫu nhiên nhỏ trong ô (±28% bề rộng ô, luôn cách mép tối thiểu 22%)
  const raw = rng();
  const clamped = Number.isFinite(raw) ? Math.min(1, Math.max(0, raw)) : 0.5;
  const jitterDeg = (clamped * 2 - 1) * (sliceDeg * 0.28);

  const wheelAngleUnderNeedle = ((centerDeg + jitterDeg) % 360 + 360) % 360;
  const desiredMod = (360 - wheelAngleUnderNeedle) % 360;
  const currentMod = ((currentRotationDeg % 360) + 360) % 360;
  const deltaMod = (desiredMod - currentMod + 360) % 360;
  const extraTurns = Math.max(5, Math.floor(minFullTurns)) + (clamped >= 0.5 ? 1 : 0);

  return currentRotationDeg + extraTurns * 360 + deltaMod;
}

/**
 * Xác định ô đang nằm dưới kim cố định ở đỉnh (12 giờ) tại góc xoay `rotationDeg`.
 */
export function getPrizeIndexAtRotation(rotationDeg: number, prizeCount: number): number {
  const safeCount = Math.max(1, prizeCount);
  const sliceDeg = 360 / safeCount;
  const wheelAngle = ((360 - (rotationDeg % 360)) + 360) % 360;
  return Math.floor(wheelAngle / sliceDeg) % safeCount;
}

export function polarToCartesian(
  cx: number,
  cy: number,
  radius: number,
  angleDegClockwiseFromTop: number
): { x: number; y: number } {
  const rad = ((angleDegClockwiseFromTop - 90) * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(rad),
    y: cy + radius * Math.sin(rad),
  };
}

export function describeWheelWedgePath(
  cx: number,
  cy: number,
  radius: number,
  startAngleDeg: number,
  endAngleDeg: number
): string {
  const start = polarToCartesian(cx, cy, radius, endAngleDeg);
  const end = polarToCartesian(cx, cy, radius, startAngleDeg);
  const largeArcFlag = endAngleDeg - startAngleDeg <= 180 ? '0' : '1';
  return [
    'M',
    cx,
    cy,
    'L',
    start.x.toFixed(3),
    start.y.toFixed(3),
    'A',
    radius,
    radius,
    0,
    largeArcFlag,
    0,
    end.x.toFixed(3),
    end.y.toFixed(3),
    'Z',
  ].join(' ');
}

export function readStoredWheelWin(
  prizes: readonly WheelPrizeDef[] = WHEEL_PRIZES,
  storage?: Pick<Storage, 'getItem'> | null
): StoredWheelWin | null {
  try {
    const store = storage ?? (typeof window !== 'undefined' ? window.localStorage : null);
    if (!store) return null;
    const raw = store.getItem(WHEEL_REAL_SPIN_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredWheelWin>;
    if (!parsed || typeof parsed.prizeId !== 'string' || typeof parsed.spunAt !== 'string') {
      return null;
    }
    const matched = prizes.find(p => p.id === parsed.prizeId && !p.isExtraSpin);
    if (!matched) return null;
    return {
      prizeId: matched.id,
      prizeLabel: typeof parsed.prizeLabel === 'string' && parsed.prizeLabel.trim() ? parsed.prizeLabel : matched.label,
      spunAt: parsed.spunAt,
    };
  } catch {
    return null;
  }
}

export function saveStoredWheelWin(
  win: StoredWheelWin,
  storage?: Pick<Storage, 'setItem'> | null
): boolean {
  try {
    const store = storage ?? (typeof window !== 'undefined' ? window.localStorage : null);
    if (!store) return false;
    store.setItem(WHEEL_REAL_SPIN_STORAGE_KEY, JSON.stringify(win));
    return true;
  } catch {
    return false;
  }
}
