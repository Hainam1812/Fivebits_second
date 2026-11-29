import React from 'react';
import { PixelSpriteSvg } from './sprites.js';

interface StarSpec {
  left: string;
  top: string;
  color: string;
}

const STARS_LAYER_A: readonly StarSpec[] = [
  { left: '6%', top: '8%', color: '#F3EFE6' },
  { left: '14%', top: '19%', color: '#E8C27A' },
  { left: '22%', top: '6%', color: '#F3EFE6' },
  { left: '29%', top: '28%', color: '#F3EFE6' },
  { left: '38%', top: '12%', color: '#F3EFE6' },
  { left: '46%', top: '24%', color: '#E8C27A' },
  { left: '54%', top: '9%', color: '#F3EFE6' },
  { left: '63%', top: '31%', color: '#F3EFE6' },
  { left: '72%', top: '14%', color: '#F3EFE6' },
  { left: '81%', top: '25%', color: '#E8C27A' },
  { left: '89%', top: '7%', color: '#F3EFE6' },
  { left: '94%', top: '36%', color: '#F3EFE6' },
  { left: '11%', top: '41%', color: '#F3EFE6' },
  { left: '49%', top: '39%', color: '#F3EFE6' },
];

const STARS_LAYER_B: readonly StarSpec[] = [
  { left: '9%', top: '15%', color: '#F3EFE6' },
  { left: '18%', top: '34%', color: '#F3EFE6' },
  { left: '26%', top: '11%', color: '#E8C27A' },
  { left: '34%', top: '38%', color: '#F3EFE6' },
  { left: '43%', top: '7%', color: '#F3EFE6' },
  { left: '51%', top: '18%', color: '#F3EFE6' },
  { left: '59%', top: '29%', color: '#E8C27A' },
  { left: '68%', top: '6%', color: '#F3EFE6' },
  { left: '76%', top: '22%', color: '#F3EFE6' },
  { left: '84%', top: '39%', color: '#F3EFE6' },
  { left: '92%', top: '17%', color: '#E8C27A' },
  { left: '7%', top: '29%', color: '#F3EFE6' },
  { left: '61%', top: '44%', color: '#F3EFE6' },
  { left: '31%', top: '20%', color: '#F3EFE6' },
];

const FIREFLIES = [
  { left: '18%', bottom: '92px', delay: '0s' },
  { left: '38%', bottom: '76px', delay: '-1.8s' },
  { left: '66%', bottom: '86px', delay: '-3.6s' },
  { left: '83%', bottom: '98px', delay: '-5.2s' },
];

interface FloatingBgItem {
  spriteId: string;
  xRatio: number;
  top: string;
  opacity: number;
  delay: string;
  duration: string;
  desktopOnly?: boolean;
}

const FLOATING_BG_ITEMS: readonly FloatingBgItem[] = [
  { spriteId: 'headphones', xRatio: 0.85, top: '54%', opacity: 0.40, delay: '-1.4s', duration: '6.0s' },
  { spriteId: 'book', xRatio: 0.06, top: '58%', opacity: 0.42, delay: '0s', duration: '5.2s' },
  { spriteId: 'keyboard', xRatio: 0.72, top: '65%', opacity: 0.36, delay: '-0.9s', duration: '5.8s' },
  { spriteId: 'pencil', xRatio: 0.22, top: '71%', opacity: 0.36, delay: '-2.8s', duration: '4.8s', desktopOnly: true },
  { spriteId: 'mic', xRatio: 0.89, top: '75%', opacity: 0.38, delay: '-3.5s', duration: '5.4s', desktopOnly: true },
];

interface DecorSceneProps {
  paused: boolean;
  reducedMotion: boolean;
}

export const DecorScene: React.FC<DecorSceneProps> = React.memo(({ paused, reducedMotion }) => {
  const classes = [
    'decor-scene',
    paused ? 'decor-paused' : '',
    reducedMotion ? 'decor-reduced' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classes} aria-hidden="true">
      {/* Two blinking star layers */}
      <div className="decor-stars-layer decor-stars-a">
        {STARS_LAYER_A.map((s, idx) => (
          <svg
            key={idx}
            className="decor-star"
            width="3"
            height="3"
            viewBox="0 0 3 3"
            shapeRendering="crispEdges"
            style={{ left: s.left, top: s.top }}
          >
            <rect width="3" height="3" fill={s.color} />
          </svg>
        ))}
      </div>

      <div className="decor-stars-layer decor-stars-b">
        {STARS_LAYER_B.map((s, idx) => (
          <svg
            key={idx}
            className="decor-star"
            width="3"
            height="3"
            viewBox="0 0 3 3"
            shapeRendering="crispEdges"
            style={{ left: s.left, top: s.top }}
          >
            <rect width="3" height="3" fill={s.color} />
          </svg>
        ))}
      </div>

      {/* Crescent Moon (top-right) */}
      <div className="decor-moon">
        <PixelSpriteSvg spriteId="scene-moon" scale={6} />
      </div>

      {/* Floating study & tech items in global background */}
      {FLOATING_BG_ITEMS.map((item, idx) => (
        <div
          key={`${item.spriteId}-${idx}`}
          className={`decor-bg-float${item.desktopOnly ? ' decor-bg-float-desktop' : ''}`}
          style={{
            left: `calc(var(--decor-sidebar-offset, 0px) + (100% - var(--decor-sidebar-offset, 0px)) * ${item.xRatio})`,
            top: item.top,
            opacity: item.opacity,
            animationDelay: item.delay,
            animationDuration: item.duration,
          }}
        >
          <PixelSpriteSvg spriteId={item.spriteId} scale={3} />
        </div>
      ))}

      {/* Stepped Pixel Hills at bottom (2 layers + 1-row grass edge) */}
      <svg
        className="decor-hills"
        viewBox="0 0 320 40"
        preserveAspectRatio="none"
        shapeRendering="crispEdges"
      >
        {/* Back hill layer (#121936) */}
        <path
          d="M0 40 V18 H28 V14 H64 V11 H98 V15 H134 V20 H176 V16 H214 V12 H256 V15 H292 V19 H320 V40 Z"
          fill="#121936"
        />
        {/* Front hill layer (#18304a) */}
        <path
          d="M0 40 V26 H34 V23 H76 V27 H118 V30 H164 V26 H208 V22 H252 V25 H288 V28 H320 V40 Z"
          fill="#18304a"
        />
        {/* 1-row pixel grass border (#1f6f54) along top edge of front hill */}
        <g fill="#1f6f54">
          <rect x="0" y="26" width="34" height="1" />
          <rect x="34" y="23" width="42" height="1" />
          <rect x="76" y="27" width="42" height="1" />
          <rect x="118" y="30" width="46" height="1" />
          <rect x="164" y="26" width="44" height="1" />
          <rect x="208" y="22" width="44" height="1" />
          <rect x="252" y="25" width="36" height="1" />
          <rect x="288" y="28" width="32" height="1" />
        </g>
      </svg>

      {/* Trees along bottom left & right margins (2 large ~77-88px, 1 small ~44px) */}
      <div className="decor-tree decor-tree-left-lg">
        <PixelSpriteSvg spriteId="scene-tree" width={77} height={91} />
      </div>
      <div className="decor-tree decor-tree-left-sm">
        <PixelSpriteSvg spriteId="scene-tree" width={44} height={52} />
      </div>
      <div className="decor-tree decor-tree-right-lg">
        <PixelSpriteSvg spriteId="scene-tree" width={88} height={104} />
      </div>

      {/* Lamp post on right side with pulsing radial glow */}
      <div className="decor-lamp-wrap">
        <div className="decor-lamp-glow" />
        <PixelSpriteSvg spriteId="scene-lamp" scale={5} />
      </div>

      {/* 4 Pixel Fireflies */}
      {FIREFLIES.map((f, idx) => (
        <svg
          key={idx}
          className="decor-firefly"
          width="4"
          height="4"
          viewBox="0 0 4 4"
          shapeRendering="crispEdges"
          style={{ left: f.left, bottom: f.bottom, animationDelay: f.delay }}
        >
          <rect width="4" height="4" fill="#FDE68A" />
        </svg>
      ))}

      {/* Pixel Cat walking along bottom */}
      <div className="decor-cat-track">
        <div className="decor-cat-bob">
          <PixelSpriteSvg spriteId="scene-cat-body" scale={3} className="decor-cat-body" />
          <PixelSpriteSvg spriteId="scene-cat-legs-a" scale={3} className="decor-cat-legs decor-cat-legs-a" />
          <PixelSpriteSvg spriteId="scene-cat-legs-b" scale={3} className="decor-cat-legs decor-cat-legs-b" />
        </div>
      </div>
    </div>
  );
});

DecorScene.displayName = 'DecorScene';
