import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { PushNotifications } from '@capacitor/push-notifications';
import { ActivityType } from '../types';

let channelReady = false;

async function ensureChannel() {
  if (channelReady || !Capacitor.isNativePlatform()) return;
  try {
    await LocalNotifications.createChannel({
      id: 'scuderia_updates',
      name: 'Scuderia Updates',
      description: 'Partner chats, chores, calendar events & restock alerts',
      importance: 4, // HIGH — heads-up banner + sound
      visibility: 1,
      vibration: true,
    });
    channelReady = true;
  } catch {
    // ignore if unsupported
  }
}

export async function checkNotificationStatus(): Promise<
  'granted' | 'denied' | 'prompt' | 'unsupported'
> {
  if (Capacitor.isNativePlatform()) {
    try {
      const res = await PushNotifications.checkPermissions();
      if (res.receive === 'granted') return 'granted';
      if (res.receive === 'denied') return 'denied';
      return 'prompt';
    } catch {
      try {
        const res = await LocalNotifications.checkPermissions();
        if (res.display === 'granted') return 'granted';
        if (res.display === 'denied') return 'denied';
        return 'prompt';
      } catch {
        return 'unsupported';
      }
    }
  }
  if (typeof Notification === 'undefined') return 'unsupported';
  if (Notification.permission === 'granted') return 'granted';
  if (Notification.permission === 'denied') return 'denied';
  return 'prompt';
}

export async function requestNotificationAccess(): Promise<boolean> {
  if (Capacitor.isNativePlatform()) {
    try {
      await ensureChannel();
      const pushPerm = await PushNotifications.requestPermissions();
      if (pushPerm.receive === 'granted') {
        await PushNotifications.register();
        return true;
      }
    } catch {
      // fall through to local notifications
    }
    try {
      const res = await LocalNotifications.requestPermissions();
      if (res.display === 'granted') {
        await ensureChannel();
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }
  if (typeof Notification === 'undefined') return false;
  const res = await Notification.requestPermission();
  return res === 'granted';
}

export function initNativePush(
  onToken: (token: string) => void,
  onTap: (type: ActivityType, activityId?: string) => void
): () => void {
  if (!Capacitor.isNativePlatform()) return () => {};

  let disposed = false;
  const handles: { remove: () => Promise<void> }[] = [];

  (async () => {
    try {
      await ensureChannel();
      const hReg = await PushNotifications.addListener('registration', (tok) => {
        if (tok?.value) onToken(tok.value);
      });
      const hPushTap = await PushNotifications.addListener(
        'pushNotificationActionPerformed',
        (action) => {
          const data = action?.notification?.data || {};
          const t = (data.type as ActivityType | undefined) || 'chat';
          const actId =
            typeof data.activityId === 'string' && data.activityId
              ? data.activityId
              : undefined;
          onTap(t, actId);
        }
      );
      const hLocalTap = await LocalNotifications.addListener(
        'localNotificationActionPerformed',
        (action) => {
          const extra = action?.notification?.extra || {};
          const t = (extra.type as ActivityType | undefined) || 'chat';
          const actId =
            typeof extra.activityId === 'string' && extra.activityId
              ? extra.activityId
              : undefined;
          onTap(t, actId);
        }
      );

      if (disposed) {
        hReg.remove();
        hPushTap.remove();
        hLocalTap.remove();
        return;
      }
      handles.push(hReg, hPushTap, hLocalTap);

      const perm = await PushNotifications.checkPermissions();
      if (perm.receive === 'granted') {
        await PushNotifications.register();
      }
    } catch {
      // ignore on older APK without PushNotifications plugin
    }
  })();

  return () => {
    disposed = true;
    handles.forEach((h) => h.remove().catch(() => {}));
  };
}

export async function clearAllDeviceNotifications() {
  if (!Capacitor.isNativePlatform()) return;
  try {
    await PushNotifications.removeAllDeliveredNotifications();
  } catch {
    // ignore
  }
  try {
    await LocalNotifications.removeAllDeliveredNotifications();
  } catch {
    // ignore
  }
}

export async function fireDeviceNotification(
  title: string,
  body: string,
  activityType?: ActivityType,
  activityId?: string
) {
  if (Capacitor.isNativePlatform()) {
    try {
      const perm = await LocalNotifications.checkPermissions();
      if (perm.display !== 'granted') return;
      await ensureChannel();
      await LocalNotifications.schedule({
        notifications: [
          {
            id: Math.floor(Date.now() % 2147483000),
            title,
            body,
            channelId: 'scuderia_updates',
            smallIcon: 'ic_stat_scuderia',
            extra:
              activityType || activityId
                ? { type: activityType, activityId }
                : undefined,
            schedule: { at: new Date(Date.now() + 150) },
          },
        ],
      });
    } catch {
      // ignore if plugin unavailable on older APK
    }
    return;
  }

  if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
    try {
      const reg = await navigator.serviceWorker?.getRegistration();
      if (reg) {
        await reg.showNotification(title, {
          body,
          icon: './icon-192.png',
          badge: './icon-192.png',
        });
      } else {
        new Notification(title, { body, icon: './icon-192.png' });
      }
    } catch {
      // ignore
    }
  }
}
