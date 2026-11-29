import React from 'react';

export const PIXEL_PALETTE: Record<string, string> = {
  k: '#2b3463',
  y: '#E8C27A',
  Y: '#A9822F',
  p: '#FF8C6B',
  w: '#F3EFE6',
  b: '#62B6F7',
  B: '#2f6fb0',
  g: '#34D3A0',
  G: '#1f6f54',
  h: '#2f9e75',
  v: '#A99BFF',
  r: '#FF6B81',
  n: '#6b4a2f',
  s: '#9AA0BD',
  m: '#4a4f7a',
  c: '#3a3f66',
};

export interface PixelSpriteDef {
  id: string;
  tip: string;
  map: readonly string[];
}

export const SPRITES: readonly PixelSpriteDef[] = [
  { id: 'book', tip: 'Kiến thức +1', map: ['.kkkkkk.', 'kbbbbbbk', 'kbwwwwbk', 'kbbbbbbk', 'kBBBBBBk', '.kkkkkk.'] },
  { id: 'stack', tip: 'Chăm chỉ +1', map: ['.kkkkkkkk.', 'kyyyyyyyyk', 'kkkkkkkkkk', 'kbbbbbbbbk', 'kkkkkkkkkk', '.kvvvvvvk.', '..kkkkkk..'] },
  { id: 'pencil', tip: 'Ghi chép +1', map: ['kpppk', 'kwwwk', 'kyyYk', 'kyyYk', 'kyyYk', 'kyyYk', '.kyk.', '..k..'] },
  { id: 'cup', tip: 'Tỉnh táo +1', map: ['..s..s....', '...s..s...', 'kkkkkkkk..', 'knnnnnnkkk', 'kwwwwwwk.k', 'kwwwwwwkkk', '.kwwwwwk..', '..kkkkkk..'] },
  { id: 'bulb', tip: 'Ý tưởng +1', map: ['..kkk..', '.kyyyk.', 'kywyyyk', 'kyyyyyk', '.kyyyk.', '..kkk..', '..kYk..', '..kkk..'] },
  { id: 'cap', tip: 'Tân cử nhân!', map: ['....kk.....', '..kkvvkk...', 'kkvvvvvvkk.', 'kvvvvvvvvvk', '.kkkkkkkkk.', '...kvvvk...', '...kkkkk...'] },
  { id: 'ruler', tip: 'Chuẩn xác!', map: ['kkkkkkkkkk', 'kyyyyyyyyk', 'kYyYyYyYyk', 'kkkkkkkkkk'] },
  { id: 'calc', tip: 'Tính đúng!', map: ['kkkkkkk', 'kgggggk', 'kkkkkkk', 'ksksksk', 'kkkkkkk', 'ksksksk', 'kkkkkkk'] },
  { id: 'star', tip: '✦ Lấp lánh', map: ['...y...', '..yyy..', 'yyyyyyy', '.yyyyy.', '..yyy..', '.yy.yy.', 'yy...yy'] },
  { id: 'bottle', tip: 'Uống nước +1', map: ['.kkk.', '.kbk.', 'kkkkk', 'kbbbk', 'kbwbk', 'kbbbk', 'kbbbk', 'kkkkk'] },
  { id: 'eraser', tip: 'Sai đâu sửa đó!', map: ['kkkkkkk', 'kppwwwk', 'kppwwwk', 'kkkkkkk'] },
  { id: 'keyboard', tip: 'Gõ phím cạch cạch!', map: ['kkkkkkkkkkkk', 'kwswswswswsk', 'kswswswswswk', 'kwsssssssswk', 'kkkkkkkkkkkk'] },
  { id: 'mic', tip: 'A lô, thử mic!', map: ['.kkkk.', 'kwsssk', 'kssssk', 'kssssk', '.kkkk.', '..kk..', '.kvvk.', '.kvvk.', '.kvvk.', '..kk..'] },
  { id: 'headphones', tip: 'Vào guồng +1', map: ['..kkkkkk..', '.kvvvvvvk.', 'kvk....kvk', 'kv......vk', 'kkk....kkk', 'kbbk..kbbk', 'kbbk..kbbk', 'kbbk..kbbk', '.kk....kk.'] },
  { id: 'laptop', tip: 'Code chạy rồi!', map: ['.kkkkkkkkkk.', '.kbbbbbbbbk.', '.kbwwwbbbbk.', '.kbbbbggbbk.', '.kbbbbbbbbk.', '.kkkkkkkkkk.', 'kkkkkkkkkkkk', 'kssssssssssk', 'kkkkkkkkkkkk'] },
  { id: 'backpack', tip: 'Sẵn sàng đến trường!', map: ['..kkkkk..', '.kpppppk.', 'kpppppppk', 'kpkkkkkpk', 'kpkyyykpk', 'kpkkkkkpk', 'kpppppppk', 'kpppppppk', '.kkkkkkk.'] },
  { id: 'notebook', tip: 'Ghi chép +1', map: ['kkkkkkkk', 'kgwwwwwk', 'kgwkkkwk', 'kgwwwwwk', 'kgwkkkwk', 'kgwwwwwk', 'kgwkkkwk', 'kkkkkkkk'] },
  { id: 'paperA', tip: 'Điểm A!', map: ['kkkkkkk', 'kwwwwwk', 'kwwrwwk', 'kwrwrwk', 'kwrrrwk', 'kwrwrwk', 'kwwwwwk', 'kwkkkwk', 'kkkkkkk'] },
  { id: 'clock', tip: 'Còn 5 phút nữa!', map: ['.kr...rk.', '..kkkkk..', '.kwwwwwk.', 'kwwwkwwwk', 'kwwwkkkwk', 'kwwwwwwwk', '.kwwwwwk.', '..kkkkk..', '.k.....k.'] },
];

export const TREE: readonly string[] = [
  '....GGG....',
  '...GGGGG...',
  '..GhhGGGG..',
  '..GhhGGGG..',
  '.GhhGGGGGG.',
  '.GhhGGGGGG.',
  'GhhhGGGGGGG',
  'GhhhGGGGGGG',
  '....nnn....',
  '....nnn....',
  '....nnn....',
  '....nnn....',
  '....nnn....',
];

export const MOON: readonly string[] = [
  '...yyy...',
  '..yy.....',
  '.yy......',
  '.yy......',
  '.yy......',
  '.yy......',
  '..yy.....',
  '...yyy...',
];

export const LAMP: readonly string[] = [
  '..yyy..',
  '.yyyyy.',
  '..yyy..',
  '...m...',
  '...m...',
  '...m...',
  '...m...',
  '...m...',
  '...m...',
  '...m...',
  '...m...',
  '...m...',
  '...m...',
  '...m...',
  '...m...',
  '...m...',
];

export const CAT_BODY: readonly string[] = [
  '.........c..c.',
  'c........cccc.',
  'c........ccyc.',
  'ccccccccccccc.',
  '..ccccccccccc.',
  '..cccccccc....',
  '..cccccccc....',
];

export const CAT_LEGS_A: readonly string[] = [
  '...c....c.....',
  '...c....c.....',
];

export const CAT_LEGS_B: readonly string[] = [
  '....c..c......',
  '....c..c......',
];

export interface PixelRectRun {
  x: number;
  y: number;
  w: number;
  fill: string;
}

export interface CompiledPixelMap {
  id: string;
  width: number;
  height: number;
  runs: readonly PixelRectRun[];
}

const compiledCache = new Map<string, CompiledPixelMap>();

export function compilePixelMap(id: string, map: readonly string[]): CompiledPixelMap {
  const cached = compiledCache.get(id);
  if (cached) return cached;

  const height = map.length;
  const width = map.reduce((max, row) => Math.max(max, row.length), 0);
  const runs: PixelRectRun[] = [];

  for (let y = 0; y < height; y++) {
    const row = map[y];
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      const fill = PIXEL_PALETTE[ch];
      if (!fill) {
        x++;
        continue;
      }
      let end = x + 1;
      while (end < row.length && row[end] === ch) {
        end++;
      }
      runs.push({ x, y, w: end - x, fill });
      x = end;
    }
  }

  const compiled: CompiledPixelMap = { id, width, height, runs };
  compiledCache.set(id, compiled);
  return compiled;
}

const SCENE_MAPS: Array<{ id: string; map: readonly string[] }> = [
  { id: 'scene-tree', map: TREE },
  { id: 'scene-moon', map: MOON },
  { id: 'scene-lamp', map: LAMP },
  { id: 'scene-cat-body', map: CAT_BODY },
  { id: 'scene-cat-legs-a', map: CAT_LEGS_A },
  { id: 'scene-cat-legs-b', map: CAT_LEGS_B },
];

export function getCompiledSprite(id: string): CompiledPixelMap {
  const cached = compiledCache.get(id);
  if (cached) return cached;
  const found = SPRITES.find(s => s.id === id);
  if (found) return compilePixelMap(found.id, found.map);
  const scene = SCENE_MAPS.find(s => s.id === id);
  if (scene) return compilePixelMap(scene.id, scene.map);
  return compilePixelMap(id, []);
}

// Pre-compile all sprites once
for (const sprite of SPRITES) {
  compilePixelMap(sprite.id, sprite.map);
}
for (const scene of SCENE_MAPS) {
  compilePixelMap(scene.id, scene.map);
}

/**
 * Shared hidden SVG <symbol> registry rendered once in DecorRoot
 * so every sprite instance only renders a lightweight <use> element.
 */
export const DecorSpriteDefs: React.FC = React.memo(() => {
  const allCompiled = React.useMemo(
    () => [
      ...SPRITES.map(s => getCompiledSprite(s.id)),
      ...SCENE_MAPS.map(s => getCompiledSprite(s.id)),
    ],
    []
  );

  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width="0"
      height="0"
      style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden', pointerEvents: 'none' }}
    >
      <defs>
        {allCompiled.map(sprite => (
          <symbol
            key={sprite.id}
            id={`decor-sym-${sprite.id}`}
            viewBox={`0 0 ${sprite.width} ${sprite.height}`}
          >
            {sprite.runs.map((r, idx) => (
              <rect key={idx} x={r.x} y={r.y} width={r.w} height={1} fill={r.fill} />
            ))}
          </symbol>
        ))}
      </defs>
    </svg>
  );
});

DecorSpriteDefs.displayName = 'DecorSpriteDefs';

interface PixelSpriteSvgProps {
  spriteId: string;
  scale?: number;
  width?: number;
  height?: number;
  className?: string;
}

export const PixelSpriteSvg: React.FC<PixelSpriteSvgProps> = React.memo(
  ({ spriteId, scale = 3, width, height, className }) => {
    const meta = getCompiledSprite(spriteId);
    const w = width ?? meta.width * scale;
    const h = height ?? meta.height * scale;

    return (
      <svg
        aria-hidden="true"
        focusable="false"
        width={w}
        height={h}
        viewBox={`0 0 ${meta.width} ${meta.height}`}
        shapeRendering="crispEdges"
        className={className}
      >
        <use href={`#decor-sym-${spriteId}`} />
      </svg>
    );
  }
);

PixelSpriteSvg.displayName = 'PixelSpriteSvg';
