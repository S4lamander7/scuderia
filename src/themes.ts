import { ThemeId } from './types';

export interface ThemePalette {
  metaThemeColor: string;
  vars: {
    '--bg': string;
    '--surface': string;
    '--surface-soft': string;
    '--text': string;
    '--text-muted': string;
    '--border': string;
    '--primary': string;
    '--primary-soft': string;
    '--primary-text': string;
    '--accent': string;
    '--accent-soft': string;
    '--hero-from': string;
    '--hero-via': string;
    '--hero-to': string;
    '--hero-text': string;
    '--partner-from': string;
    '--partner-to': string;
    '--partner-text': string;
    '--nav-bg': string;
    '--shadow': string;
  };
}

export interface ThemeConfig {
  id: ThemeId;
  name: string;
  shortName: string;
  tagline: string;
  badgeText: string;
  greetingSub: string;
  light: ThemePalette;
  dark: ThemePalette;
}

export const THEMES: Record<ThemeId, ThemeConfig> = {
  cat: {
    id: 'cat',
    name: 'Cozy Cat',
    shortName: 'Cat',
    tagline: 'Pastel peach & sakura paws',
    badgeText: 'Purr-fect little stable',
    greetingSub: 'Ready for a cozy, purr-fect day?',
    light: {
      metaThemeColor: '#f472b6',
      vars: {
        '--bg': '#fffaf7',
        '--surface': '#ffffff',
        '--surface-soft': '#fff1f5',
        '--text': '#2a1f24',
        '--text-muted': '#8a727b',
        '--border': '#fde4ec',
        '--primary': '#ec4899',
        '--primary-soft': '#fce7f3',
        '--primary-text': '#ffffff',
        '--accent': '#fb923c',
        '--accent-soft': '#ffedd5',
        '--hero-from': '#f472b6',
        '--hero-via': '#fbcfe8',
        '--hero-to': '#fffaf7',
        '--hero-text': '#ffffff',
        '--partner-from': '#fdba74',
        '--partner-to': '#fb923c',
        '--partner-text': '#2a1810',
        '--nav-bg': 'rgba(255, 255, 255, 0.94)',
        '--shadow': '0 10px 30px -12px rgba(236, 72, 153, 0.16)',
      },
    },
    dark: {
      metaThemeColor: '#1d1519',
      vars: {
        '--bg': '#171115',
        '--surface': '#22191f',
        '--surface-soft': '#2e212a',
        '--text': '#fdf2f8',
        '--text-muted': '#bfa6b2',
        '--border': '#3b2935',
        '--primary': '#f472b6',
        '--primary-soft': 'rgba(244, 114, 182, 0.18)',
        '--primary-text': '#171115',
        '--accent': '#fb923c',
        '--accent-soft': 'rgba(251, 146, 60, 0.18)',
        '--hero-from': '#9d174d',
        '--hero-via': '#501830',
        '--hero-to': '#171115',
        '--hero-text': '#fff1f5',
        '--partner-from': '#c2410c',
        '--partner-to': '#ea580c',
        '--partner-text': '#fff7ed',
        '--nav-bg': 'rgba(34, 25, 31, 0.94)',
        '--shadow': '0 12px 30px -12px rgba(244, 114, 182, 0.28)',
      },
    },
  },
  pastel: {
    id: 'pastel',
    name: 'Blush Bunny',
    shortName: 'Pastel',
    tagline: 'Classic soft rose & cream',
    badgeText: 'Our cozy little stable',
    greetingSub: 'Ready for a calm, happy day?',
    light: {
      metaThemeColor: '#ec4899',
      vars: {
        '--bg': '#fff9fb',
        '--surface': '#ffffff',
        '--surface-soft': '#fdf2f8',
        '--text': '#23191e',
        '--text-muted': '#87757f',
        '--border': '#f9e3ec',
        '--primary': '#e94e89',
        '--primary-soft': '#fce4ee',
        '--primary-text': '#ffffff',
        '--accent': '#f59e0b',
        '--accent-soft': '#fef3c7',
        '--hero-from': '#ef649c',
        '--hero-via': '#f9b8d4',
        '--hero-to': '#fff9fb',
        '--hero-text': '#ffffff',
        '--partner-from': '#ffbe7d',
        '--partner-to': '#ff9a4b',
        '--partner-text': '#23191e',
        '--nav-bg': 'rgba(255, 255, 255, 0.95)',
        '--shadow': '0 10px 28px -12px rgba(233, 78, 137, 0.16)',
      },
    },
    dark: {
      metaThemeColor: '#1a1217',
      vars: {
        '--bg': '#161014',
        '--surface': '#21181e',
        '--surface-soft': '#2c2028',
        '--text': '#fcf5f8',
        '--text-muted': '#b89faa',
        '--border': '#392833',
        '--primary': '#f472b6',
        '--primary-soft': 'rgba(244, 114, 182, 0.18)',
        '--primary-text': '#161014',
        '--accent': '#fbbf24',
        '--accent-soft': 'rgba(251, 191, 36, 0.18)',
        '--hero-from': '#9d174d',
        '--hero-via': '#4c162d',
        '--hero-to': '#161014',
        '--hero-text': '#fff5f9',
        '--partner-from': '#b45309',
        '--partner-to': '#d97706',
        '--partner-text': '#ffffff',
        '--nav-bg': 'rgba(33, 24, 30, 0.95)',
        '--shadow': '0 12px 30px -12px rgba(244, 114, 182, 0.25)',
      },
    },
  },
  gojo: {
    id: 'gojo',
    name: 'Gojo ∞',
    shortName: 'Gojo ∞',
    tagline: 'Limitless Violet & Six Eyes Cyan',
    badgeText: 'Domain: Scuderia ∞',
    greetingSub: 'Throughout heaven & earth, we got this.',
    light: {
      metaThemeColor: '#7c3aed',
      vars: {
        '--bg': '#f8faff',
        '--surface': '#ffffff',
        '--surface-soft': '#f1f0ff',
        '--text': '#0f172a',
        '--text-muted': '#64748b',
        '--border': '#e2e8f0',
        '--primary': '#7c3aed',
        '--primary-soft': '#ede9fe',
        '--primary-text': '#ffffff',
        '--accent': '#0284c7',
        '--accent-soft': '#e0f2fe',
        '--hero-from': '#6d28d9',
        '--hero-via': '#8b5cf6',
        '--hero-to': '#f8faff',
        '--hero-text': '#ffffff',
        '--partner-from': '#0ea5e9',
        '--partner-to': '#7c3aed',
        '--partner-text': '#ffffff',
        '--nav-bg': 'rgba(255, 255, 255, 0.95)',
        '--shadow': '0 10px 28px -12px rgba(124, 58, 237, 0.18)',
      },
    },
    dark: {
      metaThemeColor: '#0b0f1a',
      vars: {
        '--bg': '#0b0f1a',
        '--surface': '#131a2c',
        '--surface-soft': '#1c2540',
        '--text': '#f1f5f9',
        '--text-muted': '#94a3b8',
        '--border': '#253252',
        '--primary': '#8b5cf6',
        '--primary-soft': 'rgba(139, 92, 246, 0.2)',
        '--primary-text': '#ffffff',
        '--accent': '#38bdf8',
        '--accent-soft': 'rgba(56, 189, 248, 0.18)',
        '--hero-from': '#4c1d95',
        '--hero-via': '#1e1b4b',
        '--hero-to': '#0b0f1a',
        '--hero-text': '#f8fafc',
        '--partner-from': '#1d4ed8',
        '--partner-to': '#7c3aed',
        '--partner-text': '#ffffff',
        '--nav-bg': 'rgba(19, 26, 44, 0.94)',
        '--shadow': '0 12px 32px -12px rgba(139, 92, 246, 0.32)',
      },
    },
  },
  ferrari: {
    id: 'ferrari',
    name: 'Scuderia F1',
    shortName: 'Ferrari',
    tagline: 'Maranello Red & Modena Yellow',
    badgeText: 'Scuderia Family 🐴',
    greetingSub: 'Box, box! Ready for a pole-position day?',
    light: {
      metaThemeColor: '#dc2626',
      vars: {
        '--bg': '#fafafa',
        '--surface': '#ffffff',
        '--surface-soft': '#fef2f2',
        '--text': '#18181b',
        '--text-muted': '#71717a',
        '--border': '#e4e4e7',
        '--primary': '#dc2626',
        '--primary-soft': '#fee2e2',
        '--primary-text': '#ffffff',
        '--accent': '#ca8a04',
        '--accent-soft': '#fef9c3',
        '--hero-from': '#dc2626',
        '--hero-via': '#ef4444',
        '--hero-to': '#fafafa',
        '--hero-text': '#ffffff',
        '--partner-from': '#dc2626',
        '--partner-to': '#991b1b',
        '--partner-text': '#ffffff',
        '--nav-bg': 'rgba(255, 255, 255, 0.95)',
        '--shadow': '0 10px 28px -12px rgba(220, 38, 38, 0.16)',
      },
    },
    dark: {
      metaThemeColor: '#111114',
      vars: {
        '--bg': '#111114',
        '--surface': '#1b1b20',
        '--surface-soft': '#26262d',
        '--text': '#fafafa',
        '--text-muted': '#a1a1aa',
        '--border': '#2e2e36',
        '--primary': '#dc2626',
        '--primary-soft': 'rgba(220, 38, 38, 0.22)',
        '--primary-text': '#ffffff',
        '--accent': '#facc15',
        '--accent-soft': 'rgba(250, 204, 21, 0.18)',
        '--hero-from': '#b91c1c',
        '--hero-via': '#7f1d1d',
        '--hero-to': '#111114',
        '--hero-text': '#ffffff',
        '--partner-from': '#dc2626',
        '--partner-to': '#991b1b',
        '--partner-text': '#ffffff',
        '--nav-bg': 'rgba(27, 27, 32, 0.95)',
        '--shadow': '0 12px 32px -12px rgba(220, 38, 38, 0.34)',
      },
    },
  },
};

export const THEME_ORDER: ThemeId[] = ['cat', 'pastel', 'gojo', 'ferrari'];
