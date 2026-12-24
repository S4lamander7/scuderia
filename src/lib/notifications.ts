import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';

let channelReady = false;

async function ensureChannel() {
  if (channelReady || !Capacitor.isNativePlatform()) return;
  try {
    await LocalNotifications.createChannel({
      id: 'scuderia_updates',
      name: 'Scuderia Updates',
      description: 'Partner chats, chores, calendar events & restock alerts',
      importance: 4, // HIGH — shows heads-up banner + sound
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
      const res = await LocalNotifications.checkPermissions();
      if (res.display === 'granted') return 'granted';
      if (res.display === 'denied') return 'denied';
      return 'prompt';
    } catch {
      return 'unsupported';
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

export async function fireDeviceNotification(title: string, body: string) {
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
