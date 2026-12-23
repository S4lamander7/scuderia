import React, { useCallback, useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { APP_VERSION } from './changelog';
import { BottomNav } from './components/BottomNav';
import { ChatDrawer, KidsDrawer, SettingsDrawer } from './components/Drawers';
import { ExpensesDrawer } from './components/ExpensesDrawer';
import { MealPlannerDrawer } from './components/MealPlannerDrawer';
import { OnboardingWizard } from './components/OnboardingWizard';
import { RecipesDrawer } from './components/RecipesDrawer';
import { useCloudSync } from './hooks/useCloudSync';
import { CalendarScreen } from './screens/CalendarScreen';
import { HomeScreen } from './screens/HomeScreen';
import { MoreScreen } from './screens/MoreScreen';
import { RestockScreen } from './screens/RestockScreen';
import { TasksScreen } from './screens/TasksScreen';
import { useHouseholdStore } from './store/useHouseholdStore';
import { THEMES } from './themes';
import { HouseholdData, TabId } from './types';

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

  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [tasksMode, setTasksMode] = useState<'tasks' | 'bills'>('tasks');
  const [showKids, setShowKids] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showExpenses, setShowExpenses] = useState(false);
  const [showMealPlanner, setShowMealPlanner] = useState(false);
  const [showRecipes, setShowRecipes] = useState(false);
  const [initialRecipeId, setInitialRecipeId] = useState<string | null>(null);
  const [otaAvailableVersion, setOtaAvailableVersion] = useState<string | null>(null);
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
      <main className="w-full max-w-md min-h-screen relative">
        {cloud.pendingJoinCode && !cloud.user && (
          <div className="px-4 pt-3">
            <button
              onClick={cloud.signInWithGoogle}
              className="w-full py-3 px-4 rounded-2xl text-xs font-extrabold flex items-center justify-between gap-2 transition active:scale-[0.98]"
              style={{
                backgroundColor: 'var(--primary)',
                color: 'var(--primary-text)',
                boxShadow: 'var(--shadow)',
              }}
            >
              <span>💌 Invited to Household ({cloud.pendingJoinCode})</span>
              <span className="bg-white/20 px-3 py-1 rounded-full shrink-0">
                Sign in to Join →
              </span>
            </button>
          </div>
        )}
        {otaAvailableVersion && (
          <div className="px-4 pt-3">
            <button
              onClick={applyOtaUpdate}
              className="w-full py-2.5 px-4 rounded-2xl text-xs font-extrabold flex items-center justify-between transition active:scale-[0.98]"
              style={{
                backgroundColor: 'var(--primary)',
                color: 'var(--primary-text)',
                boxShadow: 'var(--shadow)',
              }}
            >
              <span>✨ New update v{otaAvailableVersion} ready!</span>
              <span className="inline-flex items-center gap-1 bg-white/20 px-2.5 py-1 rounded-full">
                <RefreshCw className="w-3 h-3" />
                Update now
              </span>
            </button>
          </div>
        )}
        {activeTab === 'home' && (
          <HomeScreen
            data={data}
            resolvedDark={resolvedDark}
            onNavigate={(tab) => {
              if (tab === 'tasks') setTasksMode('tasks');
              setActiveTab(tab);
            }}
            onOpenKids={() => setShowKids(true)}
            onOpenChat={() => setShowChat(true)}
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
          />
        )}

        <BottomNav
          activeTab={activeTab}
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
