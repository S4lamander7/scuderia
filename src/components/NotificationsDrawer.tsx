import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  BellRing,
  Calendar,
  CheckSquare,
  Heart,
  MessageCircle,
  ShoppingCart,
  Trash2,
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
  onDismissMany?: (ids: string[]) => void;
  onClearAll: () => void;
  onClose: () => void;
  onJump: (type: ActivityType) => void;
}

interface GroupedNotification {
  key: string;
  type: ActivityType;
  actorName: string;
  latest: ActivityNotification;
  items: ActivityNotification[];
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

function groupPluralTitle(type: ActivityType, count: number): string {
  switch (type) {
    case 'chat':
      return `${count} new messages`;
    case 'event':
      return `${count} calendar updates`;
    case 'task':
      return `${count} task updates`;
    case 'restock':
      return `${count} restock items`;
    case 'expense':
      return `${count} expenses logged`;
    case 'memory':
      return `${count} new memories`;
  }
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

const SwipeableNotifGroupCard: React.FC<{
  group: GroupedNotification;
  onDismissGroup: () => void;
  onTap: () => void;
}> = ({ group, onDismissGroup, onTap }) => {
  const [dx, setDx] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [removing, setRemoving] = useState(false);
  const startRef = useRef<{ x: number; y: number; locked: 'h' | 'v' | null } | null>(null);
  const swipedRef = useRef(false);

  const onTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    startRef.current = { x: t.clientX, y: t.clientY, locked: null };
    swipedRef.current = false;
  };

  const onTouchMove = (e: React.TouchEvent) => {
    const st = startRef.current;
    if (!st) return;
    const t = e.touches[0];
    const deltaX = t.clientX - st.x;
    const deltaY = t.clientY - st.y;
    if (!st.locked) {
      if (Math.abs(deltaX) > 10 || Math.abs(deltaY) > 10) {
        st.locked = Math.abs(deltaX) > Math.abs(deltaY) * 1.15 ? 'h' : 'v';
        if (st.locked === 'h') {
          setDragging(true);
          swipedRef.current = true;
        }
      }
      return;
    }
    if (st.locked !== 'h') return;
    setDx(deltaX);
  };

  const onTouchEnd = () => {
    const st = startRef.current;
    startRef.current = null;
    setDragging(false);
    if (st?.locked === 'h' && Math.abs(dx) > 78) {
      setRemoving(true);
      setDx(dx > 0 ? 340 : -340);
      setTimeout(() => onDismissGroup(), 180);
    } else {
      setDx(0);
    }
  };

  const opacity = removing ? 0 : Math.max(0.25, 1 - Math.abs(dx) / 240);
  const count = group.items.length;
  const isStacked = count > 1;
  const heading = isStacked
    ? `${group.actorName} · ${groupPluralTitle(group.type, count)}`
    : `${group.latest.actorName} · ${group.latest.title}`;

  return (
    <div className="relative overflow-hidden rounded-2xl">
      {Math.abs(dx) > 6 && (
        <div
          className="absolute inset-0 rounded-2xl flex items-center justify-between px-4 text-xs font-bold"
          style={{
            backgroundColor: 'var(--primary-soft)',
            color: 'var(--primary)',
          }}
        >
          <span className="inline-flex items-center gap-1 opacity-80">
            <Trash2 className="w-3.5 h-3.5" /> Dismiss
          </span>
          <span className="inline-flex items-center gap-1 opacity-80">
            Dismiss <Trash2 className="w-3.5 h-3.5" />
          </span>
        </div>
      )}

      <div
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        className="relative w-full p-3.5 rounded-2xl flex items-start gap-3 select-none"
        style={{
          backgroundColor: 'var(--surface-soft)',
          transform: `translate3d(${dx}px, 0, 0)`,
          opacity,
          transition: dragging
            ? 'none'
            : 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1), opacity 180ms ease',
        }}
      >
        <button
          onClick={() => {
            if (swipedRef.current) return;
            onTap();
          }}
          className="flex items-start gap-3 flex-1 min-w-0 text-left active:scale-[0.99]"
        >
          <div className="relative shrink-0">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{
                backgroundColor: 'var(--primary-soft)',
                color: 'var(--primary)',
              }}
            >
              {renderIcon(group.type)}
            </div>
            {isStacked && (
              <span
                className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-extrabold flex items-center justify-center"
                style={{
                  backgroundColor: 'var(--primary)',
                  color: 'var(--primary-text)',
                }}
              >
                {count}
              </span>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-extrabold truncate">{heading}</p>
              <span
                className="text-[10px] font-semibold shrink-0"
                style={{ color: 'var(--text-muted)' }}
              >
                {formatRelTime(group.latest.createdAt)}
              </span>
            </div>
            {isStacked ? (
              <div className="mt-1 space-y-0.5">
                {group.items.slice(0, 3).map((item) => (
                  <p
                    key={item.id}
                    className="text-xs truncate"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    • {item.detail}
                  </p>
                ))}
                {count > 3 && (
                  <p
                    className="text-[11px] font-semibold"
                    style={{ color: 'var(--primary)' }}
                  >
                    +{count - 3} more
                  </p>
                )}
              </div>
            ) : (
              <p
                className="text-xs mt-0.5 line-clamp-2"
                style={{ color: 'var(--text-muted)' }}
              >
                {group.latest.detail}
              </p>
            )}
          </div>
        </button>
        <button
          onClick={onDismissGroup}
          className="p-1.5 rounded-full opacity-55 hover:opacity-100 shrink-0"
          style={{ color: 'var(--text-muted)' }}
          aria-label="Clear notification"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

export const NotificationsDrawer: React.FC<NotificationsDrawerProps> = ({
  data,
  dismissedIds,
  fcmReady = false,
  onDismiss,
  onDismissMany,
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

  // WhatsApp-style grouping: combine multiple unread alerts of the same type under ONE clean card!
  const grouped = useMemo<GroupedNotification[]>(() => {
    const map = new Map<string, GroupedNotification>();
    for (const act of activities) {
      const key = `${act.type}_${act.actor}`;
      const existing = map.get(key);
      if (existing) {
        existing.items.push(act);
      } else {
        map.set(key, {
          key,
          type: act.type,
          actorName: act.actorName,
          latest: act,
          items: [act],
        });
      }
    }
    return Array.from(map.values());
  }, [activities]);

  const dismissGroup = (group: GroupedNotification) => {
    const ids = group.items.map((i) => i.id);
    if (onDismissMany) onDismissMany(ids);
    else ids.forEach((id) => onDismiss(id));
  };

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

        {grouped.length === 0 ? (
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
                {activities.length} unread · swipe to clear
              </span>
              <button
                onClick={onClearAll}
                className="text-xs font-bold transition active:scale-95"
                style={{ color: 'var(--primary)' }}
              >
                Clear all
              </button>
            </div>
            {grouped.map((group) => (
              <SwipeableNotifGroupCard
                key={group.key}
                group={group}
                onDismissGroup={() => dismissGroup(group)}
                onTap={() => {
                  dismissGroup(group);
                  onClose();
                  onJump(group.type);
                }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
