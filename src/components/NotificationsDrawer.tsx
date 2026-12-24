import React, { useEffect, useState } from 'react';
import {
  Bell,
  BellRing,
  Calendar,
  CheckSquare,
  Heart,
  MessageCircle,
  ShoppingCart,
  Wallet,
  X,
} from 'lucide-react';
import {
  checkNotificationStatus,
  fireDeviceNotification,
  requestNotificationAccess,
} from '../lib/notifications';
import { ActivityNotification, ActivityType, HouseholdData } from '../types';

interface NotificationsDrawerProps {
  data: HouseholdData;
  dismissedIds: Set<string>;
  fcmReady?: boolean;
  onDismiss: (id: string) => void;
  onClearAll: () => void;
  onClose: () => void;
  onJump: (type: ActivityType) => void;
}

function formatRelTime(iso: string) {
  const diffSec = Math.max(
    0,
    Math.floor((Date.now() - new Date(iso).getTime()) / 1000)
  );
  if (diffSec < 60) return 'Just now';
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return new Date(iso).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
  });
}

function renderIcon(type: ActivityType) {
  switch (type) {
    case 'chat':
      return <MessageCircle className="w-4 h-4" />;
    case 'event':
      return <Calendar className="w-4 h-4" />;
    case 'task':
      return <CheckSquare className="w-4 h-4" />;
    case 'restock':
      return <ShoppingCart className="w-4 h-4" />;
    case 'expense':
      return <Wallet className="w-4 h-4" />;
    case 'memory':
      return <Heart className="w-4 h-4" />;
  }
}

export const NotificationsDrawer: React.FC<NotificationsDrawerProps> = ({
  data,
  dismissedIds,
  fcmReady = false,
  onDismiss,
  onClearAll,
  onClose,
  onJump,
}) => {
  const [permState, setPermState] = useState<string>('prompt');

  useEffect(() => {
    checkNotificationStatus().then(setPermState);
  }, []);

  const requestNotifPermission = async () => {
    const granted = await requestNotificationAccess();
    setPermState(granted ? 'granted' : 'denied');
    if (granted) {
      await fireDeviceNotification(
        'Scuderia Notifications On ✨',
        "You'll be alerted for new chats, chores, events & groceries!"
      );
    }
  };

  // Only show partner's updates (never clutter with your own messages/edits!)
  const activities: ActivityNotification[] = (data.activities || []).filter(
    (a) => a.actor !== data.profile.activeUser && !dismissedIds.has(a.id)
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md max-h-[82vh] overflow-y-auto no-scrollbar rounded-[30px] p-5 space-y-4"
        style={{
          backgroundColor: 'var(--surface)',
          border: '1px solid var(--border)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img
              src="./icon-192.png"
              alt="Scuderia"
              className="w-9 h-9 rounded-xl border"
              style={{ borderColor: 'var(--border)' }}
            />
            <div>
              <h3 className="text-lg font-extrabold">Updates & Alerts</h3>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                {fcmReady
                  ? 'Background push active ✓'
                  : 'Updates from your partner'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full"
            style={{ backgroundColor: 'var(--surface-soft)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Enable Device Notifications Banner */}
        {permState === 'prompt' && (
          <button
            onClick={requestNotifPermission}
            className="w-full p-3.5 rounded-2xl flex items-center justify-between gap-2 text-xs font-extrabold transition active:scale-[0.98]"
            style={{
              backgroundColor: 'var(--primary-soft)',
              color: 'var(--primary)',
            }}
          >
            <span className="inline-flex items-center gap-2">
              <BellRing className="w-4 h-4" />
              Enable Android notification alerts
            </span>
            <span className="px-2.5 py-1 rounded-full bg-white/70">Allow</span>
          </button>
        )}

        {activities.length === 0 ? (
          <div
            className="rounded-3xl p-7 text-center space-y-1.5"
            style={{ backgroundColor: 'var(--surface-soft)' }}
          >
            <Bell className="w-7 h-7 mx-auto opacity-45" style={{ color: 'var(--primary)' }} />
            <p className="text-sm font-bold">All caught up!</p>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              New chats, chores, calendar events, and groceries will show up here.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="flex items-center justify-between px-1 pb-0.5">
              <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                {activities.length} unread update{activities.length === 1 ? '' : 's'}
              </span>
              <button
                onClick={onClearAll}
                className="text-xs font-bold transition active:scale-95"
                style={{ color: 'var(--primary)' }}
              >
                Clear all
              </button>
            </div>
            {activities.map((act) => (
              <div
                key={act.id}
                className="w-full p-3.5 rounded-2xl flex items-start gap-3 transition"
                style={{ backgroundColor: 'var(--surface-soft)' }}
              >
                <button
                  onClick={() => {
                    onDismiss(act.id);
                    onClose();
                    onJump(act.type);
                  }}
                  className="flex items-start gap-3 flex-1 min-w-0 text-left active:scale-[0.99]"
                >
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: 'var(--primary-soft)',
                      color: 'var(--primary)',
                    }}
                  >
                    {renderIcon(act.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-extrabold truncate">
                        {act.actorName} · {act.title}
                      </p>
                      <span
                        className="text-[10px] font-semibold shrink-0"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        {formatRelTime(act.createdAt)}
                      </span>
                    </div>
                    <p
                      className="text-xs mt-0.5 line-clamp-2"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {act.detail}
                    </p>
                  </div>
                </button>
                <button
                  onClick={() => onDismiss(act.id)}
                  className="p-1.5 rounded-full opacity-55 hover:opacity-100 shrink-0"
                  style={{ color: 'var(--text-muted)' }}
                  aria-label="Clear notification"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
