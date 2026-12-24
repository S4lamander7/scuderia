import React, { useMemo, useState } from 'react';
import {
  Bell,
  Check,
  ChevronRight,
  Heart,
  MessageCircle,
  Monitor,
  Moon,
  Palette,
  Search,
  Send,
  Settings,
  Star,
  Sun,
  X,
} from 'lucide-react';
import { CoupleMascot, HeroMascot } from '../components/ThemeMascots';
import { HeroCustomization } from '../hooks/useHeroCustom';
import { calcAgeLabel } from '../store/useHouseholdStore';
import { THEME_ORDER, THEMES } from '../themes';
import {
  AppearanceMode,
  HouseholdData,
  PartnerRole,
  TabId,
  ThemeId,
} from '../types';

interface HomeScreenProps {
  data: HouseholdData;
  resolvedDark: boolean;
  unreadNotifications: number;
  heroCustom: HeroCustomization;
  onNavigate: (tab: TabId) => void;
  onOpenKids: () => void;
  onOpenChat: () => void;
  onOpenNotifications: () => void;
  onOpenSettings: () => void;
  onOpenExpenses: () => void;
  onSetTheme: (theme: ThemeId) => void;
  onSetAppearance: (mode: AppearanceMode) => void;
  onSwitchUser: (role: PartnerRole) => void;
  onSendQuickPing: () => void;
  onSetMood: (role: PartnerRole, emoji: string, label: string) => void;
}

const MOOD_PRESETS = [
  { emoji: '✨', label: 'Feeling good' },
  { emoji: '🪫', label: 'Low battery' },
  { emoji: '🍜', label: 'Craving food' },
  { emoji: '🏎️', label: 'In the zone' },
  { emoji: '😴', label: 'Need rest' },
];

export const HomeScreen: React.FC<HomeScreenProps> = ({
  data,
  resolvedDark,
  unreadNotifications,
  heroCustom,
  onNavigate,
  onOpenKids,
  onOpenChat,
  onOpenNotifications,
  onOpenSettings,
  onOpenExpenses,
  onSetTheme,
  onSetAppearance,
  onSendQuickPing,
  onSetMood,
}) => {
  const [query, setQuery] = useState('');
  const [showThemeSheet, setShowThemeSheet] = useState(false);
  const [showMoodPicker, setShowMoodPicker] = useState(false);
  const [pingSent, setPingSent] = useState(false);

  const themeCfg = THEMES[data.theme];
  const { profile } = data;
  const activeName =
    profile.activeUser === 'wife' ? profile.wifeName : profile.husbandName;
  const partnerRole: PartnerRole =
    profile.activeUser === 'wife' ? 'husband' : 'wife';
  const partnerName =
    partnerRole === 'wife' ? profile.wifeName : profile.husbandName;

  const firstKid = data.members[0];

  const daysTogether = useMemo(() => {
    const start = new Date(profile.togetherSince);
    const now = new Date();
    const diff = Math.max(
      1,
      Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
    );
    return diff.toLocaleString();
  }, [profile.togetherSince]);

  const wifeDone = data.tasks.filter(
    (t) => t.done && (t.assignee === 'wife' || t.assignee === 'both')
  ).length;
  const husbandDone = data.tasks.filter(
    (t) => t.done && (t.assignee === 'husband' || t.assignee === 'both')
  ).length;

  const paidBills = data.bills.filter((b) => b.paid);
  const paidBillsSum = paidBills.reduce((s, b) => s + b.amount, 0);
  const expensesSum = data.expenses.reduce((s, e) => s + e.amount, 0);
  const totalSpentThisMonth = paidBillsSum + expensesSum;

  const nextEvent = data.events[0];
  const latestMsg = data.messages[0];

  const weekDays = useMemo(() => {
    const now = new Date();
    const dayOfWeek = now.getDay();
    const sunday = new Date(now);
    sunday.setDate(now.getDate() - dayOfWeek);
    const labels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return labels.map((label, i) => {
      const d = new Date(sunday);
      d.setDate(sunday.getDate() + i);
      return {
        label,
        num: d.getDate(),
        isToday: i === dayOfWeek,
        isPast: i < dayOfWeek,
      };
    });
  }, []);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return null;
    return {
      tasks: data.tasks.filter((t) => t.title.toLowerCase().includes(q)),
      restock: data.restock.filter((r) => r.name.toLowerCase().includes(q)),
      events: data.events.filter((e) => e.title.toLowerCase().includes(q)),
      expenses: data.expenses.filter((ex) =>
        ex.title.toLowerCase().includes(q)
      ),
    };
  }, [query, data]);

  const handleQuickPing = () => {
    onSendQuickPing();
    setPingSent(true);
    setTimeout(() => setPingSent(false), 2500);
  };

  const myAvatar =
    profile.activeUser === 'wife' ? profile.wifeAvatar : profile.husbandAvatar;
  const activeBannerUrl =
    heroCustom.bannerMode === 'media'
      ? heroCustom.bannerMediaUrl
      : heroCustom.bannerMode === 'theme'
      ? profile.homeBanner
      : undefined;
  const isVideoBanner =
    heroCustom.bannerMode === 'media' && heroCustom.bannerMediaKind === 'video';

  return (
    <div className="pb-28">
      {/* Hero Header (Theme Gradient, Solid Color, or Photo/GIF/Video Live Wallpaper) */}
      <div
        className={`${
          heroCustom.bannerMode === 'solid' ? '' : 'hero-gradient'
        } px-5 pb-6 rounded-b-[32px] safe-top-hero relative overflow-hidden`}
        style={
          heroCustom.bannerMode === 'solid'
            ? {
                background: `linear-gradient(180deg, ${heroCustom.solidColor} 0%, ${heroCustom.solidColor} 78%, var(--bg) 100%)`,
              }
            : undefined
        }
      >
        {activeBannerUrl && (
          <>
            {isVideoBanner ? (
              <video
                src={activeBannerUrl}
                autoPlay
                loop
                muted
                playsInline
                className="absolute inset-0 w-full h-full object-cover"
              />
            ) : (
              <img
                src={activeBannerUrl}
                alt="Home cover"
                className="absolute inset-0 w-full h-full object-cover"
              />
            )}
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(0,0,0,0.36) 0%, rgba(0,0,0,0.48) 70%, var(--bg) 100%)',
              }}
            />
          </>
        )}
        <div className="relative z-10">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            {profile.kidsEnabled && firstKid && (
              <button
                onClick={onOpenKids}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold backdrop-blur-md transition active:scale-95"
                style={{
                  backgroundColor: 'rgba(255,255,255,0.22)',
                  color: 'var(--hero-text)',
                }}
              >
                <Star className="w-3.5 h-3.5 fill-current" />
                <span>
                  {data.members.length === 1
                    ? `${firstKid.name} · ${calcAgeLabel(firstKid.dob)}`
                    : `Family · ${data.members.length}`}
                </span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowThemeSheet(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold backdrop-blur-md transition active:scale-95"
              style={{
                backgroundColor: 'rgba(255,255,255,0.22)',
                color: 'var(--hero-text)',
              }}
            >
              <Palette className="w-3.5 h-3.5" />
              <span>{themeCfg.shortName}</span>
            </button>
            <button
              onClick={onOpenNotifications}
              aria-label="Open Notifications"
              className="relative w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-md transition active:scale-95"
              style={{
                backgroundColor: 'rgba(255,255,255,0.22)',
                color: 'var(--hero-text)',
              }}
            >
              <Bell className="w-4 h-4" />
              {unreadNotifications > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-red-500 text-white text-[10px] font-extrabold flex items-center justify-center">
                  {unreadNotifications > 9 ? '9+' : unreadNotifications}
                </span>
              )}
            </button>
            <button
              onClick={onOpenSettings}
              aria-label="Open Settings"
              className="w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-md transition active:scale-95"
              style={{
                backgroundColor: 'rgba(255,255,255,0.22)',
                color: 'var(--hero-text)',
              }}
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Greeting + Mascot */}
        <div className="flex items-end justify-between gap-3">
          <div className="flex-1 min-w-0">
            <span
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold mb-2 backdrop-blur-md"
              style={{
                backgroundColor: 'rgba(255,255,255,0.2)',
                color: 'var(--hero-text)',
              }}
            >
              <Heart className="w-3 h-3 fill-current" />
              {themeCfg.badgeText}
            </span>
            <h1
              className="text-3xl font-extrabold tracking-tight leading-tight"
              style={{ color: 'var(--hero-text)' }}
            >
              Hey, {activeName}
            </h1>
            <p
              className="text-sm font-medium mt-1 opacity-90"
              style={{ color: 'var(--hero-text)' }}
            >
              {themeCfg.greetingSub}
            </p>
          </div>
          <button
            onClick={onOpenSettings}
            title="Tap to change Hero Icon / Profile Pic"
            className="shrink-0 transition active:scale-95"
          >
            {heroCustom.heroIconMode === 'custom' && heroCustom.customHeroImage ? (
              <img
                src={heroCustom.customHeroImage}
                alt="Hero icon"
                className="w-22 h-22 rounded-[26px] object-cover border-2 border-white/60 shadow-lg"
              />
            ) : heroCustom.heroIconMode === 'profile' && myAvatar ? (
              <img
                src={myAvatar}
                alt={activeName}
                className="w-22 h-22 rounded-full object-cover border-3 border-white/80 shadow-lg"
              />
            ) : (
              <HeroMascot theme={data.theme} className="w-24 h-24 drop-shadow-md" />
            )}
          </button>
        </div>

        {/* Global Search Bar */}
        <div className="mt-4 relative">
          <Search
            className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2"
            style={{ color: 'var(--text-muted)' }}
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tasks, groceries, expenses, events..."
            className="w-full pl-11 pr-10 py-3 rounded-full text-sm font-medium outline-none"
            style={{
              backgroundColor: 'var(--surface)',
              color: 'var(--text)',
              boxShadow: 'var(--shadow)',
            }}
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1"
              style={{ color: 'var(--text-muted)' }}
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        </div>
      </div>

      {/* Live Search Dropdown */}
      {searchResults && (
        <div className="px-5 mt-3">
          <div className="card-surface rounded-3xl p-4 space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Search Results
            </p>
            {searchResults.tasks.length === 0 &&
            searchResults.restock.length === 0 &&
            searchResults.events.length === 0 &&
            searchResults.expenses.length === 0 ? (
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                No matches found for &ldquo;{query}&rdquo;
              </p>
            ) : (
              <div className="space-y-2 text-sm">
                {searchResults.tasks.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => onNavigate('tasks')}
                    className="w-full text-left flex items-center justify-between py-1.5 px-2 rounded-xl"
                    style={{ backgroundColor: 'var(--surface-soft)' }}
                  >
                    <span className="font-semibold">{t.title}</span>
                    <span className="text-xs" style={{ color: 'var(--primary)' }}>Task</span>
                  </button>
                ))}
                {searchResults.restock.map((r) => (
                  <button
                    key={r.id}
                    onClick={() => onNavigate('restock')}
                    className="w-full text-left flex items-center justify-between py-1.5 px-2 rounded-xl"
                    style={{ backgroundColor: 'var(--surface-soft)' }}
                  >
                    <span className="font-semibold">{r.name} ({r.qty})</span>
                    <span className="text-xs" style={{ color: 'var(--primary)' }}>Restock</span>
                  </button>
                ))}
                {searchResults.expenses.map((ex) => (
                  <button
                    key={ex.id}
                    onClick={onOpenExpenses}
                    className="w-full text-left flex items-center justify-between py-1.5 px-2 rounded-xl"
                    style={{ backgroundColor: 'var(--surface-soft)' }}
                  >
                    <span className="font-semibold">
                      {ex.title} ({profile.currency} {ex.amount.toFixed(0)})
                    </span>
                    <span className="text-xs" style={{ color: 'var(--primary)' }}>Expense</span>
                  </button>
                ))}
                {searchResults.events.map((e) => (
                  <button
                    key={e.id}
                    onClick={() => onNavigate('calendar')}
                    className="w-full text-left flex items-center justify-between py-1.5 px-2 rounded-xl"
                    style={{ backgroundColor: 'var(--surface-soft)' }}
                  >
                    <span className="font-semibold">{e.title}</span>
                    <span className="text-xs" style={{ color: 'var(--primary)' }}>Event</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="px-5 mt-4 space-y-4">
        {/* Couple Counter + Weekly Streak + Mood */}
        <div className="card-surface rounded-[28px] p-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold"
                style={{
                  backgroundColor: 'var(--primary-soft)',
                  color: 'var(--primary)',
                }}
              >
                <Heart className="w-3 h-3 fill-current" />
                Together since {profile.togetherSince.slice(0, 4)}
              </span>
              <h2 className="text-2xl font-extrabold mt-2 tracking-tight">
                {daysTogether} Days
              </h2>
              <p className="text-xs font-medium mt-0.5" style={{ color: 'var(--text-muted)' }}>
                {profile.wifeName}: {wifeDone} · {profile.husbandName}: {husbandDone} done
              </p>
            </div>
            {profile.wifeAvatar || profile.husbandAvatar ? (
              <div className="flex items-center -space-x-3 shrink-0 pt-1">
                {profile.wifeAvatar ? (
                  <img
                    src={profile.wifeAvatar}
                    alt={profile.wifeName}
                    className="w-12 h-12 rounded-full object-cover border-2 shadow-sm"
                    style={{ borderColor: 'var(--surface)' }}
                  />
                ) : (
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center text-sm font-extrabold border-2"
                    style={{
                      backgroundColor: 'var(--primary-soft)',
                      color: 'var(--primary)',
                      borderColor: 'var(--surface)',
                    }}
                  >
                    {profile.wifeName.slice(0, 1).toUpperCase()}
                  </div>
                )}
                {profile.husbandAvatar ? (
                  <img
                    src={profile.husbandAvatar}
                    alt={profile.husbandName}
                    className="w-12 h-12 rounded-full object-cover border-2 shadow-sm"
                    style={{ borderColor: 'var(--surface)' }}
                  />
                ) : (
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center text-sm font-extrabold border-2"
                    style={{
                      backgroundColor: 'var(--accent-soft)',
                      color: 'var(--accent)',
                      borderColor: 'var(--surface)',
                    }}
                  >
                    {profile.husbandName.slice(0, 1).toUpperCase()}
                  </div>
                )}
              </div>
            ) : (
              <CoupleMascot theme={data.theme} className="w-24 h-16 shrink-0" />
            )}
          </div>

          {/* Weekly Streak Strip */}
          <div className="grid grid-cols-7 gap-1 mt-4 pt-3 border-t" style={{ borderColor: 'var(--border)' }}>
            {weekDays.map((d) => (
              <div key={d.label} className="flex flex-col items-center gap-1.5">
                <span
                  className="text-[11px] font-semibold"
                  style={{ color: d.isToday ? 'var(--primary)' : 'var(--text-muted)' }}
                >
                  {d.label}
                </span>
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition"
                  style={{
                    backgroundColor: d.isToday
                      ? 'var(--primary)'
                      : d.isPast
                      ? 'var(--primary-soft)'
                      : 'transparent',
                    color: d.isToday
                      ? 'var(--primary-text)'
                      : d.isPast
                      ? 'var(--primary)'
                      : 'var(--text-muted)',
                  }}
                >
                  {d.isPast || d.isToday ? <Check className="w-4 h-4 stroke-[2.5]" /> : d.num}
                </div>
              </div>
            ))}
          </div>

          {/* Daily Mood / Battery Check-In */}
          <div
            className="mt-4 pt-3 border-t flex items-center justify-between gap-2 text-xs"
            style={{ borderColor: 'var(--border)' }}
          >
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-1 rounded-full font-semibold" style={{ backgroundColor: 'var(--surface-soft)' }}>
                {profile.wifeName}: {data.moods.wife.emoji} {data.moods.wife.label}
              </span>
              <span className="px-2.5 py-1 rounded-full font-semibold" style={{ backgroundColor: 'var(--surface-soft)' }}>
                {profile.husbandName}: {data.moods.husband.emoji} {data.moods.husband.label}
              </span>
            </div>
            <button
              onClick={() => setShowMoodPicker((s) => !s)}
              className="font-bold shrink-0"
              style={{ color: 'var(--primary)' }}
            >
              Set mood
            </button>
          </div>

          {showMoodPicker && (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {MOOD_PRESETS.map((m) => (
                <button
                  key={m.label}
                  onClick={() => {
                    onSetMood(profile.activeUser, m.emoji, m.label);
                    setShowMoodPicker(false);
                  }}
                  className="px-2.5 py-1 rounded-full text-xs font-semibold transition active:scale-95"
                  style={{
                    backgroundColor: 'var(--primary-soft)',
                    color: 'var(--text)',
                  }}
                >
                  {m.emoji} {m.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Partner Latest Message + Quick Ping Card (Minimalist Tinted) */}
        <div
          className="partner-gradient rounded-[26px] p-5 relative overflow-hidden"
          style={{
            color: 'var(--partner-text)',
            border: '1px solid var(--border)',
            boxShadow: 'var(--shadow)',
          }}
        >
          <p className="text-[11px] font-bold uppercase tracking-wider opacity-65">
            Latest from {latestMsg?.from === 'wife' ? profile.wifeName : profile.husbandName}
          </p>
          <p className="text-[15px] font-bold mt-1.5 pr-4 leading-snug">
            &ldquo;{latestMsg?.text || 'Send a quick note or reminder!'}&rdquo;
          </p>
          <div className="flex items-center gap-2 mt-4 flex-wrap">
            <button
              onClick={onOpenChat}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold transition active:scale-95"
              style={{
                backgroundColor: 'var(--primary)',
                color: 'var(--primary-text)',
              }}
            >
              <MessageCircle className="w-3.5 h-3.5" />
              Chat with {partnerName}
            </button>
            <button
              onClick={handleQuickPing}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold transition active:scale-95"
              style={{
                backgroundColor: 'var(--surface)',
                color: 'var(--text)',
                border: '1px solid var(--border)',
              }}
            >
              <Send className="w-3.5 h-3.5" />
              {pingSent ? 'Ping sent! ✓' : 'Heading home?'}
            </button>
          </div>
        </div>

        {/* Bottom 2-Column Summary Cards */}
        <div className="grid grid-cols-2 gap-3.5">
          <button
            onClick={() => onNavigate('tasks')}
            className="card-surface rounded-[26px] p-4 text-left transition active:scale-[0.98]"
          >
            <div className="flex items-center justify-between mb-3">
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center"
                style={{
                  backgroundColor: 'rgba(16, 185, 129, 0.14)',
                  color: '#10b981',
                }}
              >
                <Check className="w-5 h-5 stroke-[2.5]" />
              </div>
              <span
                className="text-[11px] font-bold px-2.5 py-0.5 rounded-full"
                style={{
                  backgroundColor: 'rgba(16, 185, 129, 0.14)',
                  color: '#10b981',
                }}
              >
                {paidBills.length}/{data.bills.length} paid
              </span>
            </div>
            <p className="text-sm font-extrabold">Bills & Next Appt</p>
            <p className="text-xs mt-0.5 truncate" style={{ color: 'var(--text-muted)' }}>
              {nextEvent ? nextEvent.title : 'All clear!'}
            </p>
          </button>

          <button
            onClick={onOpenExpenses}
            className="card-surface rounded-[26px] p-4 text-left transition active:scale-[0.98]"
          >
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-bold">Spent this month</p>
              <ChevronRight className="w-4 h-4" style={{ color: 'var(--text-muted)' }} />
            </div>
            <div className="flex items-end gap-1.5 h-10 mb-2">
              {[25, 40, 30, 55, 35, 85].map((h, idx) => (
                <div
                  key={idx}
                  className="flex-1 rounded-full"
                  style={{
                    height: `${h}%`,
                    backgroundColor:
                      idx === 5 ? 'var(--accent)' : 'var(--primary-soft)',
                  }}
                />
              ))}
            </div>
            <p className="text-base font-extrabold" style={{ color: 'var(--primary)' }}>
              {profile.currency} {totalSpentThisMonth.toFixed(2)}
            </p>
          </button>
        </div>
      </div>

      {/* Quick Theme & Light/Dark Bottom Sheet */}
      {showThemeSheet && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end justify-center p-4"
          onClick={() => setShowThemeSheet(false)}
        >
          <div
            className="w-full max-w-md rounded-[30px] p-5 space-y-4"
            style={{
              backgroundColor: 'var(--surface)',
              border: '1px solid var(--border)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-extrabold">Theme & Appearance</h3>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  Supports White/Light, Dark & Auto (phone settings)
                </p>
              </div>
              <button
                onClick={() => setShowThemeSheet(false)}
                className="p-2 rounded-full"
                style={{ backgroundColor: 'var(--surface-soft)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Auto / Light / Dark */}
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'auto', label: 'Auto', Icon: Monitor },
                  { id: 'light', label: 'White', Icon: Sun },
                  { id: 'dark', label: 'Dark', Icon: Moon },
                ] as const
              ).map(({ id, label, Icon }) => {
                const active = data.appearance === id;
                return (
                  <button
                    key={id}
                    onClick={() => onSetAppearance(id)}
                    className="py-2 rounded-2xl text-xs font-bold flex items-center justify-center gap-1.5 transition active:scale-95"
                    style={{
                      backgroundColor: active
                        ? 'var(--primary)'
                        : 'var(--surface-soft)',
                      color: active ? 'var(--primary-text)' : 'var(--text)',
                    }}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>

            {/* 4 Theme Cards */}
            <div className="grid grid-cols-2 gap-2.5">
              {THEME_ORDER.map((tid) => {
                const t = THEMES[tid];
                const palette = resolvedDark ? t.dark : t.light;
                const selected = data.theme === tid;
                return (
                  <button
                    key={tid}
                    onClick={() => {
                      onSetTheme(tid);
                      setShowThemeSheet(false);
                    }}
                    className="p-3.5 rounded-2xl text-left transition active:scale-95 flex flex-col justify-between"
                    style={{
                      backgroundColor: palette.vars['--bg'],
                      color: palette.vars['--text'],
                      border: selected
                        ? `2px solid ${palette.vars['--primary']}`
                        : `1px solid ${palette.vars['--border']}`,
                    }}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-1">
                        <span
                          className="w-3.5 h-3.5 rounded-full"
                          style={{ backgroundColor: palette.vars['--primary'] }}
                        />
                        <span
                          className="w-3.5 h-3.5 rounded-full"
                          style={{ backgroundColor: palette.vars['--accent'] }}
                        />
                      </div>
                      {selected && (
                        <Check
                          className="w-4 h-4 stroke-[3]"
                          style={{ color: palette.vars['--primary'] }}
                        />
                      )}
                    </div>
                    <p className="text-sm font-extrabold">{t.name}</p>
                    <p className="text-[11px] opacity-75 leading-tight mt-0.5">
                      {t.tagline}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
