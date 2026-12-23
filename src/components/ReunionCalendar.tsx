import { useMemo, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, Plane, Plus, Trash2 } from 'lucide-react';
import { api } from '../api';
import type { AppSettings, CalendarEvent } from '../types';

interface ReunionCalendarProps {
  settings: AppSettings;
  events: CalendarEvent[];
  onEventsChange: (events: CalendarEvent[]) => void;
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export function ReunionCalendar({ settings, events, onEventsChange }: ReunionCalendarProps) {
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDate, setSelectedDate] = useState<string>(today.toISOString().slice(0, 10));
  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<'reunion' | 'anniversary' | 'call' | 'milestone'>('call');
  const [note, setNote] = useState('');

  // Days until reunion
  const reunionMs = new Date(`${settings.reunion_date}T00:00:00`).getTime();
  const todayMidnightMs = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
  const daysLeft = Math.max(0, Math.ceil((reunionMs - todayMidnightMs) / 86400000));

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();

  const eventMap = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>();
    for (const ev of events) {
      const list = map.get(ev.event_date) || [];
      list.push(ev);
      map.set(ev.event_date, list);
    }
    return map;
  }, [events]);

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

  const handleAddEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const created = await api.createCalendarEvent({
      title,
      event_date: selectedDate,
      category,
      note,
    });
    onEventsChange([...events, created].sort((a, b) => a.event_date.localeCompare(b.event_date)));
    setTitle('');
    setNote('');
    setShowAdd(false);
  };

  const handleDelete = async (id: number) => {
    await api.deleteCalendarEvent(id);
    onEventsChange(events.filter((ev) => ev.id !== id));
  };

  const selectedEvents = eventMap.get(selectedDate) || [];

  return (
    <section className="love-card rounded-3xl p-6 sm:p-7 space-y-5">
      {/* Reunion countdown banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b" style={{ borderColor: 'var(--card-border)' }}>
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--accent-strong)' }}>
            <Plane className="w-4 h-4" />
            <span>Reunion Countdown</span>
          </div>
          <h2 className="font-serif-romantic text-2xl sm:text-3xl font-bold mt-0.5">
            {settings.reunion_title}
          </h2>
          <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
            Target date: <span className="font-semibold">{settings.reunion_date}</span>
          </p>
        </div>

        <div
          className="rounded-2xl px-5 py-3 text-center border shrink-0"
          style={{ background: 'var(--accent-soft)', borderColor: 'var(--card-border)' }}
        >
          <div className="text-3xl font-bold tabular-nums" style={{ color: 'var(--accent-strong)' }}>
            {daysLeft}
          </div>
          <div className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
            {daysLeft === 1 ? 'Day Left' : 'Days Left'}
          </div>
        </div>
      </div>

      {/* Month header */}
      <div className="flex items-center justify-between">
        <button
          onClick={prevMonth}
          className="p-2 rounded-xl hover:opacity-80 cursor-pointer"
          style={{ background: 'var(--accent-soft)', color: 'var(--accent-strong)' }}
          aria-label="Previous month"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <div className="font-semibold text-base flex items-center gap-2">
          <CalendarDays className="w-4 h-4" style={{ color: 'var(--accent)' }} />
          <span>
            {MONTH_NAMES[viewMonth]} {viewYear}
          </span>
        </div>
        <button
          onClick={nextMonth}
          className="p-2 rounded-xl hover:opacity-80 cursor-pointer"
          style={{ background: 'var(--accent-soft)', color: 'var(--accent-strong)' }}
          aria-label="Next month"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-1.5 text-center text-xs">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
          <div key={d} className="font-semibold py-1" style={{ color: 'var(--text-secondary)' }}>
            {d}
          </div>
        ))}
        {Array.from({ length: firstWeekday }, (_, i) => (
          <div key={`empty-${i}`} />
        ))}
        {Array.from({ length: daysInMonth }, (_, idx) => {
          const day = idx + 1;
          const dateStr = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
          const isSelected = selectedDate === dateStr;
          const isReunion = dateStr === settings.reunion_date;
          const hasEvents = eventMap.has(dateStr);

          return (
            <button
              key={dateStr}
              onClick={() => setSelectedDate(dateStr)}
              className={`relative h-9 rounded-xl font-medium transition-all cursor-pointer flex items-center justify-center ${
                isSelected ? 'text-white font-bold shadow-md' : 'hover:opacity-80'
              }`}
              style={{
                background: isSelected
                  ? 'var(--accent)'
                  : isReunion
                  ? 'var(--badge-bg)'
                  : 'var(--input-bg)',
                border: isReunion ? '1.5px solid var(--accent)' : '1px solid var(--card-border)',
              }}
            >
              {day}
              {(hasEvents || isReunion) && (
                <span
                  className="absolute bottom-1 w-1.5 h-1.5 rounded-full"
                  style={{ background: isSelected ? '#fff' : 'var(--accent)' }}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Selected day events */}
      <div className="rounded-2xl p-4 border space-y-3" style={{ background: 'var(--input-bg)', borderColor: 'var(--card-border)' }}>
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
            Events on {selectedDate}
          </span>
          <button
            onClick={() => setShowAdd((s) => !s)}
            className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg cursor-pointer"
            style={{ background: 'var(--accent-soft)', color: 'var(--accent-strong)' }}
          >
            <Plus className="w-3.5 h-3.5" />
            Add Date
          </button>
        </div>

        {selectedDate === settings.reunion_date && (
          <div className="text-xs font-semibold px-3 py-2 rounded-xl" style={{ background: 'var(--badge-bg)', color: 'var(--badge-text)' }}>
            ✈️ Reunion Day! {settings.partner1_name} & {settings.partner2_name} finally meet again!
          </div>
        )}

        {selectedEvents.length === 0 && selectedDate !== settings.reunion_date ? (
          <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            No special events on this date yet. Click “Add Date” to plan a call or milestone!
          </p>
        ) : (
          <div className="space-y-2">
            {selectedEvents.map((ev) => (
              <div key={ev.id} className="flex items-start justify-between gap-2 text-sm p-2.5 rounded-xl border" style={{ borderColor: 'var(--card-border)' }}>
                <div>
                  <div className="font-semibold">{ev.title}</div>
                  {ev.note && (
                    <div className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                      {ev.note}
                    </div>
                  )}
                </div>
                <button
                  onClick={() => handleDelete(ev.id)}
                  className="p-1 rounded-lg opacity-60 hover:opacity-100 cursor-pointer"
                  title="Delete event"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        {showAdd && (
          <form onSubmit={handleAddEvent} className="space-y-2 pt-2 border-t" style={{ borderColor: 'var(--card-border)' }}>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Event title (e.g. Video Date Night)"
              className="love-input w-full rounded-xl px-3 py-2 text-xs"
              required
            />
            <div className="flex gap-2">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as CalendarEvent['category'])}
                className="love-input rounded-xl px-3 py-2 text-xs"
              >
                <option value="call">Video Call</option>
                <option value="anniversary">Anniversary</option>
                <option value="milestone">Milestone</option>
                <option value="reunion">Reunion</option>
              </select>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Sweet note..."
                className="love-input flex-1 rounded-xl px-3 py-2 text-xs"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowAdd(false)} className="text-xs px-3 py-1 cursor-pointer">
                Cancel
              </button>
              <button
                type="submit"
                className="text-xs font-semibold text-white px-3.5 py-1.5 rounded-xl cursor-pointer"
                style={{ background: 'var(--accent)' }}
              >
                Save Event
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
