import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import { HOME_CAROUSEL_SLIDES } from '../data/homeCarouselSlides.ts';

function readPngDimensions(filePath: string): { width: number; height: number } {
  const buf = fs.readFileSync(filePath);
  const signature = buf.subarray(0, 8).toString('hex');
  assert.equal(signature, '89504e470d0a1a0a', `${filePath} must be a valid PNG`);
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
  };
}

test('homeCarouselSlides declares 5 valid slides with matching desktop 16:9 and mobile ~4:5 assets', () => {
  assert.equal(HOME_CAROUSEL_SLIDES.length, 5);

  const publicDir = path.resolve(process.cwd(), 'public');

  for (const slide of HOME_CAROUSEL_SLIDES) {
    assert.ok(slide.alt.trim().length > 0, `Slide ${slide.id} alt must not be empty`);

    for (const [kind, expectedRatio] of [
      ['desktop', 16 / 9],
      ['mobile', 4 / 5],
    ] as const) {
      const asset = slide[kind];
      const pngPath = path.join(publicDir, asset.src.replace(/^\//, ''));
      const webpPath = path.join(publicDir, asset.webpSrc.replace(/^\//, ''));

      assert.ok(fs.existsSync(pngPath), `Missing PNG asset: ${asset.src}`);
      assert.ok(fs.existsSync(webpPath), `Missing WebP asset: ${asset.webpSrc}`);

      const actual = readPngDimensions(pngPath);
      assert.equal(actual.width, asset.width, `${asset.src} declared width mismatch`);
      assert.equal(actual.height, asset.height, `${asset.src} declared height mismatch`);

      const ratio = actual.width / actual.height;
      const diffPct = Math.abs(ratio - expectedRatio) / expectedRatio;
      assert.ok(diffPct <= 0.01, `${asset.src} aspect ratio (${ratio.toFixed(4)}) deviates > 1% from ${expectedRatio}`);
    }
  }
});

test('HomeCarousel is self-contained without store, API, or localStorage coupling', () => {
  const src = fs.readFileSync(path.resolve(process.cwd(), 'src/components/home/HomeCarousel.tsx'), 'utf8');
  assert.equal(/useGame|localStorage|fetch\(/.test(src), false, 'HomeCarousel must remain isolated from global state, storage, and APIs');
  assert.equal(/matchMedia/.test(src), true, 'HomeCarousel must select desktop/mobile assets via matchMedia');
});
