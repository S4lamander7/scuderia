import React, { useMemo, useState } from 'react';
import {
  Baby,
  Bell,
  BellOff,
  CalendarPlus,
  Car,
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  Home,
  Pencil,
  Plus,
  RefreshCw,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  getGoogleToken,
  pullUpcomingGoogleCalendarEvents,
  pushEventToGoogleCalendar,
} from '../lib/googleApis';
import { DatePickerField } from '../components/DatePickerField';
import { CalendarEvent, EventCategory, HouseholdData } from '../types';

interface CalendarScreenProps {
  data: HouseholdData;
  hasGoogleToken: boolean;
  onAddEvent: (ev: Omit<CalendarEvent, 'id'>) => void;
  onUpdateEvent: (id: string, patch: Partial<CalendarEvent>) => void;
  onMergeGoogleEvents: (events: Omit<CalendarEvent, 'id'>[]) => void;
  onDeleteEvent: (id: string) => void;
  onToggleReminder: (id: string) => void;
}

const toIso = (y: number, m: number, d: number) =>
  `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

export const CalendarScreen: React.FC<CalendarScreenProps> = ({
  data,
  hasGoogleToken,
  onAddEvent,
  onUpdateEvent,
  onMergeGoogleEvents,
  onDeleteEvent,
  onToggleReminder,
}) => {
  const now = new Date();
  const todayIso = toIso(now.getFullYear(), now.getMonth(), now.getDate());
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [selectedDate, setSelectedDate] = useState(todayIso);
  const [syncingCal, setSyncingCal] = useState(false);
  const [calToast, setCalToast] = useState<string | null>(null);

  const [showNew, setShowNew] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(selectedDate);
  const [time, setTime] = useState('10:00');
  const [location, setLocation] = useState('');
  const [notes, setNotes] = useState('');
  const [category, setCategory] = useState<EventCategory>('kids');

  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString(
    'en-US',
    { month: 'long', year: 'numeric' }
  );

  const cells = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const arr: (number | null)[] = [];
    for (let i = 0; i < firstDay; i++) arr.push(null);
    for (let d = 1; d <= daysInMonth; d++) arr.push(d);
    return arr;
  }, [viewYear, viewMonth]);

  const eventDates = useMemo(
    () => new Set(data.events.map((e) => e.date)),
    [data.events]
  );

  // Selected day events (sorted by time)
  const selectedDayEvents = useMemo(
    () =>
      data.events
        .filter((e) => e.date === selectedDate)
        .sort((a, b) => (a.time || '').localeCompare(b.time || '')),
    [data.events, selectedDate]
  );

  // Nearest 5 upcoming events after today (excluding ones already shown in Selected Day)
  const upcomingEvents = useMemo(() => {
    const selectedIds = new Set(selectedDayEvents.map((e) => e.id));
    return data.events
      .filter((e) => e.date >= todayIso && !selectedIds.has(e.id))
      .sort((a, b) =>
        `${a.date} ${a.time || ''}`.localeCompare(`${b.date} ${b.time || ''}`)
      )
      .slice(0, 5);
  }, [data.events, todayIso, selectedDayEvents]);

  const formatDayBadge = (iso: string) => {
    if (iso === todayIso) return 'Today';
    const d1 = new Date(`${todayIso}T00:00:00`);
    const d2 = new Date(`${iso}T00:00:00`);
    const diffDays = Math.round((d2.getTime() - d1.getTime()) / 86400000);
    if (diffDays === 1) return 'Tomorrow';
    if (diffDays > 1 && diffDays <= 7) return `In ${diffDays} days`;
    return d2.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  };

  const selectedDayHeading = (() => {
    if (selectedDate === todayIso) return "Today's Events";
    const d = new Date(`${selectedDate}T00:00:00`);
    return d.toLocaleDateString('en-GB', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    });
  })();

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const openGoogleCalendar = (ev: CalendarEvent) => {
    const startClean = `${ev.date.replace(/-/g, '')}T${ev.time.replace(':', '')}00`;
    const endHour = String(
      Math.min(23, parseInt(ev.time.split(':')[0] || '10', 10) + 1)
    ).padStart(2, '0');
    const endClean = `${ev.date.replace(/-/g, '')}T${endHour}${ev.time.split(':')[1] || '00'}00`;
    const url = new URL('https://calendar.google.com/calendar/render');
    url.searchParams.set('action', 'TEMPLATE');
    url.searchParams.set('text', ev.title);
    url.searchParams.set('dates', `${startClean}/${endClean}`);
    if (ev.location) url.searchParams.set('location', ev.location);
    if (ev.notes) url.searchParams.set('details', ev.notes);
    window.open(url.toString(), '_blank', 'noopener,noreferrer');
  };

  const renderEventIcon = (cat: EventCategory) => {
    switch (cat) {
      case 'kids':
        return <Baby className="w-5 h-5" />;
      case 'couple':
        return <Heart className="w-5 h-5" />;
      case 'car':
        return <Car className="w-5 h-5" />;
      case 'home':
        return <Home className="w-5 h-5" />;
      default:
        return <Sparkles className="w-5 h-5" />;
    }
  };

  const handleSyncFromGoogle = async () => {
    const token = getGoogleToken();
    if (!token) {
      setCalToast('Sign in with Google in Settings first!');
      setTimeout(() => setCalToast(null), 2600);
      return;
    }
    setSyncingCal(true);
    const pulled = await pullUpcomingGoogleCalendarEvents(token);
    onMergeGoogleEvents(pulled);
    setSyncingCal(false);
    setCalToast(
      pulled.length > 0
        ? `Synced ${pulled.length} upcoming Google Calendar event(s) ✓`
        : 'Google Calendar is up to date ✓'
    );
    setTimeout(() => setCalToast(null), 3000);
  };

  const openCreateModal = () => {
    setEditingId(null);
    setTitle('');
    setDate(selectedDate);
    setTime('10:00');
    setLocation('');
    setNotes('');
    setCategory('kids');
    setShowNew(true);
  };

  const openEditModal = (ev: CalendarEvent) => {
    setEditingId(ev.id);
    setTitle(ev.title);
    setDate(ev.date);
    setTime(ev.time);
    setLocation(ev.location || '');
    setNotes(ev.notes || '');
    setCategory(ev.category);
    setShowNew(true);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    if (editingId) {
      onUpdateEvent(editingId, {
        title: title.trim(),
        date,
        time,
        location: location.trim() || undefined,
        notes: notes.trim() || undefined,
        category,
      });
      setEditingId(null);
      setShowNew(false);
      return;
    }

    const baseEvent: Omit<CalendarEvent, 'id'> = {
      title: title.trim(),
      date,
      time,
      location: location.trim() || undefined,
      notes: notes.trim() || undefined,
      category,
      reminder: true,
    };

    const token = getGoogleToken();
    if (token) {
      const pushed = await pushEventToGoogleCalendar(token, baseEvent);
      if (pushed?.id) {
        baseEvent.googleEventId = pushed.id;
        setCalToast('Event auto-synced to Google Calendar ✓');
        setTimeout(() => setCalToast(null), 3000);
      }
    }

    onAddEvent(baseEvent);
    setTitle('');
    setLocation('');
    setNotes('');
    setShowNew(false);
  };

  return (
    <div className="px-5 pb-28 space-y-5 safe-top-screen">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Calendar</h1>
          <p className="text-xs font-medium mt-0.5" style={{ color: 'var(--text-muted)' }}>
            {monthLabel}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {hasGoogleToken && (
            <button
              onClick={handleSyncFromGoogle}
              disabled={syncingCal}
              className="inline-flex items-center gap-1 px-3 py-2.5 rounded-full text-xs font-bold transition active:scale-95"
              style={{
                backgroundColor: 'var(--primary-soft)',
                color: 'var(--primary)',
              }}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncingCal ? 'animate-spin' : ''}`} />
              Sync
            </button>
          )}
          <button
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-extrabold transition active:scale-95"
            style={{
              backgroundColor: 'var(--primary)',
              color: 'var(--primary-text)',
              boxShadow: 'var(--shadow)',
            }}
          >
            <Plus className="w-4 h-4 stroke-[2.8]" />
            New event
          </button>
        </div>
      </div>

      {calToast && (
        <div
          className="rounded-2xl px-4 py-2.5 text-xs font-bold"
          style={{
            backgroundColor: 'var(--primary-soft)',
            color: 'var(--primary)',
          }}
        >
          {calToast}
        </div>
      )}

      {/* Calendar Grid Card */}
      <div className="card-surface rounded-[28px] p-4">
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={prevMonth}
            className="w-8 h-8 rounded-full flex items-center justify-center"
            style={{ backgroundColor: 'var(--primary-soft)', color: 'var(--primary)' }}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <h2 className="text-sm font-extrabold">{monthLabel}</h2>
          <button
            onClick={nextMonth}
            className="w-8 h-8 rounded-full flex items-center justify-center"
            style={{ backgroundColor: 'var(--primary-soft)', color: 'var(--primary)' }}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center mb-2">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
            <span
              key={d}
              className="text-[11px] font-bold"
              style={{ color: 'var(--text-muted)' }}
            >
              {d}
            </span>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-y-2 text-center">
          {cells.map((day, idx) => {
            if (!day) return <div key={idx} />;
            const iso = toIso(viewYear, viewMonth, day);
            const selected = selectedDate === iso;
            const isToday = iso === todayIso;
            const hasEvent = eventDates.has(iso);
            return (
              <button
                key={iso}
                onClick={() => setSelectedDate(iso)}
                className="flex flex-col items-center justify-center py-1"
              >
                <span
                  className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold transition"
                  style={{
                    backgroundColor: selected
                      ? 'var(--primary)'
                      : isToday
                        ? 'var(--primary-soft)'
                        : 'transparent',
                    color: selected
                      ? 'var(--primary-text)'
                      : isToday
                        ? 'var(--primary)'
                        : 'var(--text)',
                  }}
                >
                  {day}
                </span>
                <span
                  className="w-1.5 h-1.5 rounded-full mt-0.5"
                  style={{
                    backgroundColor: hasEvent ? 'var(--primary)' : 'transparent',
                  }}
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Day / Today's Events */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-extrabold">{selectedDayHeading}</h2>
            <span
              className="text-[11px] font-extrabold px-2 py-0.5 rounded-full"
              style={{
                backgroundColor: 'var(--primary-soft)',
                color: 'var(--primary)',
              }}
            >
              {selectedDayEvents.length}
            </span>
          </div>
          {selectedDate !== todayIso && (
            <button
              onClick={() => {
                setSelectedDate(todayIso);
                setViewYear(now.getFullYear());
                setViewMonth(now.getMonth());
              }}
              className="text-xs font-bold"
              style={{ color: 'var(--primary)' }}
            >
              Back to Today
            </button>
          )}
        </div>

        {selectedDayEvents.length === 0 ? (
          <div className="card-surface rounded-3xl p-4 text-center">
            <p className="text-xs font-bold" style={{ color: 'var(--text-muted)' }}>
              No events on {selectedDate === todayIso ? 'today' : selectedDate} ✨
            </p>
          </div>
        ) : (
          selectedDayEvents.map((ev) => (
            <div key={ev.id} className="card-surface rounded-[28px] p-4 space-y-3">
              <div className="flex items-start gap-3">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: 'var(--primary-soft)',
                    color: 'var(--primary)',
                  }}
                >
                  {renderEventIcon(ev.category)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-extrabold">{ev.title}</p>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                    {ev.date} · {ev.time}
                  </p>
                  {ev.location && (
                    <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                      {ev.location}
                    </p>
                  )}
                  {ev.notes && <p className="text-xs mt-1">{ev.notes}</p>}
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => openEditModal(ev)}
                    className="p-2 rounded-full transition active:scale-90"
                    style={{
                      backgroundColor: 'var(--primary-soft)',
                      color: 'var(--primary)',
                    }}
                    aria-label="Edit event"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => onDeleteEvent(ev.id)}
                    className="p-2 rounded-full opacity-55 hover:opacity-100"
                    style={{ color: 'var(--text-muted)' }}
                    aria-label="Delete event"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div
                className="flex items-center justify-between pt-2.5 border-t"
                style={{ borderColor: 'var(--border)' }}
              >
                <button
                  onClick={() => onToggleReminder(ev.id)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold"
                  style={{
                    color: ev.reminder ? '#10b981' : 'var(--text-muted)',
                  }}
                >
                  {ev.reminder ? (
                    <Bell className="w-3.5 h-3.5" />
                  ) : (
                    <BellOff className="w-3.5 h-3.5" />
                  )}
                  {ev.reminder ? 'Reminder on' : 'Reminder off'}
                </button>

                {ev.googleEventId ? (
                  <span
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold"
                    style={{
                      backgroundColor: 'rgba(16, 185, 129, 0.14)',
                      color: '#10b981',
                    }}
                  >
                    <Check className="w-3.5 h-3.5" />
                    Google Synced
                  </span>
                ) : (
                  <button
                    onClick={() => openGoogleCalendar(ev)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition active:scale-95"
                    style={{
                      backgroundColor: 'var(--primary-soft)',
                      color: 'var(--primary)',
                    }}
                  >
                    <CalendarPlus className="w-3.5 h-3.5" />
                    + Google Calendar
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Upcoming Events (Next 5 nearest across any month!) */}
      <div className="space-y-2.5">
        <div className="flex items-center gap-2 px-1">
          <h2 className="text-sm font-extrabold">Upcoming Events</h2>
          <span
            className="text-[11px] font-extrabold px-2 py-0.5 rounded-full"
            style={{
              backgroundColor: 'var(--primary-soft)',
              color: 'var(--primary)',
            }}
          >
            {upcomingEvents.length}
          </span>
        </div>

        {upcomingEvents.length === 0 ? (
          <div className="card-surface rounded-3xl p-4 text-center">
            <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
              No upcoming events scheduled yet.
            </p>
          </div>
        ) : (
          upcomingEvents.map((ev) => (
            <div key={ev.id} className="card-surface rounded-[26px] p-4 space-y-2.5">
              <div className="flex items-start gap-3">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: 'var(--primary-soft)',
                    color: 'var(--primary)',
                  }}
                >
                  {renderEventIcon(ev.category)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-sm font-extrabold truncate">{ev.title}</p>
                    <span
                      className="text-[10px] font-extrabold px-2 py-0.5 rounded-full shrink-0"
                      style={{
                        backgroundColor: 'var(--primary-soft)',
                        color: 'var(--primary)',
                      }}
                    >
                      {formatDayBadge(ev.date)}
                    </span>
                  </div>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                    {ev.date} · {ev.time}
                  </p>
                  {ev.location && (
                    <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                      {ev.location}
                    </p>
                  )}
                  {ev.notes && <p className="text-xs mt-1">{ev.notes}</p>}
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => openEditModal(ev)}
                    className="p-2 rounded-full transition active:scale-90"
                    style={{
                      backgroundColor: 'var(--primary-soft)',
                      color: 'var(--primary)',
                    }}
                    aria-label="Edit event"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => onDeleteEvent(ev.id)}
                    className="p-2 rounded-full opacity-55 hover:opacity-100"
                    style={{ color: 'var(--text-muted)' }}
                    aria-label="Delete event"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div
                className="flex items-center justify-between pt-2 border-t"
                style={{ borderColor: 'var(--border)' }}
              >
                <button
                  onClick={() => onToggleReminder(ev.id)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold"
                  style={{
                    color: ev.reminder ? '#10b981' : 'var(--text-muted)',
                  }}
                >
                  {ev.reminder ? (
                    <Bell className="w-3.5 h-3.5" />
                  ) : (
                    <BellOff className="w-3.5 h-3.5" />
                  )}
                  {ev.reminder ? 'Reminder on' : 'Reminder off'}
                </button>

                {ev.googleEventId ? (
                  <span
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold"
                    style={{
                      backgroundColor: 'rgba(16, 185, 129, 0.14)',
                      color: '#10b981',
                    }}
                  >
                    <Check className="w-3.5 h-3.5" />
                    Google Synced
                  </span>
                ) : (
                  <button
                    onClick={() => openGoogleCalendar(ev)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition active:scale-95"
                    style={{
                      backgroundColor: 'var(--primary-soft)',
                      color: 'var(--primary)',
                    }}
                  >
                    <CalendarPlus className="w-3.5 h-3.5" />
                    + Google Calendar
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* New Event Modal */}
      {showNew && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end justify-center p-4"
          onClick={() => setShowNew(false)}
        >
          <form
            onSubmit={handleCreate}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-[30px] p-5 space-y-3.5"
            style={{
              backgroundColor: 'var(--surface)',
              border: '1px solid var(--border)',
            }}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold">
                {editingId ? 'Edit Event' : 'New Event'}
              </h3>
              <button
                type="button"
                onClick={() => setShowNew(false)}
                className="p-2 rounded-full"
                style={{ backgroundColor: 'var(--surface-soft)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Event title (e.g. Clinic checkup)"
              className="w-full px-4 py-3 rounded-2xl text-sm font-medium outline-none"
              style={{
                backgroundColor: 'var(--surface-soft)',
                color: 'var(--text)',
              }}
            />
            <div className="grid grid-cols-2 gap-2.5">
              <DatePickerField
                value={date}
                onChange={setDate}
                className="px-3.5 py-2.5 rounded-2xl text-xs"
              />
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="px-3.5 py-2.5 rounded-2xl text-xs font-semibold outline-none"
                style={{
                  backgroundColor: 'var(--surface-soft)',
                  color: 'var(--text)',
                }}
              />
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              {(['kids', 'couple', 'home', 'car', 'other'] as EventCategory[]).map(
                (c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCategory(c)}
                    className="px-3 py-1.5 rounded-full text-xs font-bold capitalize"
                    style={{
                      backgroundColor:
                        category === c ? 'var(--primary-soft)' : 'var(--surface-soft)',
                      color:
                        category === c ? 'var(--primary)' : 'var(--text-muted)',
                    }}
                  >
                    {c}
                  </button>
                )
              )}
            </div>
            <input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Location (optional)"
              className="w-full px-4 py-2.5 rounded-2xl text-sm outline-none"
              style={{
                backgroundColor: 'var(--surface-soft)',
                color: 'var(--text)',
              }}
            />
            <input
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Notes (optional)"
              className="w-full px-4 py-2.5 rounded-2xl text-sm outline-none"
              style={{
                backgroundColor: 'var(--surface-soft)',
                color: 'var(--text)',
              }}
            />
            <button
              type="submit"
              className="w-full py-3 rounded-full text-sm font-extrabold"
              style={{
                backgroundColor: 'var(--primary)',
                color: 'var(--primary-text)',
              }}
            >
              {editingId ? 'Save Changes' : 'Save Event'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
