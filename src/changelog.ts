export const APP_VERSION = '0.2.0';

export interface ChangelogRelease {
  version: string;
  date: string;
  highlights: string[];
}

export const CHANGELOG: ChangelogRelease[] = [
  {
    version: '0.2.0',
    date: '23 Dec 2026',
    highlights: [
      'Light, Dark & Auto (follow phone) mode for all 4 themes — including White Gojo ∞ & White Scuderia F1!',
      'Expenses tracker with categories, LHDN tax relief tags & receipt photo attachment',
      'Variable monthly bills: confirm exact RM paid each month with receipt & history',
      'Family Members manager: add & update kids or family profiles',
      'Quick Settings gear button on Home + OTA Update Checker & Changelogs',
    ],
  },
  {
    version: '0.1.0',
    date: '23 Dec 2026',
    highlights: [
      'Initial Phase 1 PWA launch: Home, Tasks & Bills, Calendar, Restock, More Hub',
      'Per-phone theme switcher (Cozy Cat, Blush Bunny, Gojo ∞, Scuderia F1)',
      'Kids profile & Fever/Medicine Log + Google Calendar quick export',
    ],
  },
];
