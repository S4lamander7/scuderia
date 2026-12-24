import React, { useCallback, useEffect, useRef, useState } from 'react';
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
  const [liveToast, setLiveToast] = useState<ActivityNotification | null>(null);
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

  const dismissNotification = (id: string) => {
    setDismissedNotifIds((prev) => {
      const next = new Set(prev);
      next.add(id);
      try {
        localStorage.setItem(
          'scuderia_dismissed_acts',
          JSON.stringify(Array.from(next).slice(-120))
        );
      } catch {
        // ignore
      }
      return next;
    });
  };

  const clearAllNotifications = () => {
    const allIds = (data.activities || []).map((a) => a.id);
    setDismissedNotifIds((prev) => {
      const next = new Set([...Array.from(prev), ...allIds]);
      try {
        localStorage.setItem(
          'scuderia_dismissed_acts',
          JSON.stringify(Array.from(next).slice(-120))
        );
      } catch {
        // ignore
      }
      return next;
    });
  };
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

    if (newest.actor !== data.profile.activeUser) {
      setLiveToast(newest);
      const timer = setTimeout(() => setLiveToast(null), 5000);
      fireDeviceNotification(
        `${newest.actorName} · ${newest.title}`,
        newest.detail,
        newest.type
      );
      return () => clearTimeout(timer);
    }
  }, [data.activities, data.profile.activeUser]);

  const [fcmReady, setFcmReady] = useState(false);
  const fcmTokenRef = useRef<string>('');
  const saveFcmTokenRef = useRef(cloud.saveFcmToken);
  saveFcmTokenRef.current = cloud.saveFcmToken;

  // Register FCM Push token + deep-link to Chat / Calendar / Tasks / Restock when tapping any Android notification!
  useEffect(() => {
    return initNativePush(
      (token) => {
        fcmTokenRef.current = token;
        setFcmReady(true);
        saveFcmTokenRef.current(token);
      },
      (type) => {
        jumpToActivity(type);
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
      (a) => !dismissedNotifIds.has(a.id)
    );
    if (acts.length === 0) return 0;
    if (!lastSeenActivityId) {
      return acts.filter((a) => a.actor !== data.profile.activeUser).length;
    }
    const idx = acts.findIndex((a) => a.id === lastSeenActivityId);
    const newer = idx === -1 ? acts : acts.slice(0, idx);
    return newer.filter((a) => a.actor !== data.profile.activeUser).length;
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

  const jumpToActivity = (type: ActivityType) => {
    if (type === 'chat') setShowChat(true);
    else if (type === 'event') setActiveTab('calendar');
    else if (type === 'task') {
      setTasksMode('tasks');
      setActiveTab('tasks');
    } else if (type === 'restock') setActiveTab('restock');
    else if (type === 'expense') setShowExpenses(true);
    else if (type === 'memory') setShowMemories(true);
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

  // Android Back Gesture: close open drawers first, then return to Home (never exit app abruptly!)
  const hasAnyDrawerOpen =
    showChat ||
    showKids ||
    showSettings ||
    showExpenses ||
    showMealPlanner ||
    showRecipes ||
    showMemories ||
    showNotifications;

  useEffect(() => {
    if (hasAnyDrawerOpen) {
      window.history.pushState({ scuderiaDrawer: true }, '');
    }
  }, [hasAnyDrawerOpen]);

  useEffect(() => {
    const onPopState = () => {
      if (showChat) setShowChat(false);
      else if (showNotifications) setShowNotifications(false);
      else if (showKids) setShowKids(false);
      else if (showExpenses) setShowExpenses(false);
      else if (showMealPlanner) setShowMealPlanner(false);
      else if (showRecipes) setShowRecipes(false);
      else if (showMemories) setShowMemories(false);
      else if (showSettings) setShowSettings(false);
      else if (activeTab !== 'home') setActiveTab('home');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [
    showChat,
    showNotifications,
    showKids,
    showExpenses,
    showMealPlanner,
    showRecipes,
    showMemories,
    showSettings,
    activeTab,
  ]);

  // Apex ∞-style horizontal swipe between tabs with live pill tracking!
  const TAB_ORDER: TabId[] = ['home', 'tasks', 'calendar', 'restock', 'more'];
  const activeTabIndex = TAB_ORDER.indexOf(activeTab);
  const [swipeProgress, setSwipeProgress] = useState(0); // -1..1 fractional tab offset while dragging
  const touchStartRef = useRef<{ x: number; y: number; locked: 'h' | 'v' | null } | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (hasAnyDrawerOpen || showOnboarding) return;
    const t = e.touches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY, locked: null };
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    const st = touchStartRef.current;
    if (!st || hasAnyDrawerOpen || showOnboarding) return;
    const t = e.touches[0];
    const dx = t.clientX - st.x;
    const dy = t.clientY - st.y;
    if (!st.locked) {
      if (Math.abs(dx) > 12 || Math.abs(dy) > 12) {
        st.locked = Math.abs(dx) > Math.abs(dy) * 1.25 ? 'h' : 'v';
      }
      return;
    }
    if (st.locked !== 'h') return;
    const width = window.innerWidth || 360;
    let frac = -dx / (width * 0.65);
    // Clamp at edges
    if (activeTabIndex === 0 && frac < 0) frac *= 0.25;
    if (activeTabIndex === TAB_ORDER.length - 1 && frac > 0) frac *= 0.25;
    setSwipeProgress(Math.max(-1, Math.min(1, frac)));
  };

  const handleTouchEnd = () => {
    const st = touchStartRef.current;
    touchStartRef.current = null;
    if (st?.locked === 'h') {
      if (swipeProgress > 0.28 && activeTabIndex < TAB_ORDER.length - 1) {
        const nextTab = TAB_ORDER[activeTabIndex + 1];
        if (nextTab === 'tasks') setTasksMode('tasks');
        setActiveTab(nextTab);
      } else if (swipeProgress < -0.28 && activeTabIndex > 0) {
        const prevTab = TAB_ORDER[activeTabIndex - 1];
        if (prevTab === 'tasks') setTasksMode('tasks');
        setActiveTab(prevTab);
      }
    }
    setSwipeProgress(0);
  };

  const uncheckedRestockCount = data.restock.filter((r) => !r.checked).length;

  const handleOpenBills = () => {
    setTasksMode('bills');
    setActiveTab('tasks');
  };

  return (
    <div
      className="min-h-screen w-full flex justify-center"
      style={{ backgroundColor: 'var(--bg)', color: 'var(--text)' }}
    >
      <main
        className="w-full max-w-md min-h-screen relative overflow-x-hidden"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {/* Minimalist Live Partner Notification Toast */}
        {liveToast && (
          <div
            className="fixed left-0 right-0 z-50 flex justify-center px-4 pointer-events-none"
            style={{ top: 'calc(0.75rem + max(env(safe-area-inset-top, 0px), var(--native-top-inset, 0px)))' }}
          >
            <button
              onClick={() => {
                const t = liveToast.type;
                setLiveToast(null);
                jumpToActivity(t);
              }}
              className="pointer-events-auto w-full max-w-md p-3 rounded-3xl flex items-center gap-3 text-left backdrop-blur-md transition active:scale-[0.98]"
              style={{
                backgroundColor: 'var(--surface)',
                border: '1px solid var(--primary)',
                boxShadow: '0 14px 36px -8px rgba(0,0,0,0.28)',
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
              <span
                onClick={(e) => {
                  e.stopPropagation();
                  setLiveToast(null);
                }}
                className="p-1.5 rounded-full opacity-60"
              >
                <X className="w-3.5 h-3.5" />
              </span>
            </button>
          </div>
        )}

        {activeTab === 'home' && (
          <HomeScreen
            data={data}
            resolvedDark={resolvedDark}
            unreadNotifications={unreadNotifications}
            heroCustom={heroCustom}
            onNavigate={(tab) => {
              if (tab === 'tasks') setTasksMode('tasks');
              setActiveTab(tab);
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
        )}

        {activeTab === 'tasks' && (
          <TasksScreen
            key={tasksMode}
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
        )}

        {activeTab === 'calendar' && (
          <CalendarScreen
            data={data}
            hasGoogleToken={cloud.hasGoogleToken}
            onAddEvent={store.addEvent}
            onUpdateEvent={store.updateEvent}
            onMergeGoogleEvents={store.mergeGoogleEvents}
            onDeleteEvent={store.deleteEvent}
            onToggleReminder={store.toggleEventReminder}
          />
        )}

        {activeTab === 'restock' && (
          <RestockScreen
            data={data}
            onAdd={store.addRestock}
            onUpdate={store.updateRestock}
            onDelete={store.deleteRestock}
            onClearChecked={store.clearCheckedRestock}
          />
        )}

        {activeTab === 'more' && (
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
        )}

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
          swipeOffset={swipeProgress}
          onSelect={(tab) => {
            if (tab === 'tasks') setTasksMode('tasks');
            setActiveTab(tab);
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
