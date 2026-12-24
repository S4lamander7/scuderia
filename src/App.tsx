import React, { useCallback, useEffect, useRef, useState } from 'react';
import { App as CapApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { RefreshCw, X } from 'lucide-react';
import { APP_VERSION } from './changelog';
import { BottomNav } from './components/BottomNav';
import { ChatDrawer, KidsDrawer, SettingsDrawer } from './components/Drawers';
import { ExpensesDrawer } from './components/ExpensesDrawer';
import { MealPlannerDrawer } from './components/MealPlannerDrawer';
import { MemoriesDrawer } from './components/MemoriesDrawer';
import { NotificationsDrawer } from './components/NotificationsDrawer';
import { OnboardingWizard } from './components/OnboardingWizard';
import { RecipesDrawer } from './components/RecipesDrawer';
import { useCloudSync } from './hooks/useCloudSync';
import { useHeroCustom } from './hooks/useHeroCustom';
import {
  clearAllDeviceNotifications,
  fireDeviceNotification,
  initNativePush,
} from './lib/notifications';
import { CalendarScreen } from './screens/CalendarScreen';
import { HomeScreen } from './screens/HomeScreen';
import { MoreScreen } from './screens/MoreScreen';
import { RestockScreen } from './screens/RestockScreen';
import { TasksScreen } from './screens/TasksScreen';
import { useHouseholdStore } from './store/useHouseholdStore';
import { THEMES } from './themes';
import { ActivityNotification, ActivityType, HouseholdData, TabId } from './types';

const TAB_ORDER: TabId[] = ['home', 'tasks', 'calendar', 'restock', 'more'];

export default function App() {
  const store = useHouseholdStore();
  const { data } = store;

  const handleRemoteData = useCallback(
    (shared: Partial<HouseholdData>) => {
      store.applyRemoteSharedData(shared);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const cloud = useCloudSync(data, handleRemoteData);
  const { heroCustom, updateHeroCustom } = useHeroCustom();

  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [pagerPos, setPagerPos] = useState<number>(0);
  const pagerRef = useRef<HTMLDivElement>(null);
  const [tasksMode, setTasksMode] = useState<'tasks' | 'bills'>('tasks');
  const [showKids, setShowKids] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showExpenses, setShowExpenses] = useState(false);
  const [showMealPlanner, setShowMealPlanner] = useState(false);
  const [showRecipes, setShowRecipes] = useState(false);
  const [showMemories, setShowMemories] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [initialRecipeId, setInitialRecipeId] = useState<string | null>(null);
  const [otaAvailableVersion, setOtaAvailableVersion] = useState<string | null>(null);
  const [fcmReady, setFcmReady] = useState(false);
  const [liveToast, setLiveToast] = useState<ActivityNotification | null>(null);
  const [toastOffset, setToastOffset] = useState({ x: 0, y: 0 });
  const [toastDragging, setToastDragging] = useState(false);
  const toastStartRef = useRef<{ x: number; y: number } | null>(null);
  const toastSwipedRef = useRef(false);

  const [lastSeenActivityId, setLastSeenActivityId] = useState<string>(() => {
    try {
      return localStorage.getItem('scuderia_last_seen_act') || '';
    } catch {
      return '';
    }
  });
  const [dismissedNotifIds, setDismissedNotifIds] = useState<Set<string>>(() => {
    try {
      const raw = localStorage.getItem('scuderia_dismissed_acts');
      if (raw) return new Set(JSON.parse(raw) as string[]);
    } catch {
      // ignore
    }
    return new Set();
  });

  const persistDismissed = (next: Set<string>) => {
    try {
      localStorage.setItem(
        'scuderia_dismissed_acts',
        JSON.stringify(Array.from(next).slice(-140))
      );
    } catch {
      // ignore
    }
  };

  const dismissNotification = useCallback((id: string) => {
    if (!id) return;
    setDismissedNotifIds((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      persistDismissed(next);
      return next;
    });
  }, []);

  const dismissNotificationsByType = useCallback(
    (type: ActivityType, specificId?: string) => {
      const matchingIds = (data.activities || [])
        .filter((a) => a.type === type && a.actor !== data.profile.activeUser)
        .map((a) => a.id);
      if (specificId) matchingIds.push(specificId);
      if (matchingIds.length === 0) return;

      setDismissedNotifIds((prev) => {
        const next = new Set(prev);
        let changed = false;
        for (const id of matchingIds) {
          if (!next.has(id)) {
            next.add(id);
            changed = true;
          }
        }
        if (!changed) return prev;
        persistDismissed(next);
        return next;
      });
    },
    [data.activities, data.profile.activeUser]
  );

  const dismissManyNotifications = useCallback((ids: string[]) => {
    if (ids.length === 0) return;
    setDismissedNotifIds((prev) => {
      const next = new Set(prev);
      let changed = false;
      for (const id of ids) {
        if (id && !next.has(id)) {
          next.add(id);
          changed = true;
        }
      }
      if (!changed) return prev;
      persistDismissed(next);
      return next;
    });
  }, []);

  const clearAllNotifications = () => {
    const allIds = (data.activities || []).map((a) => a.id);
    setDismissedNotifIds((prev) => {
      const next = new Set([...Array.from(prev), ...allIds]);
      persistDismissed(next);
      return next;
    });
  };

  // Remember a recent outside-notification tap so newly synced activities are cleared right away too
  const pendingTapDismissRef = useRef<{
    type: ActivityType;
    id?: string;
    expiresAt: number;
  } | null>(null);

  const lastNotifiedActIdRef = useRef<string>(
    (() => {
      try {
        return (
          localStorage.getItem('scuderia_last_notified_act') ||
          data.activities?.[0]?.id ||
          ''
        );
      } catch {
        return data.activities?.[0]?.id || '';
      }
    })()
  );

  // Smoothly scroll the 5-page horizontal pager (like Apex ∞ PagerView!)
  const goToTab = useCallback((tab: TabId, instant = false) => {
    const idx = TAB_ORDER.indexOf(tab);
    if (idx === -1) return;
    setActiveTab(tab);
    const el = pagerRef.current;
    if (el) {
      el.scrollTo({
        left: idx * el.clientWidth,
        behavior: instant ? 'auto' : 'smooth',
      });
    } else {
      setPagerPos(idx);
    }
  }, []);

  const jumpToActivity = useCallback(
    (type: ActivityType) => {
      if (type === 'chat') setShowChat(true);
      else if (type === 'event') goToTab('calendar');
      else if (type === 'task') {
        setTasksMode('tasks');
        goToTab('tasks');
      } else if (type === 'restock') goToTab('restock');
      else if (type === 'expense') setShowExpenses(true);
      else if (type === 'memory') setShowMemories(true);
    },
    [goToTab]
  );

  // Auto-clear unread Chat notifications whenever Couple Chat is opened
  useEffect(() => {
    if (showChat) {
      dismissNotificationsByType('chat');
    }
  }, [showChat, dismissNotificationsByType]);

  // If user just tapped a phone notification from outside Scuderia, clear matching items as soon as sync lands
  useEffect(() => {
    const pending = pendingTapDismissRef.current;
    if (!pending) return;
    if (Date.now() > pending.expiresAt) {
      pendingTapDismissRef.current = null;
      return;
    }
    dismissNotificationsByType(pending.type, pending.id);
  }, [data.activities, dismissNotificationsByType]);

  // Trigger minimalist live notification toast + Android status-bar notification ONCE per new partner update!
  useEffect(() => {
    const newest = data.activities?.[0];
    if (!newest || newest.id === lastNotifiedActIdRef.current) return;

    lastNotifiedActIdRef.current = newest.id;
    try {
      localStorage.setItem('scuderia_last_notified_act', newest.id);
    } catch {
      // ignore
    }

    const pending = pendingTapDismissRef.current;
    const matchedPendingTap =
      pending &&
      Date.now() <= pending.expiresAt &&
      (pending.id === newest.id || pending.type === newest.type);

    if (matchedPendingTap) {
      dismissNotification(newest.id);
      return;
    }

    if (newest.actor !== data.profile.activeUser) {
      // Don't pop a chat toast if Couple Chat is already open right in front of you!
      if (newest.type === 'chat' && showChat) {
        dismissNotification(newest.id);
        return;
      }
      setToastOffset({ x: 0, y: 0 });
      setLiveToast(newest);
      // TikTok-style & Zero-Duplicate:
      // - While inside Scuderia: only show the 1.8s swipeable in-app banner.
      // - On native Android with FCM active: Firebase send-push ALREADY delivers the single locked/background push,
      //   so never fire a second duplicate LocalNotification!
      if (document.visibilityState !== 'visible' && !fcmReady) {
        fireDeviceNotification(
          `${newest.actorName} · ${newest.title}`,
          newest.detail,
          newest.type,
          newest.id
        );
      }
    }
  }, [data.activities, data.profile.activeUser, showChat, dismissNotification, fcmReady]);

  // Clear all Android status-bar notifications the instant you open or return to Scuderia!
  useEffect(() => {
    clearAllDeviceNotifications();
    const onVis = () => {
      if (document.visibilityState === 'visible') {
        clearAllDeviceNotifications();
      }
    };
    document.addEventListener('visibilitychange', onVis);

    let stateHandle: { remove: () => Promise<void> } | null = null;
    let resumeHandle: { remove: () => Promise<void> } | null = null;
    if (Capacitor.isNativePlatform() && Capacitor.isPluginAvailable('App')) {
      CapApp.addListener('appStateChange', ({ isActive }) => {
        if (isActive) clearAllDeviceNotifications();
      })
        .then((h) => {
          stateHandle = h;
        })
        .catch(() => {});
      CapApp.addListener('resume', () => {
        clearAllDeviceNotifications();
      })
        .then((h) => {
          resumeHandle = h;
        })
        .catch(() => {});
    }

    return () => {
      document.removeEventListener('visibilitychange', onVis);
      stateHandle?.remove().catch(() => {});
      resumeHandle?.remove().catch(() => {});
    };
  }, []);

  // Auto-dismiss TikTok-style in-app toast cleanly after 1.8s (pauses while user is swiping it)
  useEffect(() => {
    if (!liveToast || toastDragging) return;
    const timer = setTimeout(() => setLiveToast(null), 1800);
    return () => clearTimeout(timer);
  }, [liveToast, toastDragging]);

  // Silently refresh cloud data whenever switching tabs so Calendar, Tasks & Restock are always 100% up to date!
  useEffect(() => {
    if (cloud.user && cloud.householdId) {
      cloud.syncNow();
    }
  }, [activeTab, cloud.user, cloud.householdId, cloud.syncNow]);

  const fcmTokenRef = useRef<string>('');
  const saveFcmTokenRef = useRef(cloud.saveFcmToken);
  saveFcmTokenRef.current = cloud.saveFcmToken;
  const syncNowRef = useRef(cloud.syncNow);
  syncNowRef.current = cloud.syncNow;
  const dismissByTypeRef = useRef(dismissNotificationsByType);
  dismissByTypeRef.current = dismissNotificationsByType;
  const jumpRef = useRef(jumpToActivity);
  jumpRef.current = jumpToActivity;

  // Register FCM Push token + deep-link AND auto-clear history when tapping an outside phone notification!
  useEffect(() => {
    return initNativePush(
      (token) => {
        fcmTokenRef.current = token;
        setFcmReady(true);
        saveFcmTokenRef.current(token);
      },
      (type, activityId) => {
        pendingTapDismissRef.current = {
          type,
          id: activityId,
          expiresAt: Date.now() + 12000,
        };
        dismissByTypeRef.current(type, activityId);
        setLiveToast(null);
        jumpRef.current(type);
        syncNowRef.current();
      }
    );
  }, []);

  // Re-save FCM token once user & householdId finish loading (or after joining a household)
  useEffect(() => {
    if (cloud.user && cloud.householdId && fcmTokenRef.current) {
      cloud.saveFcmToken(fcmTokenRef.current);
    }
  }, [cloud.user, cloud.householdId, cloud.saveFcmToken]);

  const unreadNotifications = (() => {
    const acts = (data.activities || []).filter(
      (a) => a.actor !== data.profile.activeUser && !dismissedNotifIds.has(a.id)
    );
    if (acts.length === 0) return 0;
    if (!lastSeenActivityId) return acts.length;
    const idx = acts.findIndex((a) => a.id === lastSeenActivityId);
    const newer = idx === -1 ? acts : acts.slice(0, idx);
    return newer.length;
  })();

  const openNotificationsDrawer = () => {
    const newestId = data.activities?.[0]?.id || '';
    if (newestId) {
      setLastSeenActivityId(newestId);
      try {
        localStorage.setItem('scuderia_last_seen_act', newestId);
      } catch {
        // ignore
      }
    }
    setShowNotifications(true);
  };

  const [showOnboarding, setShowOnboarding] = useState(() => {
    try {
      return localStorage.getItem('scuderia_onboarding_done') !== '1';
    } catch {
      return false;
    }
  });

  // Detect native Capacitor Android edge-to-edge status bar inset
  useEffect(() => {
    const isNative = !!(window as any).Capacitor?.isNativePlatform?.();
    document.documentElement.style.setProperty(
      '--native-top-inset',
      isNative ? '38px' : '0px'
    );
  }, []);

  const finishOnboarding = () => {
    try {
      localStorage.setItem('scuderia_onboarding_done', '1');
    } catch {
      // ignore
    }
    setShowOnboarding(false);
  };

  // Auto-skip onboarding once signed into Google / synced household
  useEffect(() => {
    if (cloud.user && showOnboarding) {
      finishOnboarding();
    }
  }, [cloud.user, showOnboarding]);

  // Background OTA version check on launch
  useEffect(() => {
    fetch(`./version.json?t=${Date.now()}`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((meta) => {
        if (meta?.version && meta.version !== APP_VERSION) {
          setOtaAvailableVersion(meta.version);
        }
      })
      .catch(() => {});
  }, []);

  const applyOtaUpdate = async () => {
    try {
      if ('serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.getRegistration();
        if (reg) {
          await reg.update();
          if (reg.waiting) reg.waiting.postMessage({ type: 'SKIP_WAITING' });
        }
      }
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
    } finally {
      window.location.reload();
    }
  };

  const [systemDark, setSystemDark] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const resolvedDark =
    data.appearance === 'dark' || (data.appearance === 'auto' && systemDark);

  useEffect(() => {
    const themeCfg = THEMES[data.theme];
    const palette = resolvedDark ? themeCfg.dark : themeCfg.light;
    const root = document.documentElement;
    Object.entries(palette.vars).forEach(([key, val]) => {
      root.style.setProperty(key, val);
    });
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', palette.metaThemeColor);
  }, [data.theme, resolvedDark]);

  const hasAnyDrawerOpen =
    showChat ||
    showKids ||
    showSettings ||
    showExpenses ||
    showMealPlanner ||
    showRecipes ||
    showMemories ||
    showNotifications;

  // Keep latest close-priority handler in a ref for Android native Back button + Web back button
  const handleBackActionRef = useRef<() => boolean>(() => false);
  handleBackActionRef.current = () => {
    if (showChat) {
      setShowChat(false);
      return true;
    }
    if (showNotifications) {
      setShowNotifications(false);
      return true;
    }
    if (showKids) {
      setShowKids(false);
      return true;
    }
    if (showExpenses) {
      setShowExpenses(false);
      return true;
    }
    if (showMealPlanner) {
      setShowMealPlanner(false);
      return true;
    }
    if (showRecipes) {
      setShowRecipes(false);
      return true;
    }
    if (showMemories) {
      setShowMemories(false);
      return true;
    }
    if (showSettings) {
      setShowSettings(false);
      return true;
    }
    if (activeTab !== 'home') {
      goToTab('home');
      return true;
    }
    return false;
  };

  // Native Android Back Gesture / Button (@capacitor/app) — closes Chat & drawers cleanly instead of exiting!
  useEffect(() => {
    if (!Capacitor.isNativePlatform() || !Capacitor.isPluginAvailable('App')) {
      return;
    }
    let disposed = false;
    let listener: { remove: () => Promise<void> } | null = null;
    CapApp.addListener('backButton', () => {
      const handled = handleBackActionRef.current();
      if (!handled) {
        CapApp.minimizeApp().catch(() => {});
      }
    }).then((h) => {
      if (disposed) h.remove();
      else listener = h;
    });
    return () => {
      disposed = true;
      listener?.remove().catch(() => {});
    };
  }, []);

  // Web/PWA browser back fallback
  useEffect(() => {
    if (hasAnyDrawerOpen) {
      window.history.pushState({ scuderiaDrawer: true }, '');
    }
  }, [hasAnyDrawerOpen]);

  useEffect(() => {
    const onPopState = () => {
      handleBackActionRef.current();
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Re-align horizontal pager on viewport resize (e.g. screen rotation)
  useEffect(() => {
    const onResize = () => {
      const el = pagerRef.current;
      if (!el) return;
      const idx = TAB_ORDER.indexOf(activeTab);
      if (idx >= 0) {
        el.scrollTo({ left: idx * el.clientWidth, behavior: 'auto' });
      }
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [activeTab]);

  // Continuous 120fps horizontal scroll tracker (drives BOTH full-page swipe AND BottomNav pill!)
  const handlePagerScroll = () => {
    const el = pagerRef.current;
    if (!el || el.clientWidth <= 0) return;
    const pos = el.scrollLeft / el.clientWidth;
    setPagerPos(pos);
    const nearest = Math.round(pos);
    const clampedIdx = Math.max(0, Math.min(TAB_ORDER.length - 1, nearest));
    const nextTab = TAB_ORDER[clampedIdx];
    if (nextTab && nextTab !== activeTab) {
      setActiveTab(nextTab);
    }
  };

  // Swipeable In-App Notification Toast touch handlers (swipe left, right, or up to dismiss!)
  const handleToastTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    toastStartRef.current = { x: t.clientX, y: t.clientY };
    toastSwipedRef.current = false;
    setToastDragging(true);
  };

  const handleToastTouchMove = (e: React.TouchEvent) => {
    const st = toastStartRef.current;
    if (!st) return;
    const t = e.touches[0];
    const dx = t.clientX - st.x;
    const dy = Math.min(20, t.clientY - st.y); // allow upward swipe, slight downward cushion
    if (Math.abs(dx) > 8 || Math.abs(dy) > 8) {
      toastSwipedRef.current = true;
    }
    setToastOffset({ x: dx, y: dy });
  };

  const handleToastTouchEnd = () => {
    toastStartRef.current = null;
    setToastDragging(false);
    if (Math.abs(toastOffset.x) > 70 || toastOffset.y < -30) {
      setLiveToast(null);
      setToastOffset({ x: 0, y: 0 });
    } else {
      setToastOffset({ x: 0, y: 0 });
    }
  };

  const uncheckedRestockCount = data.restock.filter((r) => !r.checked).length;

  const handleOpenBills = () => {
    setTasksMode('bills');
    goToTab('tasks');
  };

  return (
    <div
      className="h-dvh w-full flex justify-center overflow-hidden"
      style={{ backgroundColor: 'var(--bg)', color: 'var(--text)' }}
    >
      <main className="w-full max-w-md h-dvh relative overflow-hidden">
        {/* Swipeable Minimalist Live Partner Notification Toast */}
        {liveToast && (
          <div
            className="fixed left-0 right-0 z-50 flex justify-center px-4 pointer-events-none"
            style={{
              top: 'calc(0.75rem + max(env(safe-area-inset-top, 0px), var(--native-top-inset, 0px)))',
            }}
          >
            <div
              onTouchStart={handleToastTouchStart}
              onTouchMove={handleToastTouchMove}
              onTouchEnd={handleToastTouchEnd}
              onClick={() => {
                if (toastSwipedRef.current) return;
                const t = liveToast.type;
                const id = liveToast.id;
                setLiveToast(null);
                dismissNotification(id);
                jumpToActivity(t);
              }}
              className="pointer-events-auto w-full max-w-md p-3 rounded-3xl flex items-center gap-3 text-left backdrop-blur-md cursor-pointer select-none"
              style={{
                backgroundColor: 'var(--surface)',
                border: '1px solid var(--primary)',
                boxShadow: '0 14px 36px -8px rgba(0,0,0,0.28)',
                transform: `translate3d(${toastOffset.x}px, ${toastOffset.y}px, 0)`,
                opacity: Math.max(
                  0.2,
                  1 - Math.max(Math.abs(toastOffset.x) / 200, Math.max(0, -toastOffset.y) / 90)
                ),
                transition: toastDragging
                  ? 'none'
                  : 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1), opacity 180ms ease',
              }}
            >
              <img
                src="./icon-192.png"
                alt="Scuderia"
                className="w-9 h-9 rounded-xl shrink-0 border"
                style={{ borderColor: 'var(--border)' }}
              />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-extrabold truncate" style={{ color: 'var(--primary)' }}>
                  {liveToast.actorName} · {liveToast.title}
                </p>
                <p className="text-xs truncate mt-0.5" style={{ color: 'var(--text)' }}>
                  {liveToast.detail}
                </p>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLiveToast(null);
                }}
                className="p-1.5 rounded-full opacity-60 hover:opacity-100"
                aria-label="Dismiss toast"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Native 120fps Apex ∞-style 5-Page Horizontal Swipe Pager */}
        <div
          ref={pagerRef}
          onScroll={handlePagerScroll}
          className={`flex w-full h-dvh snap-x snap-mandatory no-scrollbar ${
            hasAnyDrawerOpen || showOnboarding ? 'overflow-x-hidden' : 'overflow-x-auto'
          }`}
          style={{
            overscrollBehaviorX: 'contain',
            WebkitOverflowScrolling: 'touch',
          }}
        >
          <section className="w-full shrink-0 snap-start snap-always h-dvh overflow-y-auto no-scrollbar">
            <HomeScreen
              data={data}
              resolvedDark={resolvedDark}
              unreadNotifications={unreadNotifications}
              heroCustom={heroCustom}
              onNavigate={(tab) => {
                if (tab === 'tasks') setTasksMode('tasks');
                goToTab(tab);
              }}
              onOpenKids={() => setShowKids(true)}
              onOpenChat={() => setShowChat(true)}
              onOpenNotifications={openNotificationsDrawer}
              onOpenSettings={() => setShowSettings(true)}
              onOpenExpenses={() => setShowExpenses(true)}
              onSetTheme={store.setTheme}
              onSetAppearance={store.setAppearance}
              onSwitchUser={(role) => store.updateProfile({ activeUser: role })}
              onSendQuickPing={() =>
                store.sendMessage(
                  data.profile.activeUser,
                  'Heading home soon — need anything from the shop? 🛒'
                )
              }
              onSetMood={store.setMood}
            />
          </section>

          <section className="w-full shrink-0 snap-start snap-always h-dvh overflow-y-auto no-scrollbar">
            <TasksScreen
              data={data}
              initialMode={tasksMode}
              onAddTask={store.addTask}
              onUpdateTask={store.updateTask}
              onToggleTask={store.toggleTask}
              onDeleteTask={store.deleteTask}
              onAddBill={store.addBill}
              onPayBill={store.payBill}
              onUnpayBill={store.unpayBill}
              onDeleteBill={store.deleteBill}
            />
          </section>

          <section className="w-full shrink-0 snap-start snap-always h-dvh overflow-y-auto no-scrollbar">
            <CalendarScreen
              data={data}
              hasGoogleToken={cloud.hasGoogleToken}
              onAddEvent={store.addEvent}
              onUpdateEvent={store.updateEvent}
              onMergeGoogleEvents={store.mergeGoogleEvents}
              onDeleteEvent={store.deleteEvent}
              onToggleReminder={store.toggleEventReminder}
            />
          </section>

          <section className="w-full shrink-0 snap-start snap-always h-dvh overflow-y-auto no-scrollbar">
            <RestockScreen
              data={data}
              onAdd={store.addRestock}
              onUpdate={store.updateRestock}
              onDelete={store.deleteRestock}
              onClearChecked={store.clearCheckedRestock}
            />
          </section>

          <section className="w-full shrink-0 snap-start snap-always h-dvh overflow-y-auto no-scrollbar">
            <MoreScreen
              data={data}
              onOpenBills={handleOpenBills}
              onOpenExpenses={() => setShowExpenses(true)}
              onOpenKids={() => setShowKids(true)}
              onOpenChat={() => setShowChat(true)}
              onOpenSettings={() => setShowSettings(true)}
              onOpenMealPlanner={() => setShowMealPlanner(true)}
              onOpenRecipes={() => {
                setInitialRecipeId(null);
                setShowRecipes(true);
              }}
              onOpenMemories={() => setShowMemories(true)}
            />
          </section>
        </div>

        {/* Clean floating toast banners above bottom nav (never pushes Hero header!) */}
        {(otaAvailableVersion || (cloud.pendingJoinCode && !cloud.user)) && (
          <div
            className="fixed left-0 right-0 z-40 flex justify-center px-4 pointer-events-none"
            style={{ bottom: 'calc(5.6rem + env(safe-area-inset-bottom, 0px))' }}
          >
            <div className="w-full max-w-md space-y-2 pointer-events-auto">
              {cloud.pendingJoinCode && !cloud.user && (
                <button
                  onClick={cloud.signInWithGoogle}
                  className="w-full py-3 px-4 rounded-full text-xs font-extrabold flex items-center justify-between gap-2 transition active:scale-[0.98]"
                  style={{
                    backgroundColor: 'var(--primary)',
                    color: 'var(--primary-text)',
                    boxShadow: '0 12px 28px -6px rgba(0,0,0,0.28)',
                  }}
                >
                  <span>💌 Invited ({cloud.pendingJoinCode})</span>
                  <span className="bg-white/20 px-3 py-1 rounded-full shrink-0">
                    Sign in to Join →
                  </span>
                </button>
              )}
              {otaAvailableVersion && (
                <div
                  className="w-full py-2.5 pl-4 pr-2.5 rounded-full text-xs font-extrabold flex items-center justify-between gap-2 backdrop-blur-md"
                  style={{
                    backgroundColor: 'var(--surface)',
                    color: 'var(--text)',
                    border: '1px solid var(--primary)',
                    boxShadow: '0 12px 28px -6px rgba(0,0,0,0.22)',
                  }}
                >
                  <span className="truncate">
                    ✨ Update <strong style={{ color: 'var(--primary)' }}>v{otaAvailableVersion}</strong> ready
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={applyOtaUpdate}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-extrabold transition active:scale-95"
                      style={{
                        backgroundColor: 'var(--primary)',
                        color: 'var(--primary-text)',
                      }}
                    >
                      <RefreshCw className="w-3 h-3" />
                      Update
                    </button>
                    <button
                      onClick={() => setOtaAvailableVersion(null)}
                      className="p-1.5 rounded-full opacity-60 hover:opacity-100"
                      aria-label="Dismiss update"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        <BottomNav
          activeTab={activeTab}
          pagerPos={pagerPos}
          onSelect={(tab) => {
            if (tab === 'tasks') setTasksMode('tasks');
            goToTab(tab);
          }}
          restockCount={uncheckedRestockCount}
        />

        {showKids && (
          <KidsDrawer
            data={data}
            onClose={() => setShowKids(false)}
            onAddMember={store.addMember}
            onUpdateMember={store.updateMember}
            onDeleteMember={store.deleteMember}
            onAddMedLog={store.addMedLog}
          />
        )}

        {showExpenses && (
          <ExpensesDrawer
            data={data}
            onClose={() => setShowExpenses(false)}
            onAddExpense={store.addExpense}
            onDeleteExpense={store.deleteExpense}
          />
        )}

        {showMealPlanner && (
          <MealPlannerDrawer
            data={data}
            onClose={() => setShowMealPlanner(false)}
            onSetPlannedMeal={store.setPlannedMeal}
            onSendToRestock={(ings) => store.addIngredientsToRestock(ings, 'Kitchen')}
            onOpenRecipe={(recId) => {
              setShowMealPlanner(false);
              setInitialRecipeId(recId);
              setShowRecipes(true);
            }}
          />
        )}

        {showRecipes && (
          <RecipesDrawer
            data={data}
            initialRecipeId={initialRecipeId}
            onClose={() => {
              setShowRecipes(false);
              setInitialRecipeId(null);
            }}
            onAddRecipe={store.addRecipe}
            onDeleteRecipe={store.deleteRecipe}
            onSendIngredientsToRestock={(ings, cat) =>
              store.addIngredientsToRestock(ings, cat)
            }
          />
        )}

        {showMemories && (
          <MemoriesDrawer
            data={data}
            onClose={() => setShowMemories(false)}
            onAddMemory={store.addMemory}
            onDeleteMemory={store.deleteMemory}
          />
        )}

        {showNotifications && (
          <NotificationsDrawer
            data={data}
            dismissedIds={dismissedNotifIds}
            fcmReady={fcmReady}
            onDismiss={dismissNotification}
            onDismissMany={dismissManyNotifications}
            onClearAll={clearAllNotifications}
            onClose={() => setShowNotifications(false)}
            onJump={jumpToActivity}
          />
        )}

        {showChat && (
          <ChatDrawer
            data={data}
            onClose={() => setShowChat(false)}
            onSend={store.sendMessage}
          />
        )}

        {showSettings && (
          <SettingsDrawer
            data={data}
            resolvedDark={resolvedDark}
            cloud={cloud}
            heroCustom={heroCustom}
            onUpdateHeroCustom={updateHeroCustom}
            onClose={() => setShowSettings(false)}
            onSetTheme={store.setTheme}
            onSetAppearance={store.setAppearance}
            onUpdateProfile={store.updateProfile}
            onReplayTutorial={() => setShowOnboarding(true)}
            onReset={store.resetDemoData}
          />
        )}

        {showOnboarding && (
          <OnboardingWizard
            data={data}
            resolvedDark={resolvedDark}
            onUpdateProfile={store.updateProfile}
            onUpdateFirstMember={(patch) => {
              if (data.members[0]) store.updateMember(data.members[0].id, patch);
            }}
            onSetTheme={store.setTheme}
            onSetAppearance={store.setAppearance}
            onSignInWithGoogle={cloud.signInWithGoogle}
            onFinish={finishOnboarding}
          />
        )}
      </main>
    </div>
  );
}
