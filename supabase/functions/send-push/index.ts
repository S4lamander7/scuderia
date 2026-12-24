// Supabase Edge Function: send-push
// Sends true locked-screen Android Push Notifications via Firebase Cloud Messaging (FCM v1)
// Required Supabase Secret: FIREBASE_SERVICE_ACCOUNT (paste your Firebase service account JSON)

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

function base64UrlEncode(input: Uint8Array | string): string {
  const bytes =
    typeof input === 'string' ? new TextEncoder().encode(input) : input;
  let binary = '';
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function getFirebaseAccessToken(serviceAccount: {
  client_email: string;
  private_key: string;
}): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const header = base64UrlEncode(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const payload = base64UrlEncode(
    JSON.stringify({
      iss: serviceAccount.client_email,
      scope: 'https://www.googleapis.com/auth/firebase.messaging',
      aud: 'https://oauth2.googleapis.com/token',
      iat: now,
      exp: now + 3600,
    })
  );

  const pemBody = serviceAccount.private_key
    .replace(/\\n/g, '\n')
    .replace(/-----BEGIN PRIVATE KEY-----/g, '')
    .replace(/-----END PRIVATE KEY-----/g, '')
    .replace(/\s+/g, '');
  const keyBytes = Uint8Array.from(atob(pemBody), (c) => c.charCodeAt(0));

  const cryptoKey = await crypto.subtle.importKey(
    'pkcs8',
    keyBytes.buffer,
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['sign']
  );

  const signature = await crypto.subtle.sign(
    'RSASSA-PKCS1-v1_5',
    cryptoKey,
    new TextEncoder().encode(`${header}.${payload}`)
  );

  const jwt = `${header}.${payload}.${base64UrlEncode(new Uint8Array(signature))}`;

  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: jwt,
    }),
  });

  const tokenJson = await tokenRes.json();
  if (!tokenJson.access_token) {
    throw new Error(`FCM OAuth failed: ${JSON.stringify(tokenJson)}`);
  }
  return tokenJson.access_token;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization') || '';
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const saRaw = Deno.env.get('FIREBASE_SERVICE_ACCOUNT');

    if (!saRaw) {
      return new Response(
        JSON.stringify({ error: 'FIREBASE_SERVICE_ACCOUNT secret not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const serviceAccount = JSON.parse(saRaw);
    const admin = createClient(supabaseUrl, serviceRoleKey);

    // Identify sender from JWT
    const jwt = authHeader.replace(/^Bearer\s+/i, '');
    const { data: userData } = await admin.auth.getUser(jwt);
    const senderId = userData?.user?.id;

    const { householdId, title, body, activityType, activityId } = await req.json();
    if (!householdId || !title) {
      return new Response(
        JSON.stringify({ error: 'Missing householdId or title' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Fetch partner FCM tokens in the same household (excluding sender)
    let query = admin
      .from('household_members')
      .select('user_id, fcm_token')
      .eq('household_id', householdId)
      .not('fcm_token', 'is', null);

    if (senderId) query = query.neq('user_id', senderId);

    const { data: members, error: memErr } = await query;
    if (memErr) throw memErr;

    const tokens = (members || [])
      .map((m: any) => m.fcm_token)
      .filter((t: any): t is string => typeof t === 'string' && t.length > 10);

    if (tokens.length === 0) {
      return new Response(JSON.stringify({ sent: 0 }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const accessToken = await getFirebaseAccessToken(serviceAccount);
    const fcmUrl = `https://fcm.googleapis.com/v1/projects/${serviceAccount.project_id}/messages:send`;

    const results = await Promise.all(
      tokens.map(async (token) => {
        const res = await fetch(fcmUrl, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            message: {
              token,
              notification: { title, body: body || '' },
              android: {
                priority: 'high',
                notification: {
                  channel_id: 'scuderia_updates',
                  icon: 'ic_stat_scuderia',
                  sound: 'default',
                  tag: `scuderia_${activityType || 'chat'}`,
                },
              },
              data: {
                type: activityType || 'chat',
                activityId: activityId || '',
              },
            },
          }),
        });
        if (!res.ok) {
          console.error('FCM error:', res.status, await res.text());
        }
        return res.ok;
      })
    );

    return new Response(
      JSON.stringify({ sent: results.filter(Boolean).length }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err: any) {
    console.error('send-push failed:', err);
    return new Response(JSON.stringify({ error: err?.message || 'Push failed' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
