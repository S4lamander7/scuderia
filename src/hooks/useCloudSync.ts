import { useCallback, useEffect, useRef, useState } from 'react';
import { App as CapApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { SocialLogin } from '@capgo/capacitor-social-login';
import { User } from '@supabase/supabase-js';
import { GOOGLE_SCOPES, GOOGLE_WEB_CLIENT_ID, supabase } from '../lib/supabase';
import {
  clearGoogleToken,
  getGoogleToken,
  saveGoogleToken,
} from '../lib/googleApis';
import { HouseholdData } from '../types';

const PENDING_JOIN_KEY = 'scuderia_pending_join_code';
const ACTIVE_HOUSEHOLD_KEY = 'scuderia_active_household_id';

function saveActiveHouseholdId(id: string) {
  try {
    localStorage.setItem(ACTIVE_HOUSEHOLD_KEY, id);
  } catch {
    // ignore
  }
}

function getActiveHouseholdId(): string | null {
  try {
    return localStorage.getItem(ACTIVE_HOUSEHOLD_KEY);
  } catch {
    return null;
  }
}

export function getPendingJoinCode(): string | null {
  try {
    return localStorage.getItem(PENDING_JOIN_KEY);
  } catch {
    return null;
  }
}

export function clearPendingJoinCode() {
  try {
    localStorage.removeItem(PENDING_JOIN_KEY);
  } catch {
    // ignore
  }
}

export interface CloudSyncState {
  user: User | null;
  householdId: string | null;
  inviteCode: string | null;
  pendingJoinCode: string | null;
  syncStatus: 'local' | 'connecting' | 'synced' | 'syncing' | 'error';
  syncError: string | null;
  hasGoogleToken: boolean;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  syncNow: () => Promise<void>;
  saveFcmToken: (token: string) => Promise<void>;
  createNewHousehold: () => Promise<{ ok: boolean; error?: string }>;
  joinByCode: (code: string) => Promise<{ ok: boolean; error?: string }>;
}

function generateInviteCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = 'SCU';
  for (let i = 0; i < 3; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

function stableStringify(val: any): string {
  if (val === null || val === undefined) return String(val);
  if (typeof val !== 'object') return JSON.stringify(val);
  if (Array.isArray(val)) {
    return `[${val.map((item) => stableStringify(item)).join(',')}]`;
  }
  const keys = Object.keys(val)
    .filter((k) => val[k] !== undefined)
    .sort();
  return `{${keys
    .map((k) => `${JSON.stringify(k)}:${stableStringify(val[k])}`)
    .join(',')}}`;
}

function extractSharedPayload(data: HouseholdData) {
  // Keep theme, appearance, and activeUser local per phone!
  const { theme: _t, appearance: _a, ...rest } = data;
  const { activeUser: _u, ...sharedProfile } = rest.profile;
  return {
    ...rest,
    profile: sharedProfile,
  };
}

function mergeArrayPreservingPartnerAdditions<T extends { id: string }>(
  localArr: T[] = [],
  remoteArr: T[] = [],
  baseArr: T[] = []
): T[] {
  const baseIds = new Set(baseArr.map((x) => x.id));
  const localIds = new Set(localArr.map((x) => x.id));
  // Any item present in remote that was NOT in our last synced baseline was newly added by partner!
  const partnerNew = remoteArr.filter(
    (item) => !baseIds.has(item.id) && !localIds.has(item.id)
  );
  return [...partnerNew, ...localArr];
}

function extractTimestamp(item: any): number {
  if (typeof item?.createdAt === 'number') return item.createdAt;
  if (typeof item?.createdAt === 'string') {
    const parsed = Date.parse(item.createdAt);
    if (!Number.isNaN(parsed)) return parsed;
  }
  const m = String(item?.id || '').match(/_(\d{10,})/);
  if (m) return Number(m[1]);
  return 0;
}

function mergeAppendOnly<T extends { id: string }>(
  localArr: T[] = [],
  remoteArr: T[] = [],
  limit = 80
): T[] {
  const seen = new Set<string>();
  const out: T[] = [];
  for (const item of [...localArr, ...remoteArr]) {
    if (!item?.id || seen.has(item.id)) continue;
    seen.add(item.id);
    out.push(item);
  }
  // Always sort newest-first so messages[0] and activities[0] are truly the latest!
  out.sort((a, b) => extractTimestamp(b) - extractTimestamp(a));
  return out.slice(0, limit);
}

function smartMergeShared(
  local: Record<string, any>,
  remote: Record<string, any>,
  base: Record<string, any> | null
): Record<string, any> {
  if (!remote || Object.keys(remote).length === 0) return local;
  const b = base || {};
  return {
    ...remote,
    ...local,
    profile: {
      ...(remote.profile || {}),
      ...(local.profile || {}),
    },
    moods: {
      ...(remote.moods || {}),
      ...(local.moods || {}),
    },
    // Never lose a chat message or notification from either partner!
    messages: mergeAppendOnly(local.messages, remote.messages, 100),
    activities: mergeAppendOnly(local.activities, remote.activities, 50),
    // Preserve partner's newly added items while respecting intentional deletes
    tasks: mergeArrayPreservingPartnerAdditions(local.tasks, remote.tasks, b.tasks),
    bills: mergeArrayPreservingPartnerAdditions(local.bills, remote.bills, b.bills),
    expenses: mergeArrayPreservingPartnerAdditions(local.expenses, remote.expenses, b.expenses),
    restock: mergeArrayPreservingPartnerAdditions(local.restock, remote.restock, b.restock),
    events: mergeArrayPreservingPartnerAdditions(local.events, remote.events, b.events),
    memories: mergeArrayPreservingPartnerAdditions(local.memories, remote.memories, b.memories),
    recipes: mergeArrayPreservingPartnerAdditions(local.recipes, remote.recipes, b.recipes),
    members: mergeArrayPreservingPartnerAdditions(local.members, remote.members, b.members),
    mealPlan: {
      ...(remote.mealPlan || {}),
      ...(local.mealPlan || {}),
    },
  };
}

export function useCloudSync(
  data: HouseholdData,
  onRemoteData: (shared: Partial<HouseholdData>) => void
): CloudSyncState {
  const [user, setUser] = useState<User | null>(null);
  const [householdId, setHouseholdId] = useState<string | null>(null);
  const [inviteCode, setInviteCode] = useState<string | null>(null);
  const [pendingJoinCode, setPendingJoinCode] = useState<string | null>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const fromUrl = params.get('join')?.trim().toUpperCase();
      if (fromUrl) {
        localStorage.setItem(PENDING_JOIN_KEY, fromUrl);
        params.delete('join');
        const cleanUrl = `${window.location.pathname}${
          params.toString() ? `?${params.toString()}` : ''
        }${window.location.hash}`;
        window.history.replaceState({}, '', cleanUrl);
        return fromUrl;
      }
    } catch {
      // ignore
    }
    return getPendingJoinCode();
  });
  const [syncStatus, setSyncStatus] =
    useState<CloudSyncState['syncStatus']>('local');
  const [syncError, setSyncError] = useState<string | null>(null);
  const [hasGoogleToken, setHasGoogleToken] = useState(() => !!getGoogleToken());

  const isApplyingRemoteRef = useRef(false);
  const hasHydratedRef = useRef(false);
  const lastPushedJsonRef = useRef<string>('');
  const lastSyncedObjRef = useRef<Record<string, any> | null>(null);
  const lastPushedActivityIdRef = useRef<string>(data.activities?.[0]?.id || '');
  const dataRef = useRef(data);
  dataRef.current = data;

  const applyRemoteSnapshot = useCallback(
    (remote: Record<string, any>) => {
      const normalized = stableStringify(remote);
      isApplyingRemoteRef.current = true;
      lastSyncedObjRef.current = remote;
      lastPushedJsonRef.current = normalized;
      hasHydratedRef.current = true;
      onRemoteData(remote as Partial<HouseholdData>);
      setTimeout(() => {
        isApplyingRemoteRef.current = false;
      }, 450);
    },
    [onRemoteData]
  );

  const loadOrCreateHousehold = useCallback(
    async (authUser: User) => {
      setSyncStatus('connecting');
      setSyncError(null);
      try {
        // If user arrived via a ?join=CODE invite link, auto-join partner's household first!
        const pending = getPendingJoinCode();
        if (pending) {
          const { data: joinedId, error: joinErr } = await supabase.rpc(
            'join_household_by_code',
            {
              p_code: pending,
              p_email: authUser.email || null,
            }
          );
          clearPendingJoinCode();
          setPendingJoinCode(null);
          if (!joinErr && joinedId) {
            const { data: hh, error: hhErr } = await supabase
              .from('households')
              .select('id, invite_code, data')
              .eq('id', joinedId)
              .single();
            if (!hhErr && hh) {
              saveActiveHouseholdId(hh.id);
              setHouseholdId(hh.id);
              setInviteCode(hh.invite_code);
              if (hh.data && Object.keys(hh.data).length > 0) {
                applyRemoteSnapshot(hh.data as Record<string, any>);
              } else {
                hasHydratedRef.current = true;
              }
              setSyncStatus('synced');
              return;
            }
          }
        }

        const { data: memberships, error: memErr } = await supabase
          .from('household_members')
          .select('household_id, joined_at')
          .eq('user_id', authUser.id)
          .order('joined_at', { ascending: false });

        if (memErr) throw memErr;

        if (memberships && memberships.length > 0) {
          const preferredId = getActiveHouseholdId();
          const matched = preferredId
            ? memberships.find((m) => m.household_id === preferredId)
            : null;
          const hId = (matched?.household_id ||
            memberships[0].household_id) as string;
          saveActiveHouseholdId(hId);
          const { data: hh, error: hhErr } = await supabase
            .from('households')
            .select('id, invite_code, data')
            .eq('id', hId)
            .single();

          if (hhErr) throw hhErr;
          setHouseholdId(hh.id);
          setInviteCode(hh.invite_code);

          if (hh.data && Object.keys(hh.data).length > 0) {
            applyRemoteSnapshot(hh.data as Record<string, any>);
          } else {
            hasHydratedRef.current = true;
          }
          setSyncStatus('synced');
          return;
        }

        // New user with no household yet: let them explicitly choose "Create Household" OR "Join Partner's Code"
        // (prevents creating duplicate conflicting invite codes for couples!)
        setHouseholdId(null);
        setInviteCode(null);
        setSyncStatus('local');
      } catch (err: any) {
        setSyncStatus('error');
        setSyncError(err?.message || 'Cloud sync failed');
      }
    },
    [applyRemoteSnapshot]
  );

  // Listen to Supabase Auth session
  useEffect(() => {
    supabase.auth.getSession().then(({ data: sessionData }) => {
      const session = sessionData.session;
      if (session?.provider_token) {
        saveGoogleToken(session.provider_token);
        setHasGoogleToken(true);
      }
      setUser(session?.user || null);
      if (session?.user) {
        loadOrCreateHousehold(session.user);
      }
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.provider_token) {
        saveGoogleToken(session.provider_token);
        setHasGoogleToken(true);
      }
      setUser(session?.user || null);
      if (session?.user) {
        loadOrCreateHousehold(session.user);
      } else {
        setHouseholdId(null);
        setInviteCode(null);
        setSyncStatus('local');
      }
    });

    return () => sub.subscription.unsubscribe();
  }, [loadOrCreateHousehold]);

  // Pull latest household snapshot from Supabase (on resume, focus, tab switch, or manual Sync Now)
  const pullLatestHousehold = useCallback(async () => {
    if (!householdId || !user) return;
    try {
      const { data: hh, error } = await supabase
        .from('households')
        .select('data')
        .eq('id', householdId)
        .single();
      if (error || !hh?.data) return;
      const remoteStr = stableStringify(hh.data);
      if (remoteStr === lastPushedJsonRef.current) return;

      applyRemoteSnapshot(hh.data as Record<string, any>);
      setSyncStatus('synced');
    } catch {
      // ignore transient offline errors
    }
  }, [householdId, user, applyRemoteSnapshot]);

  // Auto-refresh whenever phone wakes up, resumes from notification, or stays open (5s fallback if WebSocket sleeps)
  useEffect(() => {
    if (!householdId || !user) return;
    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        pullLatestHousehold();
      }
    };
    const onFocus = () => pullLatestHousehold();
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', onFocus);

    let capStateHandle: { remove: () => Promise<void> } | null = null;
    let capResumeHandle: { remove: () => Promise<void> } | null = null;
    if (Capacitor.isNativePlatform() && Capacitor.isPluginAvailable('App')) {
      CapApp.addListener('appStateChange', ({ isActive }) => {
        if (isActive) pullLatestHousehold();
      })
        .then((h) => {
          capStateHandle = h;
        })
        .catch(() => {});
      CapApp.addListener('resume', () => {
        pullLatestHousehold();
      })
        .then((h) => {
          capResumeHandle = h;
        })
        .catch(() => {});
    }

    const poll = setInterval(() => {
      if (document.visibilityState === 'visible') {
        pullLatestHousehold();
      }
    }, 5000);
    return () => {
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', onFocus);
      capStateHandle?.remove().catch(() => {});
      capResumeHandle?.remove().catch(() => {});
      clearInterval(poll);
    };
  }, [householdId, user, pullLatestHousehold]);

  // Realtime subscription to partner's updates
  useEffect(() => {
    if (!householdId) return;

    const channel = supabase
      .channel(`household_${householdId}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'households',
          filter: `id=eq.${householdId}`,
        },
        (payload) => {
          const remote = (payload.new as any)?.data;
          if (!remote) return;
          const remoteStr = stableStringify(remote);
          if (remoteStr === lastPushedJsonRef.current) return;

          applyRemoteSnapshot(remote as Record<string, any>);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [householdId, applyRemoteSnapshot]);

  // Push local edits to Supabase with smart fetch-and-merge (never overwrites partner's chats/items!)
  useEffect(() => {
    if (
      !householdId ||
      !user ||
      !hasHydratedRef.current ||
      isApplyingRemoteRef.current
    ) {
      return;
    }

    const shared = extractSharedPayload(data);
    const serialized = stableStringify(shared);
    if (serialized === lastPushedJsonRef.current) return;

    const timer = setTimeout(async () => {
      setSyncStatus('syncing');
      try {
        const { data: latestRow } = await supabase
          .from('households')
          .select('data')
          .eq('id', householdId)
          .single();

        const remoteData = (latestRow?.data || {}) as Record<string, any>;
        const merged = smartMergeShared(
          shared as Record<string, any>,
          remoteData,
          lastSyncedObjRef.current
        );
        const mergedStr = stableStringify(merged);
        lastSyncedObjRef.current = merged;
        lastPushedJsonRef.current = mergedStr;

        const { error } = await supabase
          .from('households')
          .update({
            data: merged,
            updated_at: new Date().toISOString(),
            updated_by: user.id,
          })
          .eq('id', householdId);

        if (error) {
          setSyncStatus('error');
          setSyncError(error.message);
          return;
        }

        // If we just created a brand-new activity on this phone, send a true FCM Push to partner!
        const topAct = (shared as any).activities?.[0];
        if (
          topAct?.id &&
          topAct.id !== lastPushedActivityIdRef.current &&
          topAct.actor === data.profile.activeUser
        ) {
          lastPushedActivityIdRef.current = topAct.id;
          supabase.functions
            .invoke('send-push', {
              body: {
                householdId,
                title: `${topAct.actorName} · ${topAct.title}`,
                body: topAct.detail,
                activityType: topAct.type,
                activityId: topAct.id,
              },
            })
            .catch(() => {});
        }

        // If merge brought in partner's new chats/items, reflect them immediately on screen!
        if (mergedStr !== serialized) {
          applyRemoteSnapshot(merged);
        }
        setSyncStatus('synced');
      } catch (err: any) {
        setSyncStatus('error');
        setSyncError(err?.message || 'Sync error');
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [data, householdId, user, applyRemoteSnapshot]);

  const signInWithGoogle = async () => {
    setSyncError(null);

    // 1. Native Android APK: Use Capacitor Credential Manager (native "Sign in to Scuderia" sheet!)
    if (Capacitor.isNativePlatform()) {
      try {
        await SocialLogin.initialize({
          google: {
            webClientId: GOOGLE_WEB_CLIENT_ID,
            mode: 'online',
            skipAuthOnlyAuthorizationAfterSignIn: true,
          },
        });

        // Default Credential Manager sign-in (no extra scopes needed, works natively without MainActivity patch!)
        const res = await SocialLogin.login({
          provider: 'google',
          options: {},
        });

        const result: any = res?.result;
        const idToken: string | undefined = result?.idToken;
        const accessToken: string | undefined =
          result?.accessToken?.token || result?.accessToken;

        if (!idToken) {
          throw new Error('Google Sign-In did not return an ID token');
        }

        if (accessToken) {
          saveGoogleToken(accessToken);
          setHasGoogleToken(true);
        }

        const { error } = await supabase.auth.signInWithIdToken({
          provider: 'google',
          token: idToken,
        });
        if (error) throw error;
        return;
      } catch (err: any) {
        setSyncStatus('error');
        setSyncError(
          err?.message ||
            'Native Google Sign-In failed. Check Android OAuth Client ID & SHA-1.'
        );
        return;
      }
    }

    // 2. Web / PWA fallback
    const redirectTo = `${window.location.origin}${window.location.pathname}`;
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo,
        scopes: GOOGLE_SCOPES,
        queryParams: {
          access_type: 'offline',
          prompt: 'consent',
        },
      },
    });
  };

  const signOut = async () => {
    clearGoogleToken();
    setHasGoogleToken(false);
    await supabase.auth.signOut();
  };

  const saveFcmToken = useCallback(
    async (token: string) => {
      if (!user || !householdId || !token) return;
      try {
        await supabase
          .from('household_members')
          .update({ fcm_token: token })
          .eq('user_id', user.id)
          .eq('household_id', householdId);
      } catch {
        // ignore if fcm_token column not migrated yet
      }
    },
    [user, householdId]
  );

  const createNewHousehold = async () => {
    if (!user) return { ok: false, error: 'Sign in with Google first' };
    setSyncStatus('connecting');
    setSyncError(null);
    try {
      const code = generateInviteCode();
      const shared = extractSharedPayload(dataRef.current);
      const { data: newId, error: createErr } = await supabase.rpc(
        'create_household',
        {
          p_code: code,
          p_data: shared,
          p_email: user.email || null,
        }
      );
      if (createErr) throw createErr;
      saveActiveHouseholdId(newId as string);
      lastSyncedObjRef.current = shared as Record<string, any>;
      lastPushedJsonRef.current = stableStringify(shared);
      hasHydratedRef.current = true;
      setHouseholdId(newId as string);
      setInviteCode(code);
      setSyncStatus('synced');
      return { ok: true };
    } catch (e: any) {
      setSyncStatus('error');
      const msg = e?.message || 'Could not create household';
      setSyncError(msg);
      return { ok: false, error: msg };
    }
  };

  const joinByCode = async (code: string) => {
    if (!user) return { ok: false, error: 'Sign in with Google first' };
    try {
      const { data: joinedId, error } = await supabase.rpc(
        'join_household_by_code',
        {
          p_code: code.trim().toUpperCase(),
          p_email: user.email || null,
        }
      );
      if (error) return { ok: false, error: error.message };

      const { data: hh, error: hhErr } = await supabase
        .from('households')
        .select('id, invite_code, data')
        .eq('id', joinedId)
        .single();
      if (hhErr) return { ok: false, error: hhErr.message };

      saveActiveHouseholdId(hh.id);
      setHouseholdId(hh.id);
      setInviteCode(hh.invite_code);
      if (hh.data) {
        applyRemoteSnapshot(hh.data as Record<string, any>);
      } else {
        hasHydratedRef.current = true;
      }
      setSyncStatus('synced');
      return { ok: true };
    } catch (e: any) {
      return { ok: false, error: e?.message || 'Could not join household' };
    }
  };

  return {
    user,
    householdId,
    inviteCode,
    pendingJoinCode,
    syncStatus,
    syncError,
    hasGoogleToken,
    signInWithGoogle,
    signOut,
    syncNow: pullLatestHousehold,
    saveFcmToken,
    createNewHousehold,
    joinByCode,
  };
}
