import React, { useEffect, useRef, useState } from 'react';
import {
  Baby,
  Camera,
  Check,
  Cloud,
  Copy,
  History,
  Image as ImageIcon,
  LogIn,
  LogOut,
  Monitor,
  Moon,
  Palette,
  Pill,
  Plus,
  RefreshCw,
  RotateCcw,
  Send,
  Share2,
  Sun,
  Thermometer,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import { APP_VERSION, CHANGELOG } from '../changelog';
import { CloudSyncState } from '../hooks/useCloudSync';
import { HeroCustomization } from '../hooks/useHeroCustom';
import { compressImageFile } from '../lib/imageUtils';
import { DatePickerField } from './DatePickerField';
import { calcAgeLabel } from '../store/useHouseholdStore';
import { THEME_ORDER, THEMES } from '../themes';
import {
  AppearanceMode,
  FamilyMember,
  HouseholdData,
  HouseholdProfile,
  MedLogEntry,
  PartnerRole,
  ThemeId,
} from '../types';

/* ---------------- FAMILY MEMBERS & KIDS FEVER/MED LOG DRAWER ---------------- */
export const KidsDrawer: React.FC<{
  data: HouseholdData;
  onClose: () => void;
  onAddMember: (m: Omit<FamilyMember, 'id' | 'medLogs'>) => void;
  onUpdateMember: (id: string, patch: Partial<FamilyMember>) => void;
  onDeleteMember: (id: string) => void;
  onAddMedLog: (memberId: string, entry: Omit<MedLogEntry, 'id'>) => void;
}> = ({
  data,
  onClose,
  onAddMember,
  onUpdateMember,
  onDeleteMember,
  onAddMedLog,
}) => {
  const [selectedId, setSelectedId] = useState(data.members[0]?.id || '');
  const [showAddMember, setShowAddMember] = useState(false);
  const [newName, setNewName] = useState('');
  const [newRelation, setNewRelation] = useState<FamilyMember['relation']>('Daughter');
  const [newDob, setNewDob] = useState('2024-12-10');

  const [showMedForm, setShowMedForm] = useState(false);
  const [tempC, setTempC] = useState('37.8°C');
  const [medicine, setMedicine] = useState('Paracetamol syrup');
  const [dosage, setDosage] = useState('5 ml');
  const [notes, setNotes] = useState('');

  const activeMember =
    data.members.find((m) => m.id === selectedId) || data.members[0];

  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onAddMember({
      name: newName.trim(),
      relation: newRelation,
      dob: newDob,
      allergies: 'None known',
      clinicName: 'Family Clinic',
      nextCheckup: 'Routine checkup',
    });
    setNewName('');
    setShowAddMember(false);
  };

  const handleAddMed = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeMember || !medicine.trim()) return;
    const nowLabel = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
    onAddMedLog(activeMember.id, {
      dateTime: `Today · ${nowLabel}`,
      tempC: tempC.trim() || undefined,
      medicine: medicine.trim(),
      dosage: dosage.trim() || '1 dose',
      notes: notes.trim() || undefined,
    });
    setNotes('');
    setShowMedForm(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md max-h-[86vh] overflow-y-auto no-scrollbar rounded-[30px] p-5 space-y-4"
        style={{
          backgroundColor: 'var(--surface)',
          border: '1px solid var(--border)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div
              className="w-10 h-10 rounded-2xl flex items-center justify-center"
              style={{
                backgroundColor: 'var(--primary-soft)',
                color: 'var(--primary)',
              }}
            >
              <Baby className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold">Family & Kids</h3>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                {data.members.length} member{data.members.length === 1 ? '' : 's'} tracked
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setShowAddMember((s) => !s)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold"
              style={{
                backgroundColor: 'var(--primary-soft)',
                color: 'var(--primary)',
              }}
            >
              <UserPlus className="w-3.5 h-3.5" />
              Add
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-full"
              style={{ backgroundColor: 'var(--surface-soft)' }}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Member Selector Pills */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          {data.members.map((m) => {
            const active = activeMember?.id === m.id;
            return (
              <button
                key={m.id}
                onClick={() => setSelectedId(m.id)}
                className="px-3.5 py-2 rounded-full text-xs font-bold shrink-0 transition"
                style={{
                  backgroundColor: active ? 'var(--primary)' : 'var(--surface-soft)',
                  color: active ? 'var(--primary-text)' : 'var(--text)',
                }}
              >
                {m.name} · {calcAgeLabel(m.dob)}
              </button>
            );
          })}
        </div>

        {/* Add Family Member Form */}
        {showAddMember && (
          <form
            onSubmit={handleAddMember}
            className="p-3.5 rounded-2xl space-y-2.5"
            style={{ backgroundColor: 'var(--surface-soft)' }}
          >
            <p className="text-xs font-extrabold" style={{ color: 'var(--primary)' }}>
              Add Family Member
            </p>
            <input
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Name (e.g. Aisyah / Baby #2 / Bibik)"
              className="w-full px-3 py-2 rounded-xl text-xs font-semibold outline-none"
              style={{ backgroundColor: 'var(--surface)', color: 'var(--text)' }}
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={newRelation}
                onChange={(e) =>
                  setNewRelation(e.target.value as FamilyMember['relation'])
                }
                className="px-3 py-2 rounded-xl text-xs font-semibold outline-none"
                style={{ backgroundColor: 'var(--surface)', color: 'var(--text)' }}
              >
                <option value="Daughter">Daughter</option>
                <option value="Son">Son</option>
                <option value="Parent">Parent</option>
                <option value="Helper">Helper</option>
                <option value="Pet">Pet</option>
                <option value="Other">Other</option>
              </select>
              <DatePickerField
                value={newDob}
                onChange={setNewDob}
                className="px-3 py-2 rounded-xl text-xs"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2 rounded-full text-xs font-extrabold"
              style={{
                backgroundColor: 'var(--primary)',
                color: 'var(--primary-text)',
              }}
            >
              Add Member
            </button>
          </form>
        )}

        {/* Active Member Profile */}
        {activeMember && (
          <>
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="p-3 rounded-2xl" style={{ backgroundColor: 'var(--surface-soft)' }}>
                <p className="font-bold opacity-70">Name ({activeMember.relation})</p>
                <input
                  value={activeMember.name}
                  onChange={(e) =>
                    onUpdateMember(activeMember.id, { name: e.target.value })
                  }
                  className="w-full mt-1 font-extrabold bg-transparent outline-none"
                />
              </div>
              <div className="p-3 rounded-2xl" style={{ backgroundColor: 'var(--surface-soft)' }}>
                <p className="font-bold opacity-70">Date of Birth</p>
                <DatePickerField
                  value={activeMember.dob}
                  onChange={(val) => onUpdateMember(activeMember.id, { dob: val })}
                  className="w-full mt-1 py-0.5 text-xs"
                />
              </div>
              <div className="p-3 rounded-2xl" style={{ backgroundColor: 'var(--surface-soft)' }}>
                <p className="font-bold opacity-70">Allergies</p>
                <input
                  value={activeMember.allergies}
                  onChange={(e) =>
                    onUpdateMember(activeMember.id, { allergies: e.target.value })
                  }
                  className="w-full mt-1 font-extrabold bg-transparent outline-none"
                />
              </div>
              <div className="p-3 rounded-2xl" style={{ backgroundColor: 'var(--surface-soft)' }}>
                <p className="font-bold opacity-70">Clinic</p>
                <input
                  value={activeMember.clinicName}
                  onChange={(e) =>
                    onUpdateMember(activeMember.id, { clinicName: e.target.value })
                  }
                  className="w-full mt-1 font-extrabold bg-transparent outline-none"
                />
              </div>
            </div>

            {data.members.length > 1 && (
              <button
                onClick={() => {
                  onDeleteMember(activeMember.id);
                  setSelectedId(data.members[0]?.id || '');
                }}
                className="inline-flex items-center gap-1 text-[11px] font-bold opacity-70 hover:opacity-100"
                style={{ color: 'var(--text-muted)' }}
              >
                <Trash2 className="w-3 h-3" />
                Remove {activeMember.name}
              </button>
            )}

            {/* Fever & Medicine Log */}
            <div className="space-y-2.5 pt-1">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <Thermometer className="w-4 h-4" style={{ color: 'var(--primary)' }} />
                  <h4 className="text-sm font-extrabold">Fever & Medicine Log</h4>
                </div>
                <button
                  onClick={() => setShowMedForm((s) => !s)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold"
                  style={{
                    backgroundColor: 'var(--primary)',
                    color: 'var(--primary-text)',
                  }}
                >
                  <Plus className="w-3.5 h-3.5" />
                  Log dose
                </button>
              </div>

              {showMedForm && (
                <form
                  onSubmit={handleAddMed}
                  className="p-3.5 rounded-2xl space-y-2.5"
                  style={{ backgroundColor: 'var(--surface-soft)' }}
                >
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      value={tempC}
                      onChange={(e) => setTempC(e.target.value)}
                      placeholder="Temp (e.g. 38.2°C)"
                      className="px-3 py-2 rounded-xl text-xs font-semibold outline-none"
                      style={{ backgroundColor: 'var(--surface)', color: 'var(--text)' }}
                    />
                    <input
                      value={dosage}
                      onChange={(e) => setDosage(e.target.value)}
                      placeholder="Dosage (e.g. 5 ml)"
                      className="px-3 py-2 rounded-xl text-xs font-semibold outline-none"
                      style={{ backgroundColor: 'var(--surface)', color: 'var(--text)' }}
                    />
                  </div>
                  <input
                    required
                    value={medicine}
                    onChange={(e) => setMedicine(e.target.value)}
                    placeholder="Medicine name"
                    className="w-full px-3 py-2 rounded-xl text-xs font-semibold outline-none"
                    style={{ backgroundColor: 'var(--surface)', color: 'var(--text)' }}
                  />
                  <input
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Notes (optional)"
                    className="w-full px-3 py-2 rounded-xl text-xs outline-none"
                    style={{ backgroundColor: 'var(--surface)', color: 'var(--text)' }}
                  />
                  <button
                    type="submit"
                    className="w-full py-2 rounded-full text-xs font-extrabold"
                    style={{
                      backgroundColor: 'var(--primary)',
                      color: 'var(--primary-text)',
                    }}
                  >
                    Save Entry
                  </button>
                </form>
              )}

              <div className="space-y-2">
                {activeMember.medLogs.length === 0 ? (
                  <p className="text-xs py-2" style={{ color: 'var(--text-muted)' }}>
                    No medicine logs recorded yet.
                  </p>
                ) : (
                  activeMember.medLogs.map((entry) => (
                    <div
                      key={entry.id}
                      className="p-3.5 rounded-2xl flex items-start gap-3"
                      style={{ backgroundColor: 'var(--surface-soft)' }}
                    >
                      <div
                        className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: 'var(--primary-soft)',
                          color: 'var(--primary)',
                        }}
                      >
                        <Pill className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs font-extrabold">{entry.medicine}</p>
                          {entry.tempC && (
                            <span
                              className="text-[11px] font-bold px-2 py-0.5 rounded-full"
                              style={{
                                backgroundColor: 'var(--primary-soft)',
                                color: 'var(--primary)',
                              }}
                            >
                              {entry.tempC}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
                          {entry.dateTime} · {entry.dosage}
                        </p>
                        {entry.notes && (
                          <p className="text-[11px] mt-1">{entry.notes}</p>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

/* ---------------- PARTNER CHAT DRAWER ---------------- */
export const ChatDrawer: React.FC<{
  data: HouseholdData;
  onClose: () => void;
  onSend: (from: PartnerRole, text: string) => void;
}> = ({ data, onClose, onSend }) => {
  const [text, setText] = useState('');
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const { profile } = data;

  // Sort strictly oldest -> newest so the latest message is ALWAYS at the bottom (like WhatsApp!)
  const orderedMessages = [...data.messages].sort((a, b) => {
    const getTs = (m: typeof a) => {
      if (typeof m.createdAt === 'number') return m.createdAt;
      const match = String(m.id).match(/_(\d{10,})/);
      return match ? Number(match[1]) : 0;
    };
    return getTs(a) - getTs(b);
  });

  const scrollToBottom = (smooth = true) => {
    bottomRef.current?.scrollIntoView({
      behavior: smooth ? 'smooth' : 'auto',
      block: 'end',
    });
  };

  useEffect(() => {
    scrollToBottom(true);
  }, [orderedMessages.length]);

  // Keep latest message visible right above keyboard (WhatsApp-style!)
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const onResize = () => {
      setTimeout(() => scrollToBottom(false), 60);
    };
    vv.addEventListener('resize', onResize);
    return () => vv.removeEventListener('resize', onResize);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    onSend(profile.activeUser, text.trim());
    setText('');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end justify-center p-3"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md h-[min(78dvh,calc(100dvh-2rem))] flex flex-col rounded-[30px] p-5"
        style={{
          backgroundColor: 'var(--surface)',
          border: '1px solid var(--border)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex items-center justify-between pb-3 border-b"
          style={{ borderColor: 'var(--border)' }}
        >
          <div>
            <h3 className="text-lg font-extrabold">Couple Chat</h3>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Sending as{' '}
              {profile.activeUser === 'wife'
                ? profile.wifeName
                : profile.husbandName}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full"
            style={{ backgroundColor: 'var(--surface-soft)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto no-scrollbar py-4 space-y-2.5 flex flex-col">
          {orderedMessages.map((m) => {
            const mine = m.from === profile.activeUser;
            return (
              <div
                key={m.id}
                className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}
              >
                <div
                  className="max-w-[82%] px-4 py-2.5 rounded-2xl text-sm font-medium"
                  style={{
                    backgroundColor: mine
                      ? 'var(--primary)'
                      : 'var(--surface-soft)',
                    color: mine ? 'var(--primary-text)' : 'var(--text)',
                  }}
                >
                  {m.text}
                </div>
                <span
                  className="text-[10px] mt-1 px-1"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {m.from === 'wife' ? profile.wifeName : profile.husbandName} ·{' '}
                  {m.timestamp}
                </span>
              </div>
            );
          })}
          <div ref={bottomRef} />
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-2 pt-3 border-t"
          style={{ borderColor: 'var(--border)' }}
        >
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            onFocus={() => setTimeout(() => scrollToBottom(true), 180)}
            placeholder="Write a message..."
            className="flex-1 px-4 py-2.5 rounded-full text-sm outline-none"
            style={{
              backgroundColor: 'var(--surface-soft)',
              color: 'var(--text)',
            }}
          />
          <button
            type="submit"
            className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition active:scale-95"
            style={{
              backgroundColor: 'var(--primary)',
              color: 'var(--primary-text)',
            }}
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};

/* ---------------- SETTINGS, THEMES, APPEARANCE & OTA DRAWER ---------------- */
export const SettingsDrawer: React.FC<{
  data: HouseholdData;
  resolvedDark: boolean;
  cloud: CloudSyncState;
  heroCustom: HeroCustomization;
  onUpdateHeroCustom: (patch: Partial<HeroCustomization>) => void;
  onClose: () => void;
  onSetTheme: (theme: ThemeId) => void;
  onSetAppearance: (mode: AppearanceMode) => void;
  onUpdateProfile: (patch: Partial<HouseholdProfile>) => void;
  onReplayTutorial: () => void;
  onReset: () => void;
}> = ({
  data,
  resolvedDark,
  cloud,
  heroCustom,
  onUpdateHeroCustom,
  onClose,
  onSetTheme,
  onSetAppearance,
  onUpdateProfile,
  onReplayTutorial,
  onReset,
}) => {
  const { profile } = data;
  const [updateStatus, setUpdateStatus] = useState<string | null>(null);
  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const [showChangelog, setShowChangelog] = useState(false);
  const [joinInput, setJoinInput] = useState('');
  const [joinMsg, setJoinMsg] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [showSwitchHousehold, setShowSwitchHousehold] = useState(false);
  const [wifeNameDraft, setWifeNameDraft] = useState(profile.wifeName);
  const [husbandNameDraft, setHusbandNameDraft] = useState(profile.husbandName);

  const handleCopyCode = () => {
    if (!cloud.inviteCode) return;
    navigator.clipboard?.writeText(cloud.inviteCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleShareInviteLink = async () => {
    if (!cloud.inviteCode) return;
    const inviteUrl = `https://s4lamander7.github.io/scuderia/?join=${cloud.inviteCode}`;
    const shareText = `Join our Scuderia home app! Tap the link and sign in with Google to sync our household (Code: ${cloud.inviteCode}):`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'Join Scuderia',
          text: shareText,
          url: inviteUrl,
        });
        return;
      }
    } catch {
      // user cancelled or share unsupported, fall through to clipboard
    }
    navigator.clipboard?.writeText(`${shareText} ${inviteUrl}`);
    setJoinMsg('Invite link copied! Paste it in WhatsApp ✓');
    setTimeout(() => setJoinMsg(null), 3000);
  };

  const handleJoinCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinInput.trim()) return;
    setJoinMsg('Joining...');
    const res = await cloud.joinByCode(joinInput);
    if (res.ok) {
      setJoinMsg('Connected to partner household! ✓');
      setJoinInput('');
    } else {
      setJoinMsg(res.error || 'Invalid code');
    }
  };

  const handleCheckUpdate = async () => {
    setCheckingUpdate(true);
    setUpdateStatus(null);
    try {
      // 1. Check live version.json directly (bypasses browser/SW cache)
      const res = await fetch(`./version.json?t=${Date.now()}`, {
        cache: 'no-store',
      });
      let remoteVersion: string | null = null;
      if (res.ok) {
        const meta = await res.json();
        remoteVersion = meta?.version || null;
      }

      // 2. Ask service worker to fetch latest bundle
      if ('serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.getRegistration();
        if (reg) {
          await reg.update();
          if (reg.waiting) {
            reg.waiting.postMessage({ type: 'SKIP_WAITING' });
          }
        }
      }

      if (remoteVersion && remoteVersion !== APP_VERSION) {
        setUpdateStatus(`Update v${remoteVersion} found! Installing OTA...`);
        if ('caches' in window) {
          const keys = await caches.keys();
          await Promise.all(keys.map((k) => caches.delete(k)));
        }
        setTimeout(() => window.location.reload(), 900);
        return;
      }

      setCheckingUpdate(false);
      setUpdateStatus(`You're on the latest version (v${APP_VERSION}) ✓`);
    } catch {
      setCheckingUpdate(false);
      setUpdateStatus(`Running v${APP_VERSION} (Offline / Local preview)`);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md max-h-[88vh] overflow-y-auto no-scrollbar rounded-[30px] p-5 space-y-5"
        style={{
          backgroundColor: 'var(--surface)',
          border: '1px solid var(--border)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Palette className="w-5 h-5" style={{ color: 'var(--primary)' }} />
            <h3 className="text-lg font-extrabold">Settings & Themes</h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full"
            style={{ backgroundColor: 'var(--surface-soft)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Cloud Sync & Google Account */}
        <div
          className="p-4 rounded-3xl space-y-3"
          style={{ backgroundColor: 'var(--surface-soft)' }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Cloud className="w-4 h-4" style={{ color: 'var(--primary)' }} />
              <p className="text-xs font-extrabold uppercase tracking-wider">
                Cloud Sync & Google
              </p>
            </div>
            <span
              className="text-[10px] font-bold px-2.5 py-0.5 rounded-full capitalize"
              style={{
                backgroundColor:
                  cloud.syncStatus === 'synced'
                    ? 'rgba(16, 185, 129, 0.16)'
                    : 'var(--primary-soft)',
                color:
                  cloud.syncStatus === 'synced' ? '#10b981' : 'var(--primary)',
              }}
            >
              {cloud.syncStatus === 'synced' ? 'Synced ✓' : cloud.syncStatus}
            </span>
          </div>

          {!cloud.user ? (
            <div className="space-y-2.5">
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Sign in with Google for live 2-phone sync, automatic Google Calendar sync, and Google Drive receipt folders.
              </p>
              <button
                onClick={cloud.signInWithGoogle}
                className="w-full py-2.5 rounded-full text-xs font-extrabold inline-flex items-center justify-center gap-2 transition active:scale-95"
                style={{
                  backgroundColor: 'var(--primary)',
                  color: 'var(--primary-text)',
                }}
              >
                <LogIn className="w-4 h-4" />
                Sign in with Google
              </button>
              {cloud.syncError && (
                <p className="text-[11px] font-semibold text-red-500 break-words">
                  {cloud.syncError}
                </p>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 text-xs">
                <div className="min-w-0">
                  <p className="font-extrabold truncate">{cloud.user.email}</p>
                  <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    {cloud.hasGoogleToken
                      ? 'Calendar & Drive connected ✓'
                      : 'Re-sign in to refresh Calendar/Drive token'}
                  </p>
                </div>
                <button
                  onClick={cloud.signOut}
                  className="p-2 rounded-full shrink-0"
                  style={{ backgroundColor: 'var(--surface)', color: 'var(--text-muted)' }}
                  title="Sign out"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>

              {cloud.inviteCode ? (
                <>
                  <div
                    className="p-3 rounded-2xl flex items-center justify-between gap-2"
                    style={{ backgroundColor: 'var(--surface)' }}
                  >
                    <div>
                      <p className="text-[10px] font-bold uppercase" style={{ color: 'var(--text-muted)' }}>
                        Shared Household Code
                      </p>
                      <p className="text-base font-extrabold tracking-widest" style={{ color: 'var(--primary)' }}>
                        {cloud.inviteCode}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={handleCopyCode}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-bold"
                        style={{
                          backgroundColor: 'var(--surface-soft)',
                          color: 'var(--text)',
                        }}
                      >
                        <Copy className="w-3.5 h-3.5" />
                        {copiedCode ? 'Copied' : 'Code'}
                      </button>
                      <button
                        onClick={handleShareInviteLink}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold"
                        style={{
                          backgroundColor: 'var(--primary-soft)',
                          color: 'var(--primary)',
                        }}
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        Share link
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowSwitchHousehold((s) => !s)}
                    className="text-[11px] font-bold"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {showSwitchHousehold
                      ? 'Hide switch household'
                      : 'Need to join a different household code?'}
                  </button>

                  {showSwitchHousehold && (
                    <form onSubmit={handleJoinCode} className="flex items-center gap-1.5">
                      <input
                        value={joinInput}
                        onChange={(e) => setJoinInput(e.target.value)}
                        placeholder="Enter partner's code (e.g. SCU347)"
                        className="flex-1 px-3 py-2 rounded-xl text-xs font-semibold outline-none uppercase"
                        style={{ backgroundColor: 'var(--surface)', color: 'var(--text)' }}
                      />
                      <button
                        type="submit"
                        className="px-3.5 py-2 rounded-xl text-xs font-extrabold"
                        style={{
                          backgroundColor: 'var(--primary)',
                          color: 'var(--primary-text)',
                        }}
                      >
                        Join
                      </button>
                    </form>
                  )}
                </>
              ) : (
                <div className="space-y-2.5">
                  <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                    Choose one option so only <strong>one partner</strong> creates the code:
                  </p>
                  <button
                    type="button"
                    onClick={async () => {
                      setJoinMsg('Creating household...');
                      const res = await cloud.createNewHousehold();
                      setJoinMsg(
                        res.ok
                          ? 'Household created! Share your code with your partner ✓'
                          : res.error || 'Failed to create'
                      );
                    }}
                    className="w-full py-2.5 rounded-full text-xs font-extrabold transition active:scale-95"
                    style={{
                      backgroundColor: 'var(--primary)',
                      color: 'var(--primary-text)',
                    }}
                  >
                    Create New Household (Get Invite Code)
                  </button>
                  <div className="flex items-center gap-2 text-[10px] font-bold uppercase opacity-60">
                    <span className="flex-1 h-px" style={{ backgroundColor: 'var(--border)' }} />
                    <span>or join partner</span>
                    <span className="flex-1 h-px" style={{ backgroundColor: 'var(--border)' }} />
                  </div>
                  <form onSubmit={handleJoinCode} className="flex items-center gap-1.5">
                    <input
                      value={joinInput}
                      onChange={(e) => setJoinInput(e.target.value)}
                      placeholder="Enter partner's code (e.g. SCU347)"
                      className="flex-1 px-3 py-2 rounded-xl text-xs font-semibold outline-none uppercase"
                      style={{ backgroundColor: 'var(--surface)', color: 'var(--text)' }}
                    />
                    <button
                      type="submit"
                      className="px-3.5 py-2 rounded-xl text-xs font-extrabold"
                      style={{
                        backgroundColor: 'var(--primary)',
                        color: 'var(--primary-text)',
                      }}
                    >
                      Join
                    </button>
                  </form>
                </div>
              )}
              {joinMsg && (
                <p className="text-xs font-semibold" style={{ color: 'var(--primary)' }}>
                  {joinMsg}
                </p>
              )}
              {cloud.syncError && (
                <p className="text-xs font-semibold text-red-500">
                  {cloud.syncError}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Light / Dark / Auto Mode */}
        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            Appearance Mode
          </p>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: 'auto', label: 'Auto', Icon: Monitor },
                { id: 'light', label: 'White / Light', Icon: Sun },
                { id: 'dark', label: 'Dark', Icon: Moon },
              ] as const
            ).map(({ id, label, Icon }) => {
              const active = data.appearance === id;
              return (
                <button
                  key={id}
                  onClick={() => onSetAppearance(id)}
                  className="py-2.5 px-2 rounded-2xl text-xs font-bold flex items-center justify-center gap-1.5 transition active:scale-95"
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
        </div>

        {/* Theme Grid */}
        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            Theme Style (Per Phone)
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            {THEME_ORDER.map((tid) => {
              const t = THEMES[tid];
              const palette = resolvedDark ? t.dark : t.light;
              const selected = data.theme === tid;
              return (
                <button
                  key={tid}
                  onClick={() => onSetTheme(tid)}
                  className="p-3 rounded-2xl text-left transition active:scale-95"
                  style={{
                    backgroundColor: palette.vars['--bg'],
                    color: palette.vars['--text'],
                    border: selected
                      ? `2px solid ${palette.vars['--primary']}`
                      : `1px solid ${palette.vars['--border']}`,
                  }}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-1">
                      <span
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: palette.vars['--primary'] }}
                      />
                      <span
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: palette.vars['--accent'] }}
                      />
                    </div>
                    {selected && (
                      <Check
                        className="w-3.5 h-3.5 stroke-[3]"
                        style={{ color: palette.vars['--primary'] }}
                      />
                    )}
                  </div>
                  <p className="text-xs font-extrabold">{t.name}</p>
                  <p className="text-[10px] opacity-75">{t.tagline}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Home Banner & Hero Icon (Per Phone — Supports Solid, Photo, GIF & Video Live Wallpaper!) */}
        <div
          className="p-4 rounded-3xl space-y-3"
          style={{ backgroundColor: 'var(--surface-soft)' }}
        >
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider">
              Home Banner & Hero Icon (Per Phone)
            </p>
            <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
              Customize your top banner (theme, solid color, photo/GIF/live video) & right-side icon!
            </p>
          </div>

          {/* Banner Mode */}
          <div className="space-y-2">
            <p className="text-[11px] font-bold" style={{ color: 'var(--text-muted)' }}>
              Top Banner Background
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: 'theme', label: 'Theme' },
                  { id: 'solid', label: 'Solid Color' },
                  { id: 'media', label: 'Photo / Live' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  onClick={() => onUpdateHeroCustom({ bannerMode: m.id })}
                  className="py-2 rounded-xl text-xs font-bold transition"
                  style={{
                    backgroundColor:
                      heroCustom.bannerMode === m.id
                        ? 'var(--primary)'
                        : 'var(--surface)',
                    color:
                      heroCustom.bannerMode === m.id
                        ? 'var(--primary-text)'
                        : 'var(--text)',
                  }}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {heroCustom.bannerMode === 'solid' && (
              <div className="flex items-center gap-2 flex-wrap pt-1">
                {[
                  '#5b3ce6',
                  '#cf2323',
                  '#e86a92',
                  '#0f172a',
                  '#0ea5e9',
                  '#10b981',
                  '#f59e0b',
                  '#18181b',
                ].map((hex) => (
                  <button
                    key={hex}
                    onClick={() => onUpdateHeroCustom({ solidColor: hex })}
                    className="w-7 h-7 rounded-full border-2 transition active:scale-90"
                    style={{
                      backgroundColor: hex,
                      borderColor:
                        heroCustom.solidColor === hex ? 'var(--text)' : 'transparent',
                    }}
                  />
                ))}
                <label className="text-[11px] font-bold px-2.5 py-1 rounded-full cursor-pointer"
                  style={{ backgroundColor: 'var(--surface)', color: 'var(--text)' }}
                >
                  Custom
                  <input
                    type="color"
                    value={heroCustom.solidColor}
                    onChange={(e) =>
                      onUpdateHeroCustom({ solidColor: e.target.value })
                    }
                    className="sr-only"
                  />
                </label>
              </div>
            )}

            {heroCustom.bannerMode === 'media' && (
              <div className="flex items-center justify-between gap-2 pt-1">
                <span className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
                  {heroCustom.bannerMediaUrl
                    ? heroCustom.bannerMediaKind === 'video'
                      ? 'Live video wallpaper active ✓'
                      : 'Custom photo / GIF active ✓'
                    : 'Pick a photo, GIF, or short MP4 (<4MB)'}
                </span>
                <label
                  className="px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer shrink-0"
                  style={{
                    backgroundColor: 'var(--primary-soft)',
                    color: 'var(--primary)',
                  }}
                >
                  {heroCustom.bannerMediaUrl ? 'Change' : 'Upload'}
                  <input
                    type="file"
                    accept="image/*,video/mp4,video/webm"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      if (f.type.startsWith('video/')) {
                        const reader = new FileReader();
                        reader.onload = () => {
                          if (typeof reader.result === 'string') {
                            onUpdateHeroCustom({
                              bannerMode: 'media',
                              bannerMediaKind: 'video',
                              bannerMediaUrl: reader.result,
                            });
                          }
                        };
                        reader.readAsDataURL(f);
                      } else if (f.type === 'image/gif') {
                        const reader = new FileReader();
                        reader.onload = () => {
                          if (typeof reader.result === 'string') {
                            onUpdateHeroCustom({
                              bannerMode: 'media',
                              bannerMediaKind: 'image',
                              bannerMediaUrl: reader.result,
                            });
                          }
                        };
                        reader.readAsDataURL(f);
                      } else {
                        const url = await compressImageFile(f, 1080, 0.8);
                        onUpdateHeroCustom({
                          bannerMode: 'media',
                          bannerMediaKind: 'image',
                          bannerMediaUrl: url,
                        });
                      }
                    }}
                    className="hidden"
                  />
                </label>
              </div>
            )}
          </div>

          {/* Right-Side Hero Icon */}
          <div className="space-y-2 pt-2 border-t" style={{ borderColor: 'var(--border)' }}>
            <p className="text-[11px] font-bold" style={{ color: 'var(--text-muted)' }}>
              Hero Icon (Right Side of Greeting)
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: 'theme', label: 'Theme Icon' },
                  { id: 'profile', label: 'My Photo' },
                  { id: 'custom', label: 'Custom Pic' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  onClick={() => onUpdateHeroCustom({ heroIconMode: m.id })}
                  className="py-2 rounded-xl text-xs font-bold transition"
                  style={{
                    backgroundColor:
                      heroCustom.heroIconMode === m.id
                        ? 'var(--primary)'
                        : 'var(--surface)',
                    color:
                      heroCustom.heroIconMode === m.id
                        ? 'var(--primary-text)'
                        : 'var(--text)',
                  }}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {heroCustom.heroIconMode === 'custom' && (
              <div className="flex items-center justify-between gap-2 pt-1">
                <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  {heroCustom.customHeroImage
                    ? 'Custom hero pic active ✓'
                    : 'Upload Gojo, Ferrari, cat, or couple pic'}
                </span>
                <label
                  className="px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer shrink-0"
                  style={{
                    backgroundColor: 'var(--primary-soft)',
                    color: 'var(--primary)',
                  }}
                >
                  {heroCustom.customHeroImage ? 'Change' : 'Upload'}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      if (f.type === 'image/gif') {
                        const reader = new FileReader();
                        reader.onload = () => {
                          if (typeof reader.result === 'string') {
                            onUpdateHeroCustom({
                              heroIconMode: 'custom',
                              customHeroImage: reader.result,
                            });
                          }
                        };
                        reader.readAsDataURL(f);
                      } else {
                        const url = await compressImageFile(f, 400, 0.85);
                        onUpdateHeroCustom({
                          heroIconMode: 'custom',
                          customHeroImage: url,
                        });
                      }
                    }}
                    className="hidden"
                  />
                </label>
              </div>
            )}
          </div>
        </div>

        {/* Couple Profile Photos (Shared across both phones) */}
        <div className="space-y-2.5">
          <p className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            Couple Profile Photos (Shared)
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            {(
              [
                { key: 'wifeAvatar', label: profile.wifeName, current: profile.wifeAvatar },
                { key: 'husbandAvatar', label: profile.husbandName, current: profile.husbandAvatar },
              ] as const
            ).map((item) => (
              <div
                key={item.key}
                className="p-3 rounded-2xl flex items-center gap-2.5"
                style={{ backgroundColor: 'var(--surface-soft)' }}
              >
                <label className="relative w-11 h-11 rounded-full overflow-hidden shrink-0 cursor-pointer flex items-center justify-center border"
                  style={{ borderColor: 'var(--primary)', backgroundColor: 'var(--surface)' }}
                >
                  {item.current ? (
                    <img src={item.current} alt={item.label} className="w-full h-full object-cover" />
                  ) : (
                    <Camera className="w-4 h-4" style={{ color: 'var(--primary)' }} />
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const url = await compressImageFile(f, 320, 0.8);
                      onUpdateProfile({ [item.key]: url });
                    }}
                    className="hidden"
                  />
                </label>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-extrabold truncate">{item.label}</p>
                  {item.current ? (
                    <button
                      onClick={() => onUpdateProfile({ [item.key]: undefined })}
                      className="text-[10px] font-bold"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      Remove photo
                    </button>
                  ) : (
                    <p className="text-[10px]" style={{ color: 'var(--primary)' }}>
                      Tap icon to add
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Household Names */}
        <div className="space-y-2.5">
          <p className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            Household Profile
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-[11px] font-bold" style={{ color: 'var(--text-muted)' }}>
                Wife&apos;s Name
              </label>
              <input
                value={wifeNameDraft}
                onChange={(e) => setWifeNameDraft(e.target.value)}
                onBlur={() => {
                  const clean = wifeNameDraft.trim();
                  if (clean && clean !== profile.wifeName) {
                    onUpdateProfile({ wifeName: clean });
                  }
                }}
                className="w-full mt-1 px-3 py-2 rounded-xl text-xs font-bold outline-none"
                style={{ backgroundColor: 'var(--surface-soft)', color: 'var(--text)' }}
              />
            </div>
            <div>
              <label className="text-[11px] font-bold" style={{ color: 'var(--text-muted)' }}>
                Husband&apos;s Name
              </label>
              <input
                value={husbandNameDraft}
                onChange={(e) => setHusbandNameDraft(e.target.value)}
                onBlur={() => {
                  const clean = husbandNameDraft.trim();
                  if (clean && clean !== profile.husbandName) {
                    onUpdateProfile({ husbandName: clean });
                  }
                }}
                className="w-full mt-1 px-3 py-2 rounded-xl text-xs font-bold outline-none"
                style={{ backgroundColor: 'var(--surface-soft)', color: 'var(--text)' }}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-[11px] font-bold" style={{ color: 'var(--text-muted)' }}>
                Together Since
              </label>
              <DatePickerField
                value={profile.togetherSince}
                onChange={(val) => onUpdateProfile({ togetherSince: val })}
                className="w-full mt-1 px-3 py-2 rounded-xl text-xs"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold" style={{ color: 'var(--text-muted)' }}>
                This Phone&apos;s Profile
              </label>
              <div className="grid grid-cols-2 gap-1 mt-1">
                {(['wife', 'husband'] as PartnerRole[]).map((role) => (
                  <button
                    key={role}
                    onClick={() => onUpdateProfile({ activeUser: role })}
                    className="py-2 rounded-xl text-[11px] font-bold capitalize"
                    style={{
                      backgroundColor:
                        profile.activeUser === role
                          ? 'var(--primary)'
                          : 'var(--surface-soft)',
                      color:
                        profile.activeUser === role
                          ? 'var(--primary-text)'
                          : 'var(--text)',
                    }}
                  >
                    {role === 'wife' ? profile.wifeName : profile.husbandName}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* OTA Updates & Changelogs */}
        <div
          className="p-4 rounded-3xl space-y-2.5"
          style={{ backgroundColor: 'var(--surface-soft)' }}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-extrabold">App Updates (OTA)</p>
              <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                {profile.appName} v{APP_VERSION}
              </p>
            </div>
            <button
              onClick={handleCheckUpdate}
              disabled={checkingUpdate}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition active:scale-95"
              style={{
                backgroundColor: 'var(--primary)',
                color: 'var(--primary-text)',
              }}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${checkingUpdate ? 'animate-spin' : ''}`} />
              {checkingUpdate ? 'Checking...' : 'Check updates'}
            </button>
          </div>

          {updateStatus && (
            <p className="text-xs font-semibold" style={{ color: 'var(--primary)' }}>
              {updateStatus}
            </p>
          )}

          <button
            onClick={() => setShowChangelog((s) => !s)}
            className="inline-flex items-center gap-1.5 text-xs font-bold"
            style={{ color: 'var(--text-muted)' }}
          >
            <History className="w-3.5 h-3.5" />
            {showChangelog ? 'Hide Changelog' : "What's New / Changelog"}
          </button>

          {showChangelog && (
            <div className="space-y-3 pt-1">
              {CHANGELOG.map((rel) => (
                <div
                  key={rel.version}
                  className="p-3 rounded-2xl text-xs space-y-1"
                  style={{ backgroundColor: 'var(--surface)' }}
                >
                  <div className="flex items-center justify-between font-extrabold">
                    <span style={{ color: 'var(--primary)' }}>v{rel.version}</span>
                    <span style={{ color: 'var(--text-muted)' }}>{rel.date}</span>
                  </div>
                  <ul className="list-disc pl-4 space-y-0.5 opacity-90">
                    {rel.highlights.map((h, i) => (
                      <li key={i}>{h}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Replay Tutorial & Reset */}
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => {
              onClose();
              onReplayTutorial();
            }}
            className="py-2.5 rounded-full text-xs font-bold inline-flex items-center justify-center gap-1.5"
            style={{
              backgroundColor: 'var(--primary-soft)',
              color: 'var(--primary)',
            }}
          >
            Replay Tutorial
          </button>
          <button
            onClick={() => {
              onReset();
              onClose();
            }}
            className="py-2.5 rounded-full text-xs font-bold inline-flex items-center justify-center gap-1.5"
            style={{
              backgroundColor: 'var(--surface-soft)',
              color: 'var(--text-muted)',
            }}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Data
          </button>
        </div>
      </div>
    </div>
  );
};
