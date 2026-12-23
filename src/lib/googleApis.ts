import { CalendarEvent } from '../types';

const GOOGLE_TOKEN_KEY = 'scuderia_google_provider_token';

export function saveGoogleToken(token?: string | null) {
  if (!token) return;
  try {
    localStorage.setItem(GOOGLE_TOKEN_KEY, token);
  } catch {
    // ignore storage errors
  }
}

export function getGoogleToken(): string | null {
  try {
    return localStorage.getItem(GOOGLE_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function clearGoogleToken() {
  try {
    localStorage.removeItem(GOOGLE_TOKEN_KEY);
  } catch {
    // ignore
  }
}

/* ---------------- GOOGLE CALENDAR API ---------------- */

export async function pushEventToGoogleCalendar(
  token: string,
  ev: Omit<CalendarEvent, 'id'>
): Promise<{ id: string; htmlLink?: string } | null> {
  const [hh, mm] = (ev.time || '10:00').split(':');
  const start = new Date(`${ev.date}T${hh.padStart(2, '0')}:${(mm || '00').padStart(2, '0')}:00`);
  const end = new Date(start.getTime() + 60 * 60 * 1000);

  const res = await fetch(
    'https://www.googleapis.com/calendar/v3/calendars/primary/events',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        summary: ev.title,
        location: ev.location || undefined,
        description: ev.notes
          ? `${ev.notes}\n\n— Synced from Scuderia`
          : 'Synced from Scuderia',
        start: { dateTime: start.toISOString() },
        end: { dateTime: end.toISOString() },
      }),
    }
  );

  if (!res.ok) return null;
  const json = await res.json();
  return { id: json.id, htmlLink: json.htmlLink };
}

export async function pullUpcomingGoogleCalendarEvents(
  token: string
): Promise<Omit<CalendarEvent, 'id'>[]> {
  const timeMin = new Date().toISOString();
  const url = new URL(
    'https://www.googleapis.com/calendar/v3/calendars/primary/events'
  );
  url.searchParams.set('timeMin', timeMin);
  url.searchParams.set('singleEvents', 'true');
  url.searchParams.set('orderBy', 'startTime');
  url.searchParams.set('maxResults', '15');

  const res = await fetch(url.toString(), {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) return [];
  const json = await res.json();
  const items = Array.isArray(json.items) ? json.items : [];

  return items
    .filter((item: any) => item.summary && (item.start?.dateTime || item.start?.date))
    .map((item: any) => {
      const rawStart: string = item.start.dateTime || item.start.date;
      const d = new Date(rawStart);
      const date = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
        2,
        '0'
      )}-${String(d.getDate()).padStart(2, '0')}`;
      const time = item.start.dateTime
        ? `${String(d.getHours()).padStart(2, '0')}:${String(
            d.getMinutes()
          ).padStart(2, '0')}`
        : '09:00';
      return {
        title: item.summary,
        date,
        time,
        location: item.location || undefined,
        notes: item.description ? String(item.description).slice(0, 140) : 'From Google Calendar',
        category: 'other' as const,
        reminder: true,
        googleEventId: item.id,
      };
    });
}

/* ---------------- GOOGLE DRIVE RECEIPT FOLDERS ---------------- */

async function findOrCreateDriveFolder(
  token: string,
  name: string,
  parentId?: string
): Promise<string | null> {
  const qParts = [
    `mimeType='application/vnd.google-apps.folder'`,
    `name='${name.replace(/'/g, "\\'")}'`,
    `trashed=false`,
  ];
  if (parentId) qParts.push(`'${parentId}' in parents`);

  const searchUrl = new URL('https://www.googleapis.com/drive/v3/files');
  searchUrl.searchParams.set('q', qParts.join(' and '));
  searchUrl.searchParams.set('fields', 'files(id,name)');

  const searchRes = await fetch(searchUrl.toString(), {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (searchRes.ok) {
    const data = await searchRes.json();
    if (data.files && data.files.length > 0) return data.files[0].id;
  }

  const createRes = await fetch('https://www.googleapis.com/drive/v3/files', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      name,
      mimeType: 'application/vnd.google-apps.folder',
      ...(parentId ? { parents: [parentId] } : {}),
    }),
  });
  if (!createRes.ok) return null;
  const created = await createRes.json();
  return created.id || null;
}

export async function uploadReceiptToGoogleDrive(
  token: string,
  dataUrl: string,
  fileName: string,
  subfolderName: string
): Promise<{ id: string; webViewLink: string } | null> {
  try {
    const rootFolderId = await findOrCreateDriveFolder(
      token,
      'Scuderia Receipts'
    );
    if (!rootFolderId) return null;

    const targetFolderId =
      (await findOrCreateDriveFolder(token, subfolderName, rootFolderId)) ||
      rootFolderId;

    const match = dataUrl.match(/^data:(.+);base64,(.+)$/);
    if (!match) return null;
    const mimeType = match[1];
    const base64Data = match[2];

    const byteChars = atob(base64Data);
    const byteNums = new Array(byteChars.length);
    for (let i = 0; i < byteChars.length; i++) {
      byteNums[i] = byteChars.charCodeAt(i);
    }
    const blob = new Blob([new Uint8Array(byteNums)], { type: mimeType });

    const metadata = {
      name: fileName,
      parents: [targetFolderId],
    };

    const form = new FormData();
    form.append(
      'metadata',
      new Blob([JSON.stringify(metadata)], { type: 'application/json' })
    );
    form.append('file', blob);

    const uploadRes = await fetch(
      'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,webViewLink',
      {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: form,
      }
    );
    if (!uploadRes.ok) return null;
    const uploaded = await uploadRes.json();
    return {
      id: uploaded.id,
      webViewLink:
        uploaded.webViewLink ||
        `https://drive.google.com/file/d/${uploaded.id}/view`,
    };
  } catch {
    return null;
  }
}
