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
    tagline: 'Minimalist peach & sakura paws',
    badgeText: 'Purr-fect little stable',
    greetingSub: 'Ready for a calm, cozy day?',
    light: {
      metaThemeColor: '#f6a5c0',
      vars: {
        '--bg': '#fcfbfa',
        '--surface': '#ffffff',
        '--surface-soft': '#faf4f6',
        '--text': '#1f1a1c',
        '--text-muted': '#7d6e74',
        '--border': '#f1e6ea',
        '--primary': '#e86a92',
        '--primary-soft': '#fcebf1',
        '--primary-text': '#ffffff',
        '--accent': '#f0945d',
        '--accent-soft': '#fff1e6',
        '--hero-from': '#f48fb1',
        '--hero-via': '#f9c5d5',
        '--hero-to': '#fcfbfa',
        '--hero-text': '#ffffff',
        '--partner-from': '#fff5ed',
        '--partner-to': '#ffece0',
        '--partner-text': '#2d1c14',
        '--nav-bg': 'rgba(255, 255, 255, 0.92)',
        '--shadow': '0 6px 24px -10px rgba(31, 26, 28, 0.08)',
      },
    },
    dark: {
      metaThemeColor: '#141113',
      vars: {
        '--bg': '#121012',
        '--surface': '#1b171a',
        '--surface-soft': '#241f23',
        '--text': '#faf5f7',
        '--text-muted': '#a3939a',
        '--border': '#2e272c',
        '--primary': '#f087a8',
        '--primary-soft': 'rgba(240, 135, 168, 0.15)',
        '--primary-text': '#121012',
        '--accent': '#f5a676',
        '--accent-soft': 'rgba(245, 166, 118, 0.15)',
        '--hero-from': '#7a2847',
        '--hero-via': '#3d1928',
        '--hero-to': '#121012',
        '--hero-text': '#fff5f8',
        '--partner-from': '#261d19',
        '--partner-to': '#2e211b',
        '--partner-text': '#fef3eb',
        '--nav-bg': 'rgba(27, 23, 26, 0.92)',
        '--shadow': '0 10px 28px -10px rgba(0, 0, 0, 0.45)',
      },
    },
  },
  pastel: {
    id: 'pastel',
    name: 'Blush Bunny',
    shortName: 'Pastel',
    tagline: 'Soft rose & minimalist cream',
    badgeText: 'Our cozy little stable',
    greetingSub: 'Ready for a calm, happy day?',
    light: {
      metaThemeColor: '#ee89a9',
      vars: {
        '--bg': '#fcfbfc',
        '--surface': '#ffffff',
        '--surface-soft': '#f8f2f5',
        '--text': '#1e191c',
        '--text-muted': '#7a6f75',
        '--border': '#efe5ea',
        '--primary': '#e2618c',
        '--primary-soft': '#fbeaf0',
        '--primary-text': '#ffffff',
        '--accent': '#eab308',
        '--accent-soft': '#fef9c3',
        '--hero-from': '#eb7ca3',
        '--hero-via': '#f7c1d4',
        '--hero-to': '#fcfbfc',
        '--hero-text': '#ffffff',
        '--partner-from': '#fff4f7',
        '--partner-to': '#fce7ef',
        '--partner-text': '#2b1820',
        '--nav-bg': 'rgba(255, 255, 255, 0.92)',
        '--shadow': '0 6px 24px -10px rgba(30, 25, 28, 0.08)',
      },
    },
    dark: {
      metaThemeColor: '#131013',
      vars: {
        '--bg': '#110f12',
        '--surface': '#1a171c',
        '--surface-soft': '#241f26',
        '--text': '#f9f5f7',
        '--text-muted': '#a1959c',
        '--border': '#2d2730',
        '--primary': '#ec82a6',
        '--primary-soft': 'rgba(236, 130, 166, 0.15)',
        '--primary-text': '#110f12',
        '--accent': '#facc15',
        '--accent-soft': 'rgba(250, 204, 21, 0.14)',
        '--hero-from': '#752544',
        '--hero-via': '#3b1727',
        '--hero-to': '#110f12',
        '--hero-text': '#fff5f8',
        '--partner-from': '#251a20',
        '--partner-to': '#2e1f27',
        '--partner-text': '#fdf2f6',
        '--nav-bg': 'rgba(26, 23, 28, 0.92)',
        '--shadow': '0 10px 28px -10px rgba(0, 0, 0, 0.45)',
      },
    },
  },
  gojo: {
    id: 'gojo',
    name: 'Gojo ∞',
    shortName: 'Gojo ∞',
    tagline: 'Minimalist Violet & Six Eyes Cyan',
    badgeText: 'Domain: Scuderia ∞',
    greetingSub: 'Throughout heaven & earth, we got this.',
    light: {
      metaThemeColor: '#6d4aff',
      vars: {
        '--bg': '#fafafa',
        '--surface': '#ffffff',
        '--surface-soft': '#f4f3fa',
        '--text': '#11131a',
        '--text-muted': '#6b7280',
        '--border': '#e8e8f0',
        '--primary': '#6d4aff',
        '--primary-soft': '#efecff',
        '--primary-text': '#ffffff',
        '--accent': '#0ea5e9',
        '--accent-soft': '#e0f2fe',
        '--hero-from': '#5b3ce6',
        '--hero-via': '#826cf0',
        '--hero-to': '#fafafa',
        '--hero-text': '#ffffff',
        '--partner-from': '#f2f0ff',
        '--partner-to': '#eaf5ff',
        '--partner-text': '#17152b',
        '--nav-bg': 'rgba(255, 255, 255, 0.92)',
        '--shadow': '0 6px 24px -10px rgba(17, 19, 26, 0.08)',
      },
    },
    dark: {
      metaThemeColor: '#0c0d14',
      vars: {
        '--bg': '#0c0d14',
        '--surface': '#141622',
        '--surface-soft': '#1c1f30',
        '--text': '#f4f6fb',
        '--text-muted': '#8f96ad',
        '--border': '#25293d',
        '--primary': '#8b6eff',
        '--primary-soft': 'rgba(139, 110, 255, 0.16)',
        '--primary-text': '#ffffff',
        '--accent': '#38bdf8',
        '--accent-soft': 'rgba(56, 189, 248, 0.15)',
        '--hero-from': '#3e2494',
        '--hero-via': '#1d1842',
        '--hero-to': '#0c0d14',
        '--hero-text': '#f8fafc',
        '--partner-from': '#191c33',
        '--partner-to': '#1b223a',
        '--partner-text': '#f1f5f9',
        '--nav-bg': 'rgba(20, 22, 34, 0.92)',
        '--shadow': '0 10px 28px -10px rgba(0, 0, 0, 0.5)',
      },
    },
  },
  ferrari: {
    id: 'ferrari',
    name: 'Scuderia F1',
    shortName: 'Ferrari',
    tagline: 'Minimalist Maranello Red & White',
    badgeText: 'Scuderia Family',
    greetingSub: 'Box, box! Ready for a smooth day?',
    light: {
      metaThemeColor: '#d92626',
      vars: {
        '--bg': '#fafafa',
        '--surface': '#ffffff',
        '--surface-soft': '#f7f3f3',
        '--text': '#141417',
        '--text-muted': '#71717a',
        '--border': '#eae6e6',
        '--primary': '#d92626',
        '--primary-soft': '#fdecec',
        '--primary-text': '#ffffff',
        '--accent': '#ca8a04',
        '--accent-soft': '#fef9c3',
        '--hero-from': '#cf2323',
        '--hero-via': '#e85d5d',
        '--hero-to': '#fafafa',
        '--hero-text': '#ffffff',
        '--partner-from': '#fff5f5',
        '--partner-to': '#fef0eb',
        '--partner-text': '#241414',
        '--nav-bg': 'rgba(255, 255, 255, 0.92)',
        '--shadow': '0 6px 24px -10px rgba(20, 20, 23, 0.08)',
      },
    },
    dark: {
      metaThemeColor: '#0e0e11',
      vars: {
        '--bg': '#0e0e11',
        '--surface': '#17171c',
        '--surface-soft': '#202026',
        '--text': '#f8f8fa',
        '--text-muted': '#9a9aa6',
        '--border': '#292932',
        '--primary': '#e53935',
        '--primary-soft': 'rgba(229, 57, 53, 0.16)',
        '--primary-text': '#ffffff',
        '--accent': '#facc15',
        '--accent-soft': 'rgba(250, 204, 21, 0.15)',
        '--hero-from': '#991b1b',
        '--hero-via': '#4c1414',
        '--hero-to': '#0e0e11',
        '--hero-text': '#ffffff',
        '--partner-from': '#241618',
        '--partner-to': '#2b191b',
        '--partner-text': '#fafafa',
        '--nav-bg': 'rgba(23, 23, 28, 0.92)',
        '--shadow': '0 10px 28px -10px rgba(0, 0, 0, 0.5)',
      },
    },
  },
};

export const THEME_ORDER: ThemeId[] = ['cat', 'pastel', 'gojo', 'ferrari'];
