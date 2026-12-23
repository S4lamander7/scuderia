import { useCallback, useEffect, useRef, useState } from 'react';
import { User } from '@supabase/supabase-js';
import { GOOGLE_SCOPES, GOOGLE_WEB_CLIENT_ID, supabase } from '../lib/supabase';
import {
  clearGoogleToken,
  getGoogleToken,
  saveGoogleToken,
} from '../lib/googleApis';
import { HouseholdData } from '../types';

const PENDING_JOIN_KEY = 'scuderia_pending_join_code';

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

function extractSharedPayload(data: HouseholdData) {
  // Keep theme, appearance, and activeUser local per phone!
  const { theme: _t, appearance: _a, ...rest } = data;
  const { activeUser: _u, ...sharedProfile } = rest.profile;
  return {
    ...rest,
    profile: sharedProfile,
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
  const lastPushedJsonRef = useRef<string>('');
  const dataRef = useRef(data);
  dataRef.current = data;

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
              setHouseholdId(hh.id);
              setInviteCode(hh.invite_code);
              if (hh.data && Object.keys(hh.data).length > 0) {
                isApplyingRemoteRef.current = true;
                lastPushedJsonRef.current = JSON.stringify(hh.data);
                onRemoteData(hh.data as Partial<HouseholdData>);
                setTimeout(() => {
                  isApplyingRemoteRef.current = false;
                }, 300);
              }
              setSyncStatus('synced');
              return;
            }
          }
        }

        const { data: memberships, error: memErr } = await supabase
          .from('household_members')
          .select('household_id')
          .eq('user_id', authUser.id)
          .limit(1);

        if (memErr) throw memErr;

        if (memberships && memberships.length > 0) {
          const hId = memberships[0].household_id as string;
          const { data: hh, error: hhErr } = await supabase
            .from('households')
            .select('id, invite_code, data')
            .eq('id', hId)
            .single();

          if (hhErr) throw hhErr;
          setHouseholdId(hh.id);
          setInviteCode(hh.invite_code);

          if (hh.data && Object.keys(hh.data).length > 0) {
            isApplyingRemoteRef.current = true;
            lastPushedJsonRef.current = JSON.stringify(hh.data);
            onRemoteData(hh.data as Partial<HouseholdData>);
            setTimeout(() => {
              isApplyingRemoteRef.current = false;
            }, 300);
          }
          setSyncStatus('synced');
          return;
        }

        // First-time user: create a household with their current local data
        const code = generateInviteCode();
        const shared = extractSharedPayload(dataRef.current);
        const { data: newId, error: createErr } = await supabase.rpc(
          'create_household',
          {
            p_code: code,
            p_data: shared,
            p_email: authUser.email || null,
          }
        );

        if (createErr) throw createErr;
        lastPushedJsonRef.current = JSON.stringify(shared);
        setHouseholdId(newId as string);
        setInviteCode(code);
        setSyncStatus('synced');
      } catch (err: any) {
        setSyncStatus('error');
        setSyncError(err?.message || 'Cloud sync failed');
      }
    },
    [onRemoteData]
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
          const remoteStr = JSON.stringify(remote);
          if (remoteStr === lastPushedJsonRef.current) return;

          isApplyingRemoteRef.current = true;
          lastPushedJsonRef.current = remoteStr;
          onRemoteData(remote as Partial<HouseholdData>);
          setTimeout(() => {
            isApplyingRemoteRef.current = false;
          }, 300);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [householdId, onRemoteData]);

  // Push local edits to Supabase (debounced 600ms)
  useEffect(() => {
    if (!householdId || !user || isApplyingRemoteRef.current) return;

    const shared = extractSharedPayload(data);
    const serialized = JSON.stringify(shared);
    if (serialized === lastPushedJsonRef.current) return;

    const timer = setTimeout(async () => {
      setSyncStatus('syncing');
      lastPushedJsonRef.current = serialized;
      const { error } = await supabase
        .from('households')
        .update({
          data: shared,
          updated_at: new Date().toISOString(),
          updated_by: user.id,
        })
        .eq('id', householdId);

      if (error) {
        setSyncStatus('error');
        setSyncError(error.message);
      } else {
        setSyncStatus('synced');
      }
    }, 600);

    return () => clearTimeout(timer);
  }, [data, householdId, user]);

  const signInWithGoogle = async () => {
    const g = (window as any).google;
    // Prefer direct Google Identity Services (shows "Scuderia" cleanly instead of supabase.co!)
    if (g?.accounts?.id && g?.accounts?.oauth2) {
      try {
        const rawNonce = `${Date.now()}_${Math.random().toString(36).slice(2)}`;
        const encoded = new TextEncoder().encode(rawNonce);
        const hashBuf = await crypto.subtle.digest('SHA-256', encoded);
        const hashedNonce = Array.from(new Uint8Array(hashBuf))
          .map((b) => b.toString(16).padStart(2, '0'))
          .join('');

        await new Promise<void>((resolve, reject) => {
          g.accounts.id.initialize({
            client_id: GOOGLE_WEB_CLIENT_ID,
            nonce: hashedNonce,
            use_fedcm_for_prompt: false,
            callback: async (response: { credential?: string }) => {
              if (!response?.credential) {
                reject(new Error('No Google credential returned'));
                return;
              }
              const { error } = await supabase.auth.signInWithIdToken({
                provider: 'google',
                token: response.credential,
                nonce: rawNonce,
              });
              if (error) {
                reject(error);
                return;
              }
              // Request Calendar & Drive access token directly under "Scuderia"
              try {
                const tokenClient = g.accounts.oauth2.initTokenClient({
                  client_id: GOOGLE_WEB_CLIENT_ID,
                  scope: GOOGLE_SCOPES,
                  callback: (tokRes: { access_token?: string }) => {
                    if (tokRes?.access_token) {
                      saveGoogleToken(tokRes.access_token);
                      setHasGoogleToken(true);
                    }
                  },
                });
                tokenClient.requestAccessToken({ prompt: '' });
              } catch {
                // optional scope grant
              }
              resolve();
            },
          });

          g.accounts.id.prompt((notification: any) => {
            if (
              notification.isNotDisplayed?.() ||
              notification.isSkippedMoment?.()
            ) {
              reject(new Error('GIS prompt dismissed'));
            }
          });
        });
        return;
      } catch {
        // Fallback to standard Supabase OAuth redirect if One-Tap/GIS is suppressed in WebView
      }
    }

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

      setHouseholdId(hh.id);
      setInviteCode(hh.invite_code);
      if (hh.data) {
        isApplyingRemoteRef.current = true;
        lastPushedJsonRef.current = JSON.stringify(hh.data);
        onRemoteData(hh.data as Partial<HouseholdData>);
        setTimeout(() => {
          isApplyingRemoteRef.current = false;
        }, 300);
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
    joinByCode,
  };
}
