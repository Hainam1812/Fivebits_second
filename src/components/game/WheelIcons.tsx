import React, { useEffect, useState } from 'react';
import { WheelPrizeDef, WheelPrizeIconKey } from '../../data/wheelPrizes.js';

export function resolveRewardAssetUrl(path?: string): string {
  if (!path) return '';
  if (path.startsWith('http') || path.startsWith('data:')) return path;
  const baseUrl = (import.meta.env?.BASE_URL || './').replace(/\/$/, '');
  return `${baseUrl}${path.startsWith('/') ? '' : '/'}${path}`;
}

/**
 * Icon SVG (~34px) nằm trên từng ô của vòng xoay.
 * Render song song 2 nhóm (.rw-navy-only & .rw-pixel-only) để chuyển theme mượt tức thì bằng CSS
 * mà không reset góc xoay hoặc trạng thái vòng quay đang mở.
 */
export const WheelSegmentIcon: React.FC<{ iconKey: WheelPrizeIconKey }> = ({ iconKey }) => {
  return (
    <g className="rw-seg-icon" transform="translate(-17, -17)">
      <g className="rw-navy-only">{renderNavySegmentIcon(iconKey)}</g>
      <g className="rw-pixel-only" shapeRendering="crispEdges">
        {renderPixelSegmentIcon(iconKey)}
      </g>
    </g>
  );
};

/**
 * Hiển thị sprite PNG đã pixel hóa trực tiếp trên từng ô của vòng xoay.
 * Ô "+1 lượt quay thử" không có ảnh sẽ dùng icon "+1" tương ứng hai giao diện.
 */
export const WheelSegmentSprite: React.FC<{ prize: WheelPrizeDef }> = ({ prize }) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (!prize.image || prize.isExtraSpin || imgFailed) {
    return <WheelSegmentIcon iconKey={prize.iconKey} />;
  }

  const spriteSrc = resolveRewardAssetUrl(prize.image);

  return (
    <image
      href={spriteSrc}
      x={-23}
      y={-23}
      width={46}
      height={46}
      preserveAspectRatio="xMidYMid meet"
      className="rw-wheel-prize-sprite"
      onError={() => setImgFailed(true)}
    />
  );
};

function renderNavySegmentIcon(iconKey: WheelPrizeIconKey) {
  switch (iconKey) {
    case 'cash':
      return (
        <g fill="none" stroke="#1B1F4A" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="8" width="28" height="18" rx="3" fill="#1B1F4A" fillOpacity="0.12" />
          <rect x="6.5" y="11.5" width="21" height="11" rx="1.5" strokeWidth="1.4" />
          <circle cx="17" cy="17" r="4" fill="#1B1F4A" stroke="none" />
          <text
            x="17"
            y="19.5"
            textAnchor="middle"
            fontSize="6.5"
            fontWeight="800"
            fill="#FFE98F"
            stroke="none"
          >
            ₫
          </text>
        </g>
      );
    case 'polo':
      return (
        <g fill="none" stroke="#1B1F4A" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M11 6 L5 10 L3 17 L8 19 L9.5 14.5 L9.5 28 L24.5 28 L24.5 14.5 L26 19 L31 17 L29 10 L23 6 L20 8.5 Q17 10.5 14 8.5 Z"
            fill="#1B1F4A"
            fillOpacity="0.14"
          />
          <path d="M13 7 L17 12.5 L21 7" />
          <line x1="17" y1="12.5" x2="17" y2="17" strokeWidth="1.8" />
        </g>
      );
    case 'plush':
      return (
        <g fill="none" stroke="#1B1F4A" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="9.5" cy="10" r="3.5" fill="#1B1F4A" fillOpacity="0.16" />
          <circle cx="24.5" cy="10" r="3.5" fill="#1B1F4A" fillOpacity="0.16" />
          <circle cx="17" cy="18" r="9.5" fill="#1B1F4A" fillOpacity="0.14" />
          <circle cx="13.5" cy="16" r="1.4" fill="#1B1F4A" stroke="none" />
          <circle cx="20.5" cy="16" r="1.4" fill="#1B1F4A" stroke="none" />
          <ellipse cx="17" cy="21" rx="4" ry="2.8" strokeWidth="1.7" />
          <circle cx="17" cy="20" r="1.2" fill="#1B1F4A" stroke="none" />
          <polygon points="17,3.5 26,6.8 17,9.5 8,6.8" fill="#1B1F4A" strokeWidth="1.4" />
        </g>
      );
    case 'ps5':
      return (
        <g fill="none" stroke="#1B1F4A" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M8.5 12 C6 12 4 15.5 3.5 21.5 C3.2 25 5.8 26.5 8 24.5 L11.5 21 H22.5 L26 24.5 C28.2 26.5 30.8 25 30.5 21.5 C30 15.5 28 12 25.5 12 Z"
            fill="#1B1F4A"
            fillOpacity="0.16"
          />
          <path d="M9.5 15 V19 M7.5 17 H11.5" strokeWidth="2" />
          <circle cx="22.5" cy="15.5" r="1.2" fill="#1B1F4A" stroke="none" />
          <circle cx="25" cy="17.5" r="1.2" fill="#1B1F4A" stroke="none" />
          <circle cx="20.5" cy="17.5" r="1.2" fill="#1B1F4A" stroke="none" />
        </g>
      );
    case 'headphones':
      return (
        <g fill="none" stroke="#1B1F4A" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M7 19 V16 A10 10 0 0 1 27 16 V19" />
          <rect x="4.5" y="17" width="5.5" height="9.5" rx="2.5" fill="#1B1F4A" fillOpacity="0.88" />
          <rect x="24" y="17" width="5.5" height="9.5" rx="2.5" fill="#1B1F4A" fillOpacity="0.88" />
        </g>
      );
    case 'milo':
      return (
        <g fill="none" stroke="#1B1F4A" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 4 L21 9" strokeWidth="2.2" />
          <path d="M21 4 L25 3" strokeWidth="2.2" />
          <rect x="9" y="9" width="16" height="20" rx="2.5" fill="#1B1F4A" fillOpacity="0.15" />
          <path d="M12.5 22 L14.5 15 L17 19.5 L19.5 15 L21.5 22" strokeWidth="2" />
        </g>
      );
    case 'cap':
      return (
        <g fill="none" stroke="#1B1F4A" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M7 20 A9 9 0 0 1 25 20 Z" fill="#1B1F4A" fillOpacity="0.18" />
          <path d="M6 20 H29.5 Q27 24 19 23.5 H6 Z" fill="#1B1F4A" fillOpacity="0.85" />
          <circle cx="16" cy="10" r="1.5" fill="#1B1F4A" stroke="none" />
        </g>
      );
    case 'extra_spin':
      return (
        <g>
          <circle cx="17" cy="17" r="11.5" fill="#1B1F4A" fillOpacity="0.12" stroke="#1B1F4A" strokeWidth="2.1" />
          <text
            x="17"
            y="22.5"
            textAnchor="middle"
            fontSize="15"
            fontWeight="900"
            fill="#1B1F4A"
            fontFamily="var(--font-body)"
          >
            +1
          </text>
        </g>
      );
  }
}

/**
 * Pixel art sprites (17x17 matrix scaled 2x = 34x34) với crispEdges & màu #070A15 + điểm nhấn #62B6F7 / #A99BFF
 */
function renderPixelSegmentIcon(iconKey: WheelPrizeIconKey) {
  const ink = '#070A15';
  const sky = '#62B6F7';
  const violet = '#A99BFF';
  const coral = '#FF8C6B';

  switch (iconKey) {
    case 'cash':
      return (
        <g transform="scale(2)">
          <rect x="1" y="4" width="15" height="9" fill={ink} />
          <rect x="2" y="5" width="13" height="7" fill={sky} />
          <rect x="3" y="6" width="11" height="5" fill="#F3EFE6" />
          <rect x="7" y="7" width="3" height="3" fill={ink} />
          <rect x="4" y="7" width="1" height="3" fill={ink} />
          <rect x="12" y="7" width="1" height="3" fill={ink} />
        </g>
      );
    case 'polo':
      return (
        <g transform="scale(2)">
          <rect x="5" y="2" width="7" height="2" fill={ink} />
          <rect x="3" y="3" width="11" height="3" fill={ink} />
          <rect x="1" y="4" width="15" height="4" fill={ink} />
          <rect x="4" y="6" width="9" height="9" fill={ink} />
          <rect x="2" y="5" width="3" height="2" fill={sky} />
          <rect x="12" y="5" width="3" height="2" fill={sky} />
          <rect x="5" y="4" width="7" height="10" fill={sky} />
          <rect x="7" y="4" width="3" height="2" fill="#F3EFE6" />
          <rect x="8" y="6" width="1" height="3" fill={ink} />
        </g>
      );
    case 'plush':
      return (
        <g transform="scale(2)">
          <rect x="5" y="1" width="7" height="2" fill={ink} />
          <rect x="6" y="2" width="5" height="1" fill={violet} />
          <rect x="3" y="4" width="3" height="3" fill={ink} />
          <rect x="11" y="4" width="3" height="3" fill={ink} />
          <rect x="4" y="4" width="9" height="9" fill={ink} />
          <rect x="5" y="5" width="7" height="7" fill={coral} />
          <rect x="6" y="7" width="1" height="1" fill={ink} />
          <rect x="10" y="7" width="1" height="1" fill={ink} />
          <rect x="7" y="9" width="3" height="2" fill="#F3EFE6" />
          <rect x="8" y="9" width="1" height="1" fill={ink} />
        </g>
      );
    case 'ps5':
      return (
        <g transform="scale(2)">
          <rect x="3" y="5" width="11" height="5" fill={ink} />
          <rect x="2" y="7" width="4" height="6" fill={ink} />
          <rect x="11" y="7" width="4" height="6" fill={ink} />
          <rect x="4" y="6" width="9" height="3" fill="#F3EFE6" />
          <rect x="3" y="8" width="2" height="4" fill="#F3EFE6" />
          <rect x="12" y="8" width="2" height="4" fill="#F3EFE6" />
          <rect x="5" y="7" width="2" height="1" fill={ink} />
          <rect x="11" y="7" width="1" height="1" fill={sky} />
          <rect x="10" y="8" width="1" height="1" fill={violet} />
        </g>
      );
    case 'headphones':
      return (
        <g transform="scale(2)">
          <rect x="4" y="2" width="9" height="2" fill={ink} />
          <rect x="3" y="4" width="2" height="5" fill={ink} />
          <rect x="12" y="4" width="2" height="5" fill={ink} />
          <rect x="2" y="8" width="4" height="6" fill={ink} />
          <rect x="11" y="8" width="4" height="6" fill={ink} />
          <rect x="3" y="9" width="2" height="4" fill={sky} />
          <rect x="12" y="9" width="2" height="4" fill={sky} />
          <rect x="5" y="3" width="7" height="1" fill={violet} />
        </g>
      );
    case 'milo':
      return (
        <g transform="scale(2)">
          <rect x="10" y="1" width="2" height="3" fill={ink} />
          <rect x="12" y="1" width="2" height="1" fill={ink} />
          <rect x="4" y="4" width="9" height="11" fill={ink} />
          <rect x="5" y="5" width="7" height="9" fill="#34D3A0" />
          <rect x="6" y="7" width="5" height="4" fill="#F3EFE6" />
          <rect x="7" y="8" width="3" height="2" fill={ink} />
        </g>
      );
    case 'cap':
      return (
        <g transform="scale(2)">
          <rect x="5" y="4" width="6" height="2" fill={ink} />
          <rect x="3" y="6" width="10" height="4" fill={ink} />
          <rect x="2" y="10" width="14" height="2" fill={ink} />
          <rect x="4" y="6" width="8" height="4" fill={sky} />
          <rect x="7" y="4" width="2" height="1" fill={violet} />
          <rect x="8" y="10" width="7" height="1" fill={violet} />
        </g>
      );
    case 'extra_spin':
      return (
        <g transform="scale(2)">
          <rect x="2" y="7" width="5" height="2" fill={ink} />
          <rect x="4" y="5" width="1" height="6" fill={ink} />
          <rect x="10" y="4" width="2" height="8" fill={ink} />
          <rect x="8" y="5" width="2" height="2" fill={ink} />
          <rect x="8" y="11" width="6" height="2" fill={ink} />
          <rect x="11" y="5" width="1" height="6" fill={violet} />
        </g>
      );
  }
}

export const WheelPrizeMedia: React.FC<{
  prize: WheelPrizeDef;
  size?: 'lg' | 'sm';
}> = ({ prize, size = 'lg' }) => {
  const [useFallback, setUseFallback] = useState(false);
  const [svgFailed, setSvgFailed] = useState(false);

  useEffect(() => {
    setUseFallback(false);
    setSvgFailed(false);
  }, [prize.id, prize.image]);

  if (!prize.image || prize.isExtraSpin) {
    return (
      <div className={`rw-extra-spin-art ${size === 'sm' ? 'is-sm' : ''}`}>
        <span className="rw-extra-spin-num font-num">+1</span>
        {size === 'lg' && <span className="rw-extra-spin-sub">LƯỢT QUAY THỬ</span>}
      </div>
    );
  }

  const primarySrc = resolveRewardAssetUrl(prize.image);
  const fallbackSrc = resolveRewardAssetUrl(prize.fallbackImage);
  const activeSrc = useFallback ? fallbackSrc : primarySrc;

  if (svgFailed || !activeSrc) {
    return (
      <div className="rw-prize-svg-fallback">
        <svg viewBox="-20 -20 40 40" className="w-12 h-12" aria-hidden="true">
          <WheelSegmentIcon iconKey={prize.iconKey} />
        </svg>
      </div>
    );
  }

  return (
    <img
      src={activeSrc}
      alt={prize.label}
      referrerPolicy="no-referrer"
      className={`rw-prize-img ${!useFallback ? 'rw-prize-img--pixelated' : ''}`}
      onError={() => {
        if (!useFallback && fallbackSrc) {
          setUseFallback(true);
        } else {
          setSvgFailed(true);
        }
      }}
    />
  );
};

export const LuckyWheelCardBanner: React.FC = () => {
  const stars = [
    { cx: 34, cy: 26, r: 1.5 },
    { cx: 76, cy: 48, r: 1.1 },
    { cx: 264, cy: 32, r: 1.6 },
    { cx: 288, cy: 76, r: 1.2 },
    { cx: 48, cy: 122, r: 1.2 },
    { cx: 244, cy: 132, r: 1.4 },
    { cx: 102, cy: 22, r: 1 },
    { cx: 214, cy: 24, r: 1.2 },
  ];

  return (
    <svg
      viewBox="0 0 320 180"
      className="rw-card-banner-svg w-full h-full block"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="rwBannerGlow" cx="50%" cy="44%" r="54%">
          <stop offset="0%" stopColor="rgba(247, 201, 40, 0.22)" />
          <stop offset="65%" stopColor="rgba(245, 165, 36, 0.04)" />
          <stop offset="100%" stopColor="rgba(10, 15, 36, 0)" />
        </radialGradient>
      </defs>
      <rect width="320" height="180" className="rw-banner-bg" />
      <rect width="320" height="180" fill="url(#rwBannerGlow)" className="rw-navy-only" />
      {stars.map((s, idx) => (
        <circle key={idx} cx={s.cx} cy={s.cy} r={s.r} className="rw-banner-star" />
      ))}

      {/* Mini wheel illustration */}
      <g transform="translate(160, 78)">
        <circle r="50" className="rw-banner-rim" />
        {[0, 1, 2, 3, 4, 5, 6, 7].map(i => {
          const a0 = ((i * 45 - 90) * Math.PI) / 180;
          const a1 = (((i + 1) * 45 - 90) * Math.PI) / 180;
          const r = 43;
          const x0 = Math.cos(a0) * r;
          const y0 = Math.sin(a0) * r;
          const x1 = Math.cos(a1) * r;
          const y1 = Math.sin(a1) * r;
          return (
            <path
              key={i}
              d={`M 0 0 L ${x0.toFixed(2)} ${y0.toFixed(2)} A ${r} ${r} 0 0 1 ${x1.toFixed(2)} ${y1.toFixed(2)} Z`}
              className={i % 2 === 0 ? 'rw-slice-light' : 'rw-slice-dark'}
            />
          );
        })}
        <circle r="43" fill="none" className="rw-banner-inner-ring" />
        <circle r="10" className="rw-banner-hub" />
        <polygon points="0,-54 -6,-42 6,-42" className="rw-banner-pointer" />
      </g>

      <text x="160" y="154" textAnchor="middle" className="rw-banner-title">
        VÒNG QUAY MAY MẮN
      </text>
    </svg>
  );
};
