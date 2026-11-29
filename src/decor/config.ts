import { useEffect, useState } from 'react';

export const DECOR_ENABLED_STORAGE_KEY = 'decor:enabled';
export const DECOR_SESSION_SEED_KEY = 'decor:session-seed';
const DECOR_TOGGLE_EVENT = 'decor:enabled-change';

/**
 * Routes where Layer B (random background student items) is disabled.
 * Layer A (fixed night scene) remains active unless decor is globally turned off.
 */
export const DECOR_SCATTER_DISABLED_ROUTES: readonly string[] = [
  '/play/map',
  '/play/timetable',
  '/cart',
  '/checkout',
  '/order',
];

export function isScatterEnabledForPath(pathname: string): boolean {
  const normalized = pathname.toLowerCase();
  return !DECOR_SCATTER_DISABLED_ROUTES.some(
    prefix => normalized === prefix || normalized.startsWith(`${prefix}/`)
  );
}

export function getDecorEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const stored = window.localStorage.getItem(DECOR_ENABLED_STORAGE_KEY);
    if (stored === null) return true;
    return stored !== 'false' && stored !== '0';
  } catch {
    return true;
  }
}

export function setDecorEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(DECOR_ENABLED_STORAGE_KEY, enabled ? 'true' : 'false');
  } catch {}
  document.documentElement.setAttribute('data-decor', enabled ? 'on' : 'off');
  window.dispatchEvent(new CustomEvent(DECOR_TOGGLE_EVENT, { detail: enabled }));
}

export function useDecorEnabled(): [boolean, (next: boolean) => void] {
  const [enabled, setEnabledState] = useState<boolean>(() => getDecorEnabled());

  useEffect(() => {
    document.documentElement.setAttribute('data-decor', enabled ? 'on' : 'off');
  }, [enabled]);

  useEffect(() => {
    const onCustom = (e: Event) => {
      const detail = (e as CustomEvent<boolean>).detail;
      if (typeof detail === 'boolean') {
        setEnabledState(detail);
      } else {
        setEnabledState(getDecorEnabled());
      }
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key === DECOR_ENABLED_STORAGE_KEY) {
        setEnabledState(getDecorEnabled());
      }
    };
    window.addEventListener(DECOR_TOGGLE_EVENT, onCustom);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(DECOR_TOGGLE_EVENT, onCustom);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  return [enabled, setDecorEnabled];
}

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  return reduced;
}

export function useTabHidden(): boolean {
  const [hidden, setHidden] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.hidden : false
  );

  useEffect(() => {
    const onVis = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  return hidden;
}

export function getSessionSeed(): number {
  if (typeof window === 'undefined') return 0x5f3759df;
  try {
    const existing = window.sessionStorage.getItem(DECOR_SESSION_SEED_KEY);
    if (existing) {
      const parsed = Number.parseInt(existing, 10);
      if (Number.isFinite(parsed)) return parsed >>> 0;
    }
    const fresh = (Math.floor(Math.random() * 0xffffffff) ^ Date.now()) >>> 0;
    window.sessionStorage.setItem(DECOR_SESSION_SEED_KEY, String(fresh));
    return fresh;
  } catch {
    return 0x5f3759df;
  }
}

export function hashStringFNV1a(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
