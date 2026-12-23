import { useState } from 'react';
import {
  Cake,
  Calendar,
  Code2,
  Globe2,
  Heart,
  MapPin,
  Plane,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { api } from '../api';
import type { TimelineEvent } from '../types';

interface TimelineSectionProps {
  events: TimelineEvent[];
  onEventsChange: (events: TimelineEvent[]) => void;
}

function renderIcon(icon: string) {
  switch (icon) {
    case 'sparkles':
      return <Sparkles className="w-4 h-4" />;
    case 'code':
      return <Code2 className="w-4 h-4" />;
    case 'cake':
      return <Cake className="w-4 h-4" />;
    case 'plane':
      return <Plane className="w-4 h-4" />;
    case 'globe':
      return <Globe2 className="w-4 h-4" />;
    case 'calendar':
      return <Calendar className="w-4 h-4" />;
    default:
      return <Heart className="w-4 h-4 fill-current" />;
  }
}

export function TimelineSection({ events, onEventsChange }: TimelineSectionProps) {
  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState('');
  const [eventDate, setEventDate] = useState(new Date().toISOString().slice(0, 10));
  const [location, setLocation] = useState('Morocco ↔ China');
  const [description, setDescription] = useState('');
  const [icon, setIcon] = useState('heart');

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    const created = await api.createTimelineEvent({
      title,
      event_date: eventDate,
      location,
      description,
      icon,
    });
    const next = [...events, created].sort((a, b) => a.event_date.localeCompare(b.event_date));
    onEventsChange(next);
    setTitle('');
    setDescription('');
    setShowAdd(false);
  };

  const handleDelete = async (id: number) => {
    await api.deleteTimelineEvent(id);
    onEventsChange(events.filter((ev) => ev.id !== id));
  };

  return (
    <section className="love-card rounded-3xl p-6 sm:p-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--accent-strong)' }}>
            <Heart className="w-4 h-4 fill-current" />
            <span>Our Story</span>
          </div>
          <h2 className="font-serif-romantic text-3xl sm:text-4xl font-bold mt-0.5">
            Relationship Timeline
          </h2>
        </div>

        <button
          onClick={() => setShowAdd((s) => !s)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl text-xs font-semibold text-white cursor-pointer"
          style={{ background: 'var(--accent)' }}
        >
          <Plus className="w-4 h-4" />
          Add Milestone
        </button>
      </div>

      {showAdd && (
        <form
          onSubmit={handleAdd}
          className="rounded-2xl p-4 border space-y-3"
          style={{ background: 'var(--input-bg)', borderColor: 'var(--card-border)' }}
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Milestone title..."
              className="love-input rounded-xl px-3 py-2 text-sm"
              required
            />
            <input
              type="date"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className="love-input rounded-xl px-3 py-2 text-sm"
              required
            />
            <div className="flex gap-2">
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Location"
                className="love-input flex-1 rounded-xl px-3 py-2 text-sm"
              />
              <select
                value={icon}
                onChange={(e) => setIcon(e.target.value)}
                className="love-input rounded-xl px-2 py-2 text-sm"
              >
                <option value="heart">♥ Heart</option>
                <option value="sparkles">✨ Sparkles</option>
                <option value="code">💻 Code</option>
                <option value="plane">✈️ Flight</option>
                <option value="cake">🎂 Anniversary</option>
                <option value="globe">🌍 Global</option>
              </select>
            </div>
          </div>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Tell the story of this moment..."
            className="love-input w-full rounded-xl px-3 py-2 text-sm"
            required
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowAdd(false)} className="text-xs px-3 py-1.5 cursor-pointer">
              Cancel
            </button>
            <button
              type="submit"
              className="text-xs font-semibold text-white px-4 py-1.5 rounded-xl cursor-pointer"
              style={{ background: 'var(--accent)' }}
            >
              Save Milestone
            </button>
          </div>
        </form>
      )}

      <div className="relative pl-6 sm:pl-8 space-y-5 before:content-[''] before:absolute before:left-2.5 sm:before:left-3.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-pink-300/60">
        {events.map((ev) => (
          <div key={ev.id} className="relative group">
            <span
              className="absolute -left-6 sm:-left-8 top-1 w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center text-white shadow-md"
              style={{ background: 'var(--accent)' }}
            >
              {renderIcon(ev.icon)}
            </span>

            <div
              className="rounded-2xl p-4 sm:p-5 border transition-all hover:shadow-md"
              style={{ background: 'var(--input-bg)', borderColor: 'var(--card-border)' }}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                    <span
                      className="px-2.5 py-0.5 rounded-full font-semibold"
                      style={{ background: 'var(--badge-bg)', color: 'var(--badge-text)' }}
                    >
                      {ev.event_date}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {ev.location}
                    </span>
                  </div>
                  <h3 className="font-serif-romantic text-xl sm:text-2xl font-bold mt-1.5">
                    {ev.title}
                  </h3>
                </div>

                <button
                  onClick={() => handleDelete(ev.id)}
                  className="p-1.5 rounded-lg opacity-40 group-hover:opacity-100 transition-opacity cursor-pointer"
                  title="Remove milestone"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <p className="text-sm mt-2 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {ev.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
