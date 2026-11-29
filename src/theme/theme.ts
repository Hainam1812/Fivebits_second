import { useSyncExternalStore } from 'react';

export type ThemeId = 'pixel' | 'navy';

export interface ThemeOption {
  id: ThemeId;
  label: string;
  themeColor: string;
}

export const THEMES: readonly ThemeOption[] = [
  { id: 'pixel', label: 'Pixel', themeColor: '#0C1020' },
  { id: 'navy', label: 'Navy Classic', themeColor: '#0A0E27' },
] as const;

export const DEFAULT_THEME: ThemeId = 'pixel';
export const THEME_STORAGE_KEY = 'ui:theme';

const PIXEL_FONTS_HREF =
  'https://fonts.googleapis.com/css2?family=Pixelify+Sans:wght@500;600;700&display=swap';
const PIXEL_FONT_LINK_ID = 'theme-font-pixelify';

export function normalizeTheme(value: unknown): ThemeId {
  return value === 'navy' || value === 'pixel' ? value : DEFAULT_THEME;
}

export function getStoredTheme(): ThemeId {
  if (typeof window === 'undefined') return DEFAULT_THEME;
  try {
    return normalizeTheme(window.localStorage.getItem(THEME_STORAGE_KEY));
  } catch {
    return DEFAULT_THEME;
  }
}

export function getDocumentTheme(): ThemeId {
  if (typeof document === 'undefined') return DEFAULT_THEME;
  return normalizeTheme(document.documentElement.dataset.theme);
}

export function ensureThemeFonts(theme: ThemeId): void {
  if (typeof document === 'undefined') return;
  if (theme === 'pixel') {
    if (!document.getElementById(PIXEL_FONT_LINK_ID)) {
      const link = document.createElement('link');
      link.id = PIXEL_FONT_LINK_ID;
      link.rel = 'stylesheet';
      link.href = PIXEL_FONTS_HREF;
      document.head.appendChild(link);
    }
  }
}

export function preloadAlternateThemeFonts(currentTheme: ThemeId): void {
  if (currentTheme === 'navy') {
    ensureThemeFonts('pixel');
  }
}

function updateThemeColorMeta(theme: ThemeId): void {
  if (typeof document === 'undefined') return;
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (!meta) return;
  const option = THEMES.find(t => t.id === theme);
  if (option) {
    meta.content = option.themeColor;
  }
}

const listeners = new Set<() => void>();
let isInitialized = false;

function notifyListeners(): void {
  listeners.forEach(listener => listener());
}

export function applyThemeToDom(theme: ThemeId): void {
  if (typeof document === 'undefined') return;
  const normalized = normalizeTheme(theme);
  if (document.documentElement.dataset.theme !== normalized) {
    document.documentElement.dataset.theme = normalized;
  }
  updateThemeColorMeta(normalized);
  ensureThemeFonts(normalized);
}

export function setTheme(next: ThemeId): void {
  const normalized = normalizeTheme(next);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, normalized);
    } catch {
      // Ignore storage quota/privacy mode errors
    }
  }
  applyThemeToDom(normalized);
  notifyListeners();
}

export function initThemeSync(): void {
  if (typeof window === 'undefined' || isInitialized) return;
  isInitialized = true;

  const initial = getStoredTheme();
  applyThemeToDom(initial);

  window.addEventListener('storage', (event: StorageEvent) => {
    if (event.key === THEME_STORAGE_KEY || event.key === null) {
      const next = getStoredTheme();
      applyThemeToDom(next);
      notifyListeners();
    }
  });
}

function subscribeTheme(listener: () => void): () => void {
  if (typeof window !== 'undefined' && !isInitialized) {
    initThemeSync();
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getThemeSnapshot(): ThemeId {
  if (typeof document === 'undefined') return DEFAULT_THEME;
  const fromDom = document.documentElement.dataset.theme;
  if (fromDom === 'pixel' || fromDom === 'navy') {
    return fromDom;
  }
  return getStoredTheme();
}

export function useTheme(): [ThemeId, (next: ThemeId) => void] {
  const theme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    () => DEFAULT_THEME
  );
  return [theme, setTheme];
}
