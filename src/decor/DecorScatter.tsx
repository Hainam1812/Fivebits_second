import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { SPRITES, getCompiledSprite, PixelSpriteSvg } from './sprites.js';
import {
  getSessionSeed,
  hashStringFNV1a,
  isScatterEnabledForPath,
  mulberry32,
} from './config.js';

interface BoxRect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

interface PlacedSticker {
  key: string;
  spriteId: string;
  tip: string;
  left: number;
  top: number;
  width: number;
  height: number;
  scale: 3 | 4;
  opacity: number;
  bobDelaySec: number;
  isPeek: boolean;
}

interface TipFloat {
  id: number;
  text: string;
}

const OPAQUE_CARD_SELECTOR = [
  '.ui-card',
  '.pixel-frame',
  '.pixel-frame-sm',
  '.overview-quest-row',
  '.today-focus',
  '.growth-summary-card',
  '.skin-page-header',
  '.skin-current',
  '.skin-card',
  '.about-story',
  '.about-card',
  '.welcome-hero',
  '.welcome-previews > div',
  '.personal-task-manager',
  '.character-reward-panel',
].join(', ');

const PEEK_CARD_SELECTOR = [
  '[data-decor-peek]',
  '.quest-card',
  '.overview-quest-row',
  '.welcome-preview-row',
  '.skin-card',
  '.packages-page .ui-card',
  '.about-card',
  '.dashboard .ui-card',
].join(', ');

const TEXT_OBSTACLE_SELECTOR = [
  'h1',
  'h2',
  'h3',
  'h4',
  'p',
  'label',
  'summary',
  'legend',
  'span',
  'strong',
  'small',
  'li',
  'time',
  'a',
  'button',
  'img',
  'svg',
  'input',
  'select',
  'textarea',
  '[role="progressbar"]',
  '.pixel-progress-track',
  '.quest-group-header',
  '.task-section-heading',
  '.skin-heading',
  '.about-team-heading',
  '.about-team-member',
  '.today-progress-caption',
  '.today-encouragement',
  '.welcome-eyebrow',
  '.welcome-description',
  '.package-summary',
].join(', ');

function hasOpaqueContainerAncestor(el: HTMLElement, boundary: HTMLElement): boolean {
  if (el.closest(OPAQUE_CARD_SELECTOR)) return true;
  let cur: HTMLElement | null = el;
  while (cur && cur !== boundary) {
    const style = window.getComputedStyle(cur);
    const bg = style.backgroundColor;
    if (bg && bg !== 'transparent' && bg !== 'rgba(0, 0, 0, 0)') {
      return true;
    }
    cur = cur.parentElement;
  }
  return false;
}

function overlaps(a: BoxRect, b: BoxRect, margin = 0): boolean {
  return !(
    a.right + margin <= b.left ||
    a.left >= b.right + margin ||
    a.bottom + margin <= b.top ||
    a.top >= b.bottom + margin
  );
}

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

function pickSpriteAvoidingRecent(rng: () => number, recentIds: string[]): (typeof SPRITES)[number] {
  const candidates = SPRITES.filter(s => !recentIds.includes(s.id));
  const pool = candidates.length > 0 ? candidates : SPRITES;
  const idx = Math.floor(rng() * pool.length);
  return pool[idx] ?? SPRITES[0];
}

interface DecorScatterProps {
  enabled: boolean;
  paused: boolean;
  reducedMotion: boolean;
  stageRef: React.RefObject<HTMLDivElement | null>;
}

export const DecorScatter: React.FC<DecorScatterProps> = ({
  enabled,
  paused,
  reducedMotion,
  stageRef,
}) => {
  const location = useLocation();
  const routeEnabled = enabled && isScatterEnabledForPath(location.pathname);

  const [stickers, setStickers] = useState<PlacedSticker[]>([]);
  const [jumpCounts, setJumpCounts] = useState<Record<string, number>>({});
  const [tips, setTips] = useState<Record<string, TipFloat[]>>({});
  const tipIdRef = useRef(0);
  const tipTimersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      tipTimersRef.current.forEach(id => window.clearTimeout(id));
      tipTimersRef.current = [];
    };
  }, []);

  const computeLayout = useCallback(() => {
    const stageEl = stageRef.current;
    if (!stageEl || !routeEnabled) {
      setStickers([]);
      return;
    }

    const stageRect = stageEl.getBoundingClientRect();
    const width = stageEl.clientWidth;
    const height = stageEl.clientHeight;
    if (width < 120 || height < 120) {
      setStickers([]);
      return;
    }

    const mainEl = stageEl.querySelector<HTMLElement>('main') || stageEl;
    const isMobile = typeof window !== 'undefined' && window.innerWidth <= 700;
    const sessionSeed = getSessionSeed();
    const routeHash = hashStringFNV1a(location.pathname || '/');
    const rng = mulberry32((sessionSeed ^ routeHash) >>> 0);

    // 1. Gather obstacle rects relative to stageEl
    const obstacles: BoxRect[] = [];

    const addObstacle = (rect: DOMRect, pad = 8) => {
      if (rect.width <= 0 || rect.height <= 0) return;
      obstacles.push({
        left: rect.left - stageRect.left - pad,
        top: rect.top - stageRect.top - pad,
        right: rect.right - stageRect.left + pad,
        bottom: rect.bottom - stageRect.top + pad,
      });
    };

    mainEl.querySelectorAll<HTMLElement>('[data-decor-avoid]').forEach(el => {
      if (el.offsetParent === null) return;
      addObstacle(el.getBoundingClientRect(), 8);
    });

    // Semi-transparent cards should not have stickers sitting underneath
    mainEl
      .querySelectorAll<HTMLElement>(
        '.is-complete, [data-status="completed"], .opacity-90, .opacity-85, .opacity-80, .opacity-75'
      )
      .forEach(el => {
        if (el.offsetParent === null) return;
        addObstacle(el.getBoundingClientRect(), 4);
      });

    // Exclude text/media elements that are NOT inside an opaque card/container
    mainEl.querySelectorAll<HTMLElement>(TEXT_OBSTACLE_SELECTOR).forEach(el => {
      if (el.offsetParent === null) return;
      if (hasOpaqueContainerAncestor(el, mainEl)) return;
      addObstacle(el.getBoundingClientRect(), 8);
    });

    const placed: PlacedSticker[] = [];
    const placedBoxes: BoxRect[] = [];
    const recentIds: string[] = [];

    const recordRecent = (id: string) => {
      recentIds.push(id);
      if (recentIds.length > 2) recentIds.shift();
    };

    // 2. Peek stickers along top edge of eligible top-level cards (55% probability)
    const peekCards = Array.from(mainEl.querySelectorAll<HTMLElement>(PEEK_CARD_SELECTOR));
    peekCards.forEach((card, cardIdx) => {
      // Skip hidden cards, collapsed details children, completed semi-transparent cards, and nested cards inside another opaque card
      if (card.offsetParent === null) return;
      if (card.closest('details:not([open])')) return;
      if (card.matches('.is-complete, [data-status="completed"]') || card.closest('.is-complete, [data-status="completed"]')) {
        return;
      }
      if (card.parentElement?.closest(OPAQUE_CARD_SELECTOR)) return;

      const cRect = card.getBoundingClientRect();
      if (cRect.width < 64 || cRect.height < 40) return;

      // Consume rng deterministically per card
      const roll = rng();
      if (roll >= 0.55) return;

      const sprite = pickSpriteAvoidingRecent(rng, recentIds);
      const meta = getCompiledSprite(sprite.id);
      const scale: 3 = 3;
      const w = meta.width * scale;
      const h = meta.height * scale;

      const minX = cRect.left - stageRect.left + 10;
      const maxX = cRect.right - stageRect.left - w - 10;
      if (maxX < minX) return;

      const left = Math.round(minX + rng() * (maxX - minX));
      // ~60% of sprite height protrudes above top edge of card; bottom ~40% is covered by the card
      const top = Math.round(cRect.top - stageRect.top - h * 0.6);

      if (top < 4 || left < 4 || left + w > width - 4) return;

      const visibleTopBox: BoxRect = {
        left,
        top,
        right: left + w,
        bottom: top + Math.ceil(h * 0.65),
      };

      if (obstacles.some(obs => overlaps(visibleTopBox, obs))) return;
      if (placedBoxes.some(box => overlaps(visibleTopBox, box, 10))) return;

      recordRecent(sprite.id);
      placedBoxes.push(visibleTopBox);
      placed.push({
        key: `peek-${cardIdx}-${sprite.id}`,
        spriteId: sprite.id,
        tip: sprite.tip,
        left,
        top,
        width: w,
        height: h,
        scale,
        opacity: 1,
        bobDelaySec: Math.round(rng() * 300) / 100,
        isPeek: true,
      });
    });

    // 3. Random background scatter stickers across the content area (halved density)
    const rawCount = clamp(Math.round(height / 190), 4, 11);
    const targetCount = isMobile ? Math.max(2, Math.round(rawCount / 2)) : rawCount;

    for (let i = 0; i < targetCount; i++) {
      const sprite = pickSpriteAvoidingRecent(rng, recentIds);
      const meta = getCompiledSprite(sprite.id);
      const scale: 3 | 4 = rng() < 0.5 ? 3 : 4;
      const w = meta.width * scale;
      const h = meta.height * scale;
      const opacity = Math.round(((0.5 + rng() * 0.3) / 1.4) * 100) / 100;
      const bobDelaySec = Math.round(rng() * 300) / 100;

      const maxLeft = Math.max(8, width - w - 8);
      const maxTop = Math.max(8, height - h - 8);

      let chosen: BoxRect | null = null;
      for (let attempt = 0; attempt < 10; attempt++) {
        const left = Math.round(8 + rng() * (maxLeft - 8));
        const top = Math.round(8 + rng() * (maxTop - 8));
        const candidate: BoxRect = { left, top, right: left + w, bottom: top + h };

        if (obstacles.some(obs => overlaps(candidate, obs))) continue;
        if (placedBoxes.some(box => overlaps(candidate, box, 12))) continue;
        chosen = candidate;
        break;
      }

      if (!chosen) continue;

      recordRecent(sprite.id);
      placedBoxes.push(chosen);
      placed.push({
        key: `scatter-${i}-${sprite.id}`,
        spriteId: sprite.id,
        tip: sprite.tip,
        left: chosen.left,
        top: chosen.top,
        width: w,
        height: h,
        scale,
        opacity,
        bobDelaySec,
        isPeek: false,
      });
    }

    setStickers(placed);
  }, [location.pathname, routeEnabled, stageRef]);

  // Recalculate on route change, tab/search changes, ResizeObserver, window resize (150ms debounce), and document.fonts.ready
  useEffect(() => {
    if (!routeEnabled) {
      setStickers([]);
      return;
    }

    let debounceTimer: number | null = null;
    const schedule = (delay = 150) => {
      if (debounceTimer !== null) window.clearTimeout(debounceTimer);
      debounceTimer = window.setTimeout(() => {
        debounceTimer = null;
        computeLayout();
      }, delay);
    };

    // Initial layout after paint
    const rafId = window.requestAnimationFrame(() => computeLayout());

    const onResize = () => schedule(150);
    window.addEventListener('resize', onResize);

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && stageRef.current) {
      ro = new ResizeObserver(() => schedule(150));
      ro.observe(stageRef.current);
      const mainEl = stageRef.current.querySelector('main');
      if (mainEl) ro.observe(mainEl);
    }

    let fontsCancelled = false;
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!fontsCancelled) computeLayout();
      });
    }

    return () => {
      fontsCancelled = true;
      window.cancelAnimationFrame(rafId);
      if (debounceTimer !== null) window.clearTimeout(debounceTimer);
      window.removeEventListener('resize', onResize);
      ro?.disconnect();
    };
  }, [routeEnabled, location.pathname, location.search, computeLayout, stageRef]);

  const handleStickerPress = useCallback(
    (sticker: PlacedSticker) => {
      if (!reducedMotion) {
        setJumpCounts(prev => ({
          ...prev,
          [sticker.key]: (prev[sticker.key] || 0) + 1,
        }));
      }

      const id = ++tipIdRef.current;
      setTips(prev => ({
        ...prev,
        [sticker.key]: [...(prev[sticker.key] || []).slice(-2), { id, text: sticker.tip }],
      }));

      const t = window.setTimeout(() => {
        setTips(prev => {
          const list = prev[sticker.key];
          if (!list) return prev;
          const nextList = list.filter(item => item.id !== id);
          if (nextList.length === 0) {
            const copy = { ...prev };
            delete copy[sticker.key];
            return copy;
          }
          return { ...prev, [sticker.key]: nextList };
        });
      }, 1050);
      tipTimersRef.current.push(t);
    },
    [reducedMotion]
  );

  if (!routeEnabled) return null;

  const classes = [
    'decor-scatter',
    paused ? 'decor-paused' : '',
    reducedMotion ? 'decor-reduced' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classes} aria-hidden="true">
      {stickers.map(st => {
        const jumpKey = jumpCounts[st.key] || 0;
        const activeTips = tips[st.key];

        return (
          <div
            key={st.key}
            className="decor-sticker"
            style={{
              left: `${st.left}px`,
              top: `${st.top}px`,
              width: `${st.width}px`,
              height: `${st.height}px`,
              opacity: st.opacity,
            }}
            onClick={() => handleStickerPress(st)}
          >
            <div
              className="decor-sticker-bob"
              style={{ animationDelay: `${st.bobDelaySec}s` }}
            >
              <div
                key={jumpKey}
                className={`decor-sticker-sprite${jumpKey > 0 && !reducedMotion ? ' is-jumping' : ''}`}
              >
                <PixelSpriteSvg spriteId={st.spriteId} scale={st.scale} />
              </div>
            </div>

            {activeTips?.map(tip => (
              <span key={tip.id} className="decor-tip-float">
                {tip.text}
              </span>
            ))}
          </div>
        );
      })}
    </div>
  );
};
