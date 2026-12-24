export const APP_VERSION = '1.3.4';

export interface ChangelogRelease {
  version: string;
  date: string;
  highlights: string[];
}

export const CHANGELOG: ChangelogRelease[] = [
  {
    version: '1.3.4',
    date: '24 Dec 2026',
    highlights: [
      'Smart Tasks & Chores (Todoist style): split cleanly into Overdue (with 1-tap Move to Today), Today, Coming up (strictly future dates) & Done!',
      'Real recurring chores: ticking off a Daily, Weekly, or Monthly chore automatically schedules the next cycle from today and counts toward Day\'s Progress!',
    ],
  },
  {
    version: '1.3.3',
    date: '24 Dec 2026',
    highlights: [
      'Fixed duplicate notifications! Native Android relies solely on Firebase push when closed (zero double local+FCM alerts)',
      'Auto-clears all Android shade notifications the moment you open Scuderia',
      'WhatsApp-style grouped notifications inside Updates & Alerts (multiple chats or updates stack cleanly under one card with count badge!)',
      'Calendar split into Today / Selected Day + Upcoming Events (nearest 5 upcoming events with Tomorrow / In X days pills)',
    ],
  },
  {
    version: '1.3.2',
    date: '24 Dec 2026',
    highlights: [
      'Fixed 2-phone sync race bug across Calendar, Tasks, Bills, Expenses, Restock, Memories, Recipes & Meal Planner (canonical key sorting prevents Postgres jsonb phantom overwrites!)',
      'Added native Android app-resume sync, tab-switch refresh & faster 5-second live sync so partner events and chores appear immediately after tapping a notification',
      'Snappier TikTok-style in-app notification banner: auto-dismisses cleanly in 1.8 seconds (and still swipeable!)',
    ],
  },
  {
    version: '1.3.1',
    date: '24 Dec 2026',
    highlights: [
      'First permanent Release-signed Android APK! All future APK updates will install directly on top without uninstalling or changing Google Sign-In SHA-1',
      'Includes native Android Back gesture fix for Chat & drawers, Apex ∞-style full-page swipe pager, swipe-to-dismiss alerts & TikTok-style in-app-only banners',
    ],
  },
  {
    version: '1.3.0',
    date: '24 Dec 2026',
    highlights: [
      'True Apex ∞-style full-page horizontal swipe pager: entire tab pages slide side-by-side 1:1 with your finger while the bottom pill glides in sync!',
      'Swipe left, right, or up to dismiss the in-app notification banner & swipe any card in Updates & Alerts to clear it',
      'Tapping a notification from your phone shade/lock screen now automatically removes it from Updates & Alerts history (and opening Chat clears unread chat alerts)',
      'TikTok-style smart notifications: native Android banners only pop up when Scuderia is closed/backgrounded — while inside the app, you only get the sleek swipeable in-app banner!',
      'Added native @capacitor/app Android Back gesture support so sliding back from Chat & drawers closes them cleanly instead of exiting the app (activates in v1.3.0 APK!)',
    ],
  },
  {
    version: '1.2.3',
    date: '24 Dec 2026',
    highlights: [
      'Fixed FCM push token registration stale-closure bug so locked-screen Android push tokens save reliably to Supabase!',
      'Apex ∞-style swipeable tabs with live sliding bottom pill indicator that follows your finger',
      'Android Back gesture now closes Chat & drawers cleanly instead of exiting the app',
      'Notifications tab only shows partner updates (never your own chats) with a sleek inline Clear all link',
    ],
  },
  {
    version: '1.2.2',
    date: '24 Dec 2026',
    highlights: [
      'Clean Life360-style onboarding for new couples: first partner taps "Create New Household" (gets 1 code), second partner simply enters that code to join — no duplicate codes!',
      'Tucked "Join a different household code" behind a subtle link once linked so Settings stays super clean',
    ],
  },
  {
    version: '1.2.1',
    date: '24 Dec 2026',
    highlights: [
      'Locked active household ID on your phone after tapping Join — closing & reopening will NEVER revert to an old invite code!',
      'Added Clear All & auto-clear-on-tap inside Updates & Alerts so notifications stay clean and clutter-free',
      'WhatsApp-style Couple Chat keyboard handling: chat smoothly resizes & scrolls above the keyboard so latest messages are never hidden',
    ],
  },
  {
    version: '1.2.0',
    date: '24 Dec 2026',
    highlights: [
      'True WhatsApp-style Locked-Screen Android Push Notifications via Firebase Cloud Messaging (FCM) + Supabase Edge Function!',
      'Minimalist Scuderia status-bar icon & direct tap deep-linking to Chat, Calendar, Tasks, Restock, Expenses & Memories',
    ],
  },
  {
    version: '1.1.2',
    date: '24 Dec 2026',
    highlights: [
      'Fixed Couple Chat chronological order: messages strictly sort oldest-to-newest with the latest message always at the bottom (auto-scrolls like WhatsApp!)',
    ],
  },
  {
    version: '1.1.1',
    date: '24 Dec 2026',
    highlights: [
      'Always loads your latest joined shared household on reinstall (no more re-syncing!)',
      'Tapping an Android notification now jumps straight to Chat, Calendar, Tasks, Restock, Expenses, or Memories',
      'Fixed Settings name inputs so fast typing never loses characters while syncing',
      'Notifications fire only once per new update — reopening the app keeps the unread Bell counter quietly without repeating alerts',
    ],
  },
  {
    version: '1.1.0',
    date: '24 Dec 2026',
    highlights: [
      'Fixed 2-phone sync overwrite bug with smart fetch-and-merge (chats, chores, events & groceries from both phones never overwrite each other!)',
      'Added native Android Notifications (@capacitor/local-notifications + POST_NOTIFICATIONS + minimalist Scuderia status-bar icon)',
    ],
  },
  {
    version: '1.0.3',
    date: '24 Dec 2026',
    highlights: [
      'Auto-sync on app wake/resume + 15-second live refresh so chats, chores & events never get missed after your phone sleeps!',
    ],
  },
  {
    version: '1.0.2',
    date: '24 Dec 2026',
    highlights: [
      'Cleaned up Settings by removing the duplicate Home Cover Banner row so per-phone Banner & shared Couple Profile Photos are crystal clear',
    ],
  },
  {
    version: '1.0.1',
    date: '24 Dec 2026',
    highlights: [
      'Per-Phone Home Banner customization: switch between Theme gradient, Solid Color picker, or Photo / Animated GIF / Looping Video Live Wallpaper!',
      'Customizable Hero Icon (right of greeting): swap between Theme Icon, your Profile Photo, or any Custom Picture/GIF (saved per phone)',
    ],
  },
  {
    version: '1.0.0',
    date: '24 Dec 2026',
    highlights: [
      'Live Partner Notifications: minimalist top alert toast + Bell icon unread feed + device alerts for new chats, events, chores, groceries & memories!',
      'Memories Gallery (More → Memories): save anniversary, milestone, travel & family photos with lightbox view',
      'Profile Pictures & Home Cover Banner: upload couple avatars & a custom Home header photo in Settings',
      'Editable Calendar Events & Tasks: tap the pencil icon to edit any event or chore without deleting it!',
    ],
  },
  {
    version: '0.9.4',
    date: '23 Dec 2026',
    highlights: [
      'Removed accidental partner-switch pill from Home top bar (each phone sets its own profile once in Settings)',
    ],
  },
  {
    version: '0.9.3',
    date: '23 Dec 2026',
    highlights: [
      'Enabled skipAuthOnlyAuthorizationAfterSignIn for seamless 1-tap native Android Google Sign-In (exact same flow as Apex ∞!)',
    ],
  },
  {
    version: '0.9.2',
    date: '23 Dec 2026',
    highlights: [
      'Fixed native Android Google Sign-In Credential Manager call (works immediately via OTA!)',
    ],
  },
  {
    version: '0.9.1',
    date: '23 Dec 2026',
    highlights: [
      'Improved native Android Google Sign-In flow (separates base sign-in from Calendar/Drive scopes)',
      'Displays exact sign-in error details in Settings if anything fails',
    ],
  },
  {
    version: '0.9.0',
    date: '23 Dec 2026',
    highlights: [
      'True Native Android Google Sign-In inside the APK (native bottom sheet saying "Sign in to Scuderia" — zero Chrome redirect, zero supabase.co URL!)',
      'Auto-skip Onboarding after signing in with Google',
      'Release Keystore signing support in GitHub Actions (Play Store ready!)',
    ],
  },
  {
    version: '0.8.0',
    date: '23 Dec 2026',
    highlights: [
      'Full minimalist-cute theme revamp across Cozy Cat, Blush Bunny, Gojo ∞ & Scuderia F1 (White & Dark)',
      '100% public-ready generic defaults — zero hardcoded personal names anywhere',
      'Fresh Scuderia-v0.8.0.apk release built for easy sharing!',
    ],
  },
  {
    version: '0.7.1',
    date: '23 Dec 2026',
    highlights: [
      'Custom minimalist theme-matched Date Picker across the entire app (replaces default Android teal calendar popup!)',
      'Sleek floating bottom OTA Update pill (never shifts or breaks the top Hero gradient!)',
      'Upgraded Google Sign-In to direct Google Identity Services (shows "Scuderia" cleanly when supported)',
    ],
  },
  {
    version: '0.7.0',
    date: '23 Dec 2026',
    highlights: [
      'Fixed Android edge-to-edge status bar overlap on top headers & bottom nav safe area!',
      'New 4-step First-Time Onboarding & Tutorial wizard (welcome tour, household setup, theme picker & Google sync)',
      'Made default starter data 100% generic & public-ready (with Replay Tutorial button in Settings)',
    ],
  },
  {
    version: '0.6.1',
    date: '23 Dec 2026',
    highlights: [
      'New Gojo ∞ theme emblem: crisp transparent Unlimited Void hand sign + blindfold diamond!',
      'New Scuderia F1 theme icon: minimalist Charles Leclerc #16 Ferrari helmet',
    ],
  },
  {
    version: '0.6.0',
    date: '23 Dec 2026',
    highlights: [
      '1-Tap "Share link" button in Settings (sends WhatsApp-ready ?join=CODE invite link like Life360!)',
      'Auto-join partner household banner when opening a shared invite link',
    ],
  },
  {
    version: '0.5.1',
    date: '23 Dec 2026',
    highlights: [
      'New minimalist Scuderia modern house & crimson prancing horse app logo!',
      'Fixed Node 24 in GitHub Actions so native Android APK builds cleanly',
    ],
  },
  {
    version: '0.5.0',
    date: '23 Dec 2026',
    highlights: [
      'Brand new custom Scuderia shield-stable & kawaii pony app icon!',
      'Native Android APK build pipeline via Capacitor + GitHub Actions Releases (with live OTA updates built in)',
    ],
  },
  {
    version: '0.4.1',
    date: '23 Dec 2026',
    highlights: [
      'Upgraded OTA Update Checker: checks live server version directly and auto-reloads cleanly when a new update is ready',
      'Added automatic "New Update Ready" banner on app open',
    ],
  },
  {
    version: '0.4.0',
    date: '23 Dec 2026',
    highlights: [
      'Phase 2 Kitchen launch: Recipes book (Family Meal & Toddler Meal) with search & 1-tap Send to Restock!',
      'Weekly Meal Planner (Breakfast, Lunch, Snack, Dinner) with weekly ingredient counter + Send to Restock',
      '"What to eat?" Dinner Spinner to randomly pick tonight\'s meal from saved recipes',
    ],
  },
  {
    version: '0.3.0',
    date: '23 Dec 2026',
    highlights: [
      '1-Tap Google Sign-In + Real-Time 2-Phone Household Sync via Supabase!',
      '6-character Household Invite Code to link husband & wife phones while keeping themes separate per phone',
      'Automatic Google Calendar Sync (push new events directly + pull upcoming Google Calendar events)',
      'Auto-upload Expense & Bill receipts directly into organized Google Drive folders (Scuderia Receipts / YYYY-MM or LHDN)',
    ],
  },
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
