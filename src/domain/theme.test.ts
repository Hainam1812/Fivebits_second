import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import {
  THEMES,
  DEFAULT_THEME,
  THEME_STORAGE_KEY,
  normalizeTheme,
  getStoredTheme,
  setTheme,
} from '../theme/theme.ts';
import { getDefaultState, STORAGE_KEY as GAME_STORAGE_KEY } from '../store/persistence.ts';
import { gameReducer } from '../store/reducer.ts';

function extractThemeBlockKeys(css: string, markerRegex: RegExp): string[] {
  const match = markerRegex.exec(css);
  assert.ok(match, `Missing theme CSS block matching ${markerRegex}`);
  const startBrace = css.indexOf('{', match.index);
  assert.ok(startBrace !== -1, 'Expected opening brace for theme block');
  const endBrace = css.indexOf('}', startBrace);
  assert.ok(endBrace !== -1, 'Expected closing brace for theme block');

  const block = css.slice(startBrace + 1, endBrace);
  const keys = new Set<string>();
  const propRegex = /^\s*(--[a-z0-9-]+)\s*:/gm;
  let propMatch: RegExpExecArray | null;
  while ((propMatch = propRegex.exec(block)) !== null) {
    keys.add(propMatch[1]);
  }
  return Array.from(keys).sort();
}

test('themes.css defines identical CSS custom property key sets for pixel and navy', () => {
  const cssPath = path.resolve(process.cwd(), 'src/styles/themes.css');
  const css = fs.readFileSync(cssPath, 'utf8');

  const pixelKeys = extractThemeBlockKeys(css, /:root\s*,\s*:root\[data-theme='pixel'\]/);
  const navyKeys = extractThemeBlockKeys(css, /:root\[data-theme='navy'\]/);

  const requiredTokens = [
    '--bg',
    '--bg-sidebar',
    '--panel',
    '--panel-2',
    '--border-color',
    '--text',
    '--text-muted',
    '--text-faint',
    '--accent',
    '--accent-fg',
    '--success',
    '--info',
    '--special',
    '--warn',
    '--danger',
    '--lock',
    '--cat-health',
    '--cat-lifestyle',
    '--cat-code',
    '--cat-learning',
    '--cat-university',
    '--cat-productivity',
    '--cat-growth',
    '--cat-daily',
    '--cat-academic',
    '--cat-default',
    '--radius-xs',
    '--radius-sm',
    '--radius-md',
    '--radius-lg',
    '--radius-xl',
    '--border-w',
    '--border-w-sm',
    '--shadow-card',
    '--shadow-btn',
    '--btn-active-transform',
    '--card-hover-transform',
    '--focus-ring',
    '--page-bg',
    '--hero-bg',
    '--btn-primary-bg',
    '--btn-primary-fg',
    '--btn-primary-border',
    '--btn-accent-bg',
    '--btn-accent-fg',
    '--btn-secondary-border',
    '--font-display',
    '--font-num',
    '--font-body',
    '--label-size',
    '--label-tracking',
    '--label-transform',
    '--bar-track',
    '--bar-fill',
    '--bar-mask',
    '--bar-radius',
    '--decor-display',
  ];

  for (const token of requiredTokens) {
    assert.ok(pixelKeys.includes(token), `Pixel theme missing required token: ${token}`);
    assert.ok(navyKeys.includes(token), `Navy theme missing required token: ${token}`);
  }

  assert.deepEqual(pixelKeys, navyKeys, 'Pixel and Navy theme blocks must define identical token keys');
});

test('theme registry and normalization enforce pixel default and valid ids', () => {
  assert.equal(DEFAULT_THEME, 'pixel');
  assert.equal(THEME_STORAGE_KEY, 'ui:theme');
  assert.deepEqual(
    THEMES.map(t => ({ id: t.id, label: t.label })),
    [
      { id: 'pixel', label: 'Pixel' },
      { id: 'navy', label: 'Navy Classic' },
    ]
  );

  assert.equal(normalizeTheme('pixel'), 'pixel');
  assert.equal(normalizeTheme('navy'), 'navy');
  assert.equal(normalizeTheme(''), 'pixel');
  assert.equal(normalizeTheme(null), 'pixel');
  assert.equal(normalizeTheme(undefined), 'pixel');
  assert.equal(normalizeTheme('dark-mode'), 'pixel');
});

test('switching themes updates theme storage/DOM without altering game store or game data', () => {
  const store = new Map<string, string>();
  const metaTag = { content: '#0C1020' };
  const appendedLinks: Array<{ id: string; rel: string; href: string }> = [];

  const prevWindow = (globalThis as Record<string, unknown>).window;
  const prevDocument = (globalThis as Record<string, unknown>).document;

  (globalThis as Record<string, unknown>).window = {
    localStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, v);
      },
      removeItem: (k: string) => {
        store.delete(k);
      },
    },
    addEventListener: () => {},
  };

  (globalThis as Record<string, unknown>).document = {
    documentElement: {
      dataset: {} as Record<string, string>,
    },
    querySelector: (selector: string) => (selector === 'meta[name="theme-color"]' ? metaTag : null),
    getElementById: (id: string) => appendedLinks.find(l => l.id === id) ?? null,
    createElement: () => ({ id: '', rel: '', href: '' }),
    head: {
      appendChild: (node: { id: string; rel: string; href: string }) => {
        appendedLinks.push(node);
      },
    },
  };

  try {
    // Prepare realistic game state and persisted snapshot
    let gameState = getDefaultState();
    gameState = gameReducer(gameState, {
      type: 'START_TASK',
      payload: { questId: 'daily-hydrate' },
    }).state;
    gameState = gameReducer(gameState, {
      type: 'COMPLETE_DAILY_QUEST',
      payload: { questId: 'daily-hydrate', now: new Date('2026-11-28T10:00:00Z') },
    }).state;
    gameState = gameReducer(gameState, {
      type: 'ADD_TO_CART',
      payload: { packageId: 'pkg-master-python' },
    }).state;

    const serializedBefore = JSON.stringify(gameState);
    store.set(GAME_STORAGE_KEY, serializedBefore);

    // Switch theme pixel -> navy -> pixel
    assert.equal(getStoredTheme(), 'pixel');
    setTheme('navy');
    assert.equal(getStoredTheme(), 'navy');
    assert.equal(
      ((globalThis as Record<string, any>).document.documentElement.dataset as Record<string, string>).theme,
      'navy'
    );
    assert.equal(metaTag.content, '#0A0E27');

    setTheme('pixel');
    assert.equal(getStoredTheme(), 'pixel');
    assert.equal(
      ((globalThis as Record<string, any>).document.documentElement.dataset as Record<string, string>).theme,
      'pixel'
    );
    assert.equal(metaTag.content, '#0C1020');

    // Game state and storage must be completely unchanged
    assert.equal(store.get(GAME_STORAGE_KEY), serializedBefore);
    assert.equal(JSON.stringify(gameState), serializedBefore);
  } finally {
    if (prevWindow === undefined) {
      delete (globalThis as Record<string, unknown>).window;
    } else {
      (globalThis as Record<string, unknown>).window = prevWindow;
    }
    if (prevDocument === undefined) {
      delete (globalThis as Record<string, unknown>).document;
    } else {
      (globalThis as Record<string, unknown>).document = prevDocument;
    }
  }
});

test('ThemeSwitcher contains zero hardcoded theme hex colors or pixel shadow/radius literals', () => {
  const switcherPath = path.resolve(process.cwd(), 'src/components/ui/ThemeSwitcher.tsx');
  const src = fs.readFileSync(switcherPath, 'utf8');

  assert.equal(/#[0-9A-Fa-f]{3,8}/.test(src), false, 'ThemeSwitcher must not hardcode hex colors');
  assert.equal(/shadow-\[/.test(src), false, 'ThemeSwitcher must not hardcode shadow literals');
  assert.equal(/rounded-\[/.test(src), false, 'ThemeSwitcher must not hardcode radius literals');
  assert.equal(/pointerdown/.test(src), true, 'ThemeSwitcher popover should close on outside pointerdown');
});

test('decor.css and DecorRoot gate pixel-only decor, translucency, and active-press FX strictly to pixel theme', () => {
  const decorCss = fs.readFileSync(path.resolve(process.cwd(), 'src/decor/decor.css'), 'utf8');
  const decorRoot = fs.readFileSync(path.resolve(process.cwd(), 'src/decor/DecorRoot.tsx'), 'utf8');

  assert.equal(
    /html:not\(\[data-decor="off"\]\)/.test(decorCss),
    false,
    'decor.css must scope html:not([data-decor="off"]) rules to html[data-theme="pixel"]'
  );
  assert.equal(
    /html\[data-theme="pixel"\]:not\(\[data-decor="off"\]\)/.test(decorCss),
    true,
    'decor.css should scope pixel card active press & bottom-nav translucency to data-theme="pixel"'
  );
  assert.match(decorRoot, /theme !== 'pixel'/);
});

test('initThemeSync synchronizes theme across tabs via window storage event', async () => {
  const store = new Map<string, string>([[THEME_STORAGE_KEY, 'pixel']]);
  const storageHandlers: Array<(event: { key: string | null }) => void> = [];
  const metaTag = { content: '#0C1020' };

  const prevWindow = (globalThis as Record<string, unknown>).window;
  const prevDocument = (globalThis as Record<string, unknown>).document;

  (globalThis as Record<string, unknown>).window = {
    localStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => store.set(k, v),
      removeItem: (k: string) => store.delete(k),
    },
    addEventListener: (type: string, cb: (event: { key: string | null }) => void) => {
      if (type === 'storage') storageHandlers.push(cb);
    },
  };

  (globalThis as Record<string, unknown>).document = {
    documentElement: { dataset: {} as Record<string, string> },
    querySelector: (selector: string) => (selector === 'meta[name="theme-color"]' ? metaTag : null),
    getElementById: () => ({ id: 'theme-font-pixelify' }),
    createElement: () => ({ id: '', rel: '', href: '' }),
    head: { appendChild: () => {} },
  };

  try {
    const mod = await import(`../theme/theme.ts?syncTest=${Date.now()}`);
    mod.initThemeSync();
    assert.equal((globalThis as Record<string, any>).document.documentElement.dataset.theme, 'pixel');
    assert.equal(storageHandlers.length, 1);

    // Simulate another tab switching to navy
    store.set(THEME_STORAGE_KEY, 'navy');
    storageHandlers[0]({ key: THEME_STORAGE_KEY });
    assert.equal((globalThis as Record<string, any>).document.documentElement.dataset.theme, 'navy');
    assert.equal(metaTag.content, '#0A0E27');
  } finally {
    if (prevWindow === undefined) {
      delete (globalThis as Record<string, unknown>).window;
    } else {
      (globalThis as Record<string, unknown>).window = prevWindow;
    }
    if (prevDocument === undefined) {
      delete (globalThis as Record<string, unknown>).document;
    } else {
      (globalThis as Record<string, unknown>).document = prevDocument;
    }
  }
});
