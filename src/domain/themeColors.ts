import { CAMPUS_EVENTS } from '../data/events.js';
import { QUEST_PACKAGES } from '../data/questPackages.js';

export interface ThemeColors {
  color: string;
  accentColor: string;
  rgb: string;
}

export function hexToRgbString(hex: string): string {
  const cleaned = hex.replace('#', '').trim();
  const full =
    cleaned.length === 3
      ? cleaned
          .split('')
          .map(c => c + c)
          .join('')
      : cleaned;
  if (full.length !== 6) return '99, 102, 241';
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) {
    return '99, 102, 241';
  }
  return `${r}, ${g}, ${b}`;
}

export const DAILY_QUEST_THEME: ThemeColors = {
  color: '#E8C27A',
  accentColor: '#E8C27A',
  rgb: '232, 194, 122',
};

const EVENT_THEME_PAIRS: Record<string, { color: string; accentColor: string }> = {
  '#38BDF8': { color: '#62B6F7', accentColor: '#62B6F7' },
  '#F59E0B': { color: '#E8C27A', accentColor: '#E8C27A' },
  '#8B5CF6': { color: '#A99BFF', accentColor: '#A99BFF' },
  '#EF4444': { color: '#FF6B81', accentColor: '#FF6B81' },
  '#10B981': { color: '#34D3A0', accentColor: '#34D3A0' },
  '#EC4899': { color: '#E879D9', accentColor: '#E879D9' },
};

const DEFAULT_THEME: ThemeColors = {
  color: '#E8C27A',
  accentColor: '#E8C27A',
  rgb: '232, 194, 122',
};

export type CategorySlug =
  | 'health'
  | 'lifestyle'
  | 'code'
  | 'learning'
  | 'university'
  | 'productivity'
  | 'growth'
  | 'daily'
  | 'academic'
  | 'default';

export const CATEGORY_HEX: Record<CategorySlug, string> = {
  health: '#34D3A0',
  lifestyle: '#FF8C6B',
  code: '#62B6F7',
  learning: '#A99BFF',
  university: '#2DD4E6',
  productivity: '#FF6B81',
  growth: '#E879D9',
  daily: '#E8C27A',
  academic: '#2DD4E6',
  default: '#E8C27A',
};

export function getCategorySlug(category?: string | null): CategorySlug {
  if (!category) return 'default';
  const normalized = category.trim().toLowerCase();
  if (!normalized) return 'default';

  if (normalized.includes('health') || normalized.includes('sức khỏe') || normalized === 'gym') {
    return 'health';
  }
  if (normalized.includes('lifestyle') || normalized.includes('social') || normalized.includes('balance')) {
    return 'lifestyle';
  }
  if (normalized.includes('code') || normalized.includes('tech') || normalized.includes('bản đồ')) {
    return 'code';
  }
  if (normalized.includes('learning') || normalized.includes('knowledge') || normalized.includes('học tập')) {
    return 'learning';
  }
  if (normalized.includes('university') || normalized.includes('ai') || normalized.includes('sự kiện')) {
    return 'university';
  }
  if (normalized.includes('productivity') || normalized.includes('planning')) {
    return 'productivity';
  }
  if (normalized.includes('growth') || normalized.includes('phát triển')) {
    return 'growth';
  }
  if (normalized.includes('daily')) {
    return 'daily';
  }
  if (normalized.includes('academic')) {
    return 'academic';
  }
  return 'default';
}

export function isAsciiDisplay(text?: string | null): boolean {
  if (!text) return false;
  return /^[\x20-\x7E]+$/.test(text.trim());
}

export function getQuestThemeColors(params: {
  source?: 'daily' | 'package' | 'event';
  packageId?: string;
  questId?: string;
}): ThemeColors {
  if (params.source === 'daily') {
    return DAILY_QUEST_THEME;
  }

  if (params.packageId) {
    const pkg = QUEST_PACKAGES.find(p => p.id === params.packageId);
    if (pkg) {
      const catColor = CATEGORY_HEX[getCategorySlug(pkg.category)];
      return {
        color: catColor,
        accentColor: catColor,
        rgb: hexToRgbString(catColor),
      };
    }
  }

  if (params.source === 'event' && params.questId) {
    const event = CAMPUS_EVENTS.find(ev => ev.tasks.some(t => t.id === params.questId));
    if (event) {
      const pair = EVENT_THEME_PAIRS[event.accentColor];
      if (pair) {
        return {
          color: pair.color,
          accentColor: pair.accentColor,
          rgb: hexToRgbString(pair.accentColor),
        };
      }
    }
  }

  return DEFAULT_THEME;
}

const EVENT_ACCENT_TO_CATEGORY: Record<string, CategorySlug> = {
  '#38BDF8': 'code',
  '#F59E0B': 'daily',
  '#8B5CF6': 'learning',
  '#EF4444': 'productivity',
  '#10B981': 'health',
  '#EC4899': 'growth',
};

export function getEventCategorySlug(accentColor?: string | null): CategorySlug {
  if (!accentColor) return 'default';
  return EVENT_ACCENT_TO_CATEGORY[accentColor.toUpperCase()] || 'default';
}

const PACKAGE_DISPLAY_LABELS: Record<string, string> = {
  'pkg-master-python': 'Master Python',
  'pkg-gym-rat': 'Gym Rat',
  'pkg-nerd-mode': 'Nerd Mode',
  'pkg-ai-hcmus-er': 'AI HCMUS-ER',
  'pkg-touch-grass': 'Touch Grass',
  'pkg-main-character-arc': 'Main Character Arc',
  'pkg-deadline-survivor': 'Deadline Survivor',
};

export function getQuestSourceLabel(params: {
  source?: 'daily' | 'package' | 'event';
  packageId?: string;
  questId?: string;
}): string | undefined {
  if (params.source === 'daily') {
    return 'Daily';
  }

  if (params.packageId) {
    if (PACKAGE_DISPLAY_LABELS[params.packageId]) {
      return PACKAGE_DISPLAY_LABELS[params.packageId];
    }
    const pkg = QUEST_PACKAGES.find(p => p.id === params.packageId);
    if (pkg) {
      return pkg.title
        .toLowerCase()
        .replace(/(^|\s|-)\S/g, match => match.toUpperCase());
    }
  }

  if (params.source === 'event' && params.questId) {
    const event = CAMPUS_EVENTS.find(ev => ev.tasks.some(t => t.id === params.questId));
    if (event) {
      return event.title;
    }
  }

  return undefined;
}
