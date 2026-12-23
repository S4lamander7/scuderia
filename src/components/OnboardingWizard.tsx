import React, { useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Check,
  CheckSquare,
  Cloud,
  LogIn,
  Monitor,
  Moon,
  Palette,
  ShoppingCart,
  Sun,
  Users,
} from 'lucide-react';
import { THEME_ORDER, THEMES } from '../themes';
import {
  AppearanceMode,
  FamilyMember,
  HouseholdData,
  HouseholdProfile,
  PartnerRole,
  ThemeId,
} from '../types';

interface OnboardingWizardProps {
  data: HouseholdData;
  resolvedDark: boolean;
  onUpdateProfile: (patch: Partial<HouseholdProfile>) => void;
  onUpdateFirstMember: (patch: Partial<FamilyMember>) => void;
  onSetTheme: (theme: ThemeId) => void;
  onSetAppearance: (mode: AppearanceMode) => void;
  onSignInWithGoogle: () => Promise<void>;
  onFinish: () => void;
}

export const OnboardingWizard: React.FC<OnboardingWizardProps> = ({
  data,
  resolvedDark,
  onUpdateProfile,
  onUpdateFirstMember,
  onSetTheme,
  onSetAppearance,
  onSignInWithGoogle,
  onFinish,
}) => {
  const [step, setStep] = useState<0 | 1 | 2 | 3>(0);
  const [yourName, setYourName] = useState(
    data.profile.husbandName === 'Partner 2' ? '' : data.profile.husbandName
  );
  const [partnerName, setPartnerName] = useState(
    data.profile.wifeName === 'Partner 1' ? '' : data.profile.wifeName
  );
  const [myRole, setMyRole] = useState<PartnerRole>(data.profile.activeUser);
  const [togetherSince, setTogetherSince] = useState(data.profile.togetherSince);
  const [currency, setCurrency] = useState(data.profile.currency || 'RM');
  const [hasKids, setHasKids] = useState(data.profile.kidsEnabled);
  const [kidName, setKidName] = useState(
    data.members[0]?.name === 'Little One' ? '' : data.members[0]?.name || ''
  );
  const [kidDob, setKidDob] = useState(data.members[0]?.dob || '2024-06-01');

  const saveHouseholdStep = () => {
    const cleanYou = yourName.trim() || 'You';
    const cleanPartner = partnerName.trim() || 'Partner';
    onUpdateProfile({
      husbandName: myRole === 'husband' ? cleanYou : cleanPartner,
      wifeName: myRole === 'wife' ? cleanYou : cleanPartner,
      activeUser: myRole,
      togetherSince,
      currency,
      kidsEnabled: hasKids,
    });
    if (hasKids && data.members[0]) {
      onUpdateFirstMember({
        name: kidName.trim() || 'Little One',
        dob: kidDob,
      });
    }
    setStep(2);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-center overflow-y-auto no-scrollbar"
      style={{ backgroundColor: 'var(--bg)', color: 'var(--text)' }}
    >
      <div className="w-full max-w-md min-h-screen px-6 pb-10 flex flex-col justify-between safe-top-screen">
        {/* Top Progress Dots + Skip */}
        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-1.5">
            {[0, 1, 2, 3].map((idx) => (
              <span
                key={idx}
                className="h-1.5 rounded-full transition-all"
                style={{
                  width: step === idx ? '26px' : '8px',
                  backgroundColor:
                    step >= idx ? 'var(--primary)' : 'var(--border)',
                }}
              />
            ))}
          </div>
          <button
            onClick={onFinish}
            className="text-xs font-bold"
            style={{ color: 'var(--text-muted)' }}
          >
            Skip
          </button>
        </div>

        {/* Step Content */}
        <div className="my-auto py-6">
          {step === 0 && (
            <div className="space-y-6 text-center">
              <div className="flex flex-col items-center">
                <img
                  src="./icon-192.png"
                  alt="Scuderia"
                  className="w-24 h-24 rounded-[28px] shadow-lg mb-4"
                />
                <h1 className="text-3xl font-extrabold tracking-tight">
                  Welcome to Scuderia
                </h1>
                <p
                  className="text-sm mt-2 max-w-xs leading-relaxed"
                  style={{ color: 'var(--text-muted)' }}
                >
                  Your cozy shared home for chores, groceries, meals, bills, and
                  family moments.
                </p>
              </div>

              <div className="space-y-2.5 text-left">
                {[
                  {
                    Icon: CheckSquare,
                    title: 'Tasks, Bills & Expenses',
                    desc: 'Assign chores, track variable monthly bills & snap receipts straight to Google Drive.',
                  },
                  {
                    Icon: ShoppingCart,
                    title: 'Shared Restock & Meal Planner',
                    desc: 'Plan weekly meals and send all recipe ingredients straight to your shopping list in 1 tap.',
                  },
                  {
                    Icon: Calendar,
                    title: 'Live 2-Phone Sync & Per-Phone Themes',
                    desc: 'Real-time sync with your partner — each phone picks its own favorite theme!',
                  },
                ].map(({ Icon, title, desc }) => (
                  <div
                    key={title}
                    className="card-surface rounded-3xl p-4 flex items-start gap-3"
                  >
                    <div
                      className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0"
                      style={{
                        backgroundColor: 'var(--primary-soft)',
                        color: 'var(--primary)',
                      }}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm font-extrabold">{title}</p>
                      <p
                        className="text-xs mt-0.5 leading-snug"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        {desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <div
                  className="w-10 h-10 rounded-2xl flex items-center justify-center"
                  style={{
                    backgroundColor: 'var(--primary-soft)',
                    color: 'var(--primary)',
                  }}
                >
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl font-extrabold">Set Up Your Home</h2>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    You can edit all of this anytime in Settings.
                  </p>
                </div>
              </div>

              <div className="card-surface rounded-[28px] p-5 space-y-3.5">
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label
                      className="text-[11px] font-bold"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      Your Name
                    </label>
                    <input
                      value={yourName}
                      onChange={(e) => setYourName(e.target.value)}
                      placeholder="e.g. Alex"
                      className="w-full mt-1 px-3.5 py-2.5 rounded-2xl text-sm font-semibold outline-none"
                      style={{
                        backgroundColor: 'var(--surface-soft)',
                        color: 'var(--text)',
                      }}
                    />
                  </div>
                  <div>
                    <label
                      className="text-[11px] font-bold"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      Partner&apos;s Name
                    </label>
                    <input
                      value={partnerName}
                      onChange={(e) => setPartnerName(e.target.value)}
                      placeholder="e.g. Sam"
                      className="w-full mt-1 px-3.5 py-2.5 rounded-2xl text-sm font-semibold outline-none"
                      style={{
                        backgroundColor: 'var(--surface-soft)',
                        color: 'var(--text)',
                      }}
                    />
                  </div>
                </div>

                <div>
                  <label
                    className="text-[11px] font-bold"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    I am signing in as
                  </label>
                  <div className="grid grid-cols-2 gap-2 mt-1">
                    {(
                      [
                        { id: 'husband', label: 'Husband / Partner 2' },
                        { id: 'wife', label: 'Wife / Partner 1' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setMyRole(opt.id)}
                        className="py-2 px-3 rounded-2xl text-xs font-bold transition"
                        style={{
                          backgroundColor:
                            myRole === opt.id
                              ? 'var(--primary)'
                              : 'var(--surface-soft)',
                          color:
                            myRole === opt.id
                              ? 'var(--primary-text)'
                              : 'var(--text)',
                        }}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label
                      className="text-[11px] font-bold"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      Together Since
                    </label>
                    <input
                      type="date"
                      value={togetherSince}
                      onChange={(e) => setTogetherSince(e.target.value)}
                      className="w-full mt-1 px-3 py-2.5 rounded-2xl text-xs font-semibold outline-none"
                      style={{
                        backgroundColor: 'var(--surface-soft)',
                        color: 'var(--text)',
                      }}
                    />
                  </div>
                  <div>
                    <label
                      className="text-[11px] font-bold"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      Currency
                    </label>
                    <select
                      value={currency}
                      onChange={(e) => setCurrency(e.target.value)}
                      className="w-full mt-1 px-3 py-2.5 rounded-2xl text-xs font-semibold outline-none"
                      style={{
                        backgroundColor: 'var(--surface-soft)',
                        color: 'var(--text)',
                      }}
                    >
                      <option value="RM">RM (MYR)</option>
                      <option value="SGD">SGD</option>
                      <option value="$">USD ($)</option>
                      <option value="€">EUR (€)</option>
                      <option value="£">GBP (£)</option>
                    </select>
                  </div>
                </div>

                <div
                  className="pt-2 border-t space-y-2.5"
                  style={{ borderColor: 'var(--border)' }}
                >
                  <label className="flex items-center justify-between text-xs font-bold">
                    <span>Include Kids & Family section?</span>
                    <input
                      type="checkbox"
                      checked={hasKids}
                      onChange={(e) => setHasKids(e.target.checked)}
                      className="w-4 h-4"
                    />
                  </label>
                  {hasKids && (
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        value={kidName}
                        onChange={(e) => setKidName(e.target.value)}
                        placeholder="Child's name"
                        className="px-3 py-2 rounded-2xl text-xs font-semibold outline-none"
                        style={{
                          backgroundColor: 'var(--surface-soft)',
                          color: 'var(--text)',
                        }}
                      />
                      <input
                        type="date"
                        value={kidDob}
                        onChange={(e) => setKidDob(e.target.value)}
                        className="px-3 py-2 rounded-2xl text-xs font-semibold outline-none"
                        style={{
                          backgroundColor: 'var(--surface-soft)',
                          color: 'var(--text)',
                        }}
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <div
                  className="w-10 h-10 rounded-2xl flex items-center justify-center"
                  style={{
                    backgroundColor: 'var(--primary-soft)',
                    color: 'var(--primary)',
                  }}
                >
                  <Palette className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl font-extrabold">Pick Your Vibe</h2>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    Saved per phone — your partner can choose their own theme!
                  </p>
                </div>
              </div>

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
                      className="py-2.5 rounded-2xl text-xs font-bold flex items-center justify-center gap-1.5"
                      style={{
                        backgroundColor: active
                          ? 'var(--primary)'
                          : 'var(--surface)',
                        color: active ? 'var(--primary-text)' : 'var(--text)',
                        border: '1px solid var(--border)',
                      }}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 gap-3">
                {THEME_ORDER.map((tid) => {
                  const t = THEMES[tid];
                  const palette = resolvedDark ? t.dark : t.light;
                  const selected = data.theme === tid;
                  return (
                    <button
                      key={tid}
                      onClick={() => onSetTheme(tid)}
                      className="p-4 rounded-3xl text-left transition active:scale-95"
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
                      <p className="text-[11px] opacity-75 mt-0.5">
                        {t.tagline}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5 text-center">
              <div
                className="w-16 h-16 rounded-3xl mx-auto flex items-center justify-center"
                style={{
                  backgroundColor: 'var(--primary-soft)',
                  color: 'var(--primary)',
                }}
              >
                <Cloud className="w-8 h-8" />
              </div>
              <div>
                <h2 className="text-2xl font-extrabold">Sync With Your Partner</h2>
                <p
                  className="text-sm mt-1.5 max-w-xs mx-auto"
                  style={{ color: 'var(--text-muted)' }}
                >
                  Sign in with Google to sync live across both phones, connect
                  Google Calendar, and back up receipts to Google Drive.
                </p>
              </div>

              <div className="space-y-2.5 pt-2">
                <button
                  onClick={async () => {
                    onFinish();
                    await onSignInWithGoogle();
                  }}
                  className="w-full py-3.5 rounded-full text-sm font-extrabold inline-flex items-center justify-center gap-2 transition active:scale-95"
                  style={{
                    backgroundColor: 'var(--primary)',
                    color: 'var(--primary-text)',
                    boxShadow: 'var(--shadow)',
                  }}
                >
                  <LogIn className="w-4 h-4" />
                  Sign in with Google
                </button>
                <button
                  onClick={onFinish}
                  className="w-full py-3 rounded-full text-xs font-bold"
                  style={{
                    backgroundColor: 'var(--surface)',
                    color: 'var(--text-muted)',
                    border: '1px solid var(--border)',
                  }}
                >
                  Start locally first (sign in later in Settings)
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Next Button */}
        {step < 3 && (
          <button
            onClick={() => {
              if (step === 0) setStep(1);
              else if (step === 1) saveHouseholdStep();
              else if (step === 2) setStep(3);
            }}
            className="w-full py-3.5 rounded-full text-sm font-extrabold inline-flex items-center justify-center gap-2 transition active:scale-98"
            style={{
              backgroundColor: 'var(--primary)',
              color: 'var(--primary-text)',
              boxShadow: 'var(--shadow)',
            }}
          >
            <span>{step === 0 ? 'Get Started' : 'Continue'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};
