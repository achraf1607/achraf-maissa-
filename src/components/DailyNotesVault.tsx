import { useState } from 'react';
import { Lock, MailOpen, Plus, Sparkles, Unlock } from 'lucide-react';
import { api } from '../api';
import type { AppSettings, LoveNote } from '../types';

interface DailyNotesVaultProps {
  settings: AppSettings;
  notes: LoveNote[];
  onNotesChange: (notes: LoveNote[]) => void;
  onBurst?: (emoji: string, x: number, y: number) => void;
}

export function DailyNotesVault({ settings, notes, onNotesChange, onBurst }: DailyNotesVaultProps) {
  const [selectedNote, setSelectedNote] = useState<LoveNote | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newMood, setNewMood] = useState('romantic');

  // Compute how many days are unlocked based on daily_note_start_date
  const startMs = new Date(`${settings.daily_note_start_date}T00:00:00`).getTime();
  const today = new Date();
  const todayMs = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
  const unlockedDays = Math.max(1, Math.floor((todayMs - startMs) / 86400000) + 1);

  const handleOpenNote = async (note: LoveNote, e: React.MouseEvent<HTMLButtonElement>) => {
    if (note.day_number > unlockedDays) return;
    const rect = e.currentTarget.getBoundingClientRect();
    onBurst?.('💖', rect.left + rect.width / 2, rect.top + rect.height / 2);
    setSelectedNote(note);
    if (!note.opened) {
      const updated = await api.openLoveNote(note.id);
      onNotesChange(notes.map((n) => (n.id === updated.id ? updated : n)));
      setSelectedNote(updated);
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;
    const created = await api.createLoveNote({
      title: newTitle,
      content: newContent,
      mood: newMood,
    });
    onNotesChange([...notes, created].sort((a, b) => a.day_number - b.day_number));
    setNewTitle('');
    setNewContent('');
    setShowAdd(false);
  };

  return (
    <section className="love-card rounded-3xl p-6 sm:p-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--accent-strong)' }}>
            <MailOpen className="w-4 h-4" />
            <span>Daily Love Notes Vault</span>
          </div>
          <h2 className="font-serif-romantic text-3xl sm:text-4xl font-bold mt-0.5">
            Unlock a New Love Note Every Day
          </h2>
          <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
            Day {unlockedDays} is unlocked today! Come back every morning for a fresh note from {settings.partner1_name}.
          </p>
        </div>

        <button
          onClick={() => setShowAdd((s) => !s)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl text-xs font-semibold text-white cursor-pointer transition-transform active:scale-95"
          style={{ background: 'var(--accent)' }}
        >
          <Plus className="w-4 h-4" />
          Add New Note
        </button>
      </div>

      {showAdd && (
        <form
          onSubmit={handleAddNote}
          className="rounded-2xl p-4 border space-y-3"
          style={{ background: 'var(--input-bg)', borderColor: 'var(--card-border)' }}
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder={`Day ${notes.length + 1}: Note title...`}
              className="love-input sm:col-span-2 rounded-xl px-3 py-2 text-sm"
              required
            />
            <select
              value={newMood}
              onChange={(e) => setNewMood(e.target.value)}
              className="love-input rounded-xl px-3 py-2 text-sm"
            >
              <option value="romantic">Romantic 💖</option>
              <option value="playful">Playful / CS 💻</option>
              <option value="warm">Warm ☀️</option>
              <option value="proud">Proud ✨</option>
            </select>
          </div>
          <textarea
            rows={3}
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            placeholder={`Write a love note for ${settings.partner2_name}...`}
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
              Save to Vault
            </button>
          </div>
        </form>
      )}

      {/* Selected note reader */}
      {selectedNote && (
        <div
          className="rounded-2xl p-6 border relative space-y-3"
          style={{ background: 'var(--input-bg)', borderColor: 'var(--accent)' }}
        >
          <div className="flex items-center justify-between gap-2">
            <span
              className="text-xs font-semibold px-3 py-1 rounded-full"
              style={{ background: 'var(--badge-bg)', color: 'var(--badge-text)' }}
            >
              Day {selectedNote.day_number} • {selectedNote.mood}
            </span>
            <button
              onClick={() => setSelectedNote(null)}
              className="text-xs font-medium cursor-pointer"
              style={{ color: 'var(--text-secondary)' }}
            >
              Close
            </button>
          </div>
          <h3 className="font-serif-romantic text-2xl font-bold">{selectedNote.title}</h3>
          <p className="text-sm sm:text-base leading-relaxed">{selectedNote.content}</p>
        </div>
      )}

      {/* Notes grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        {notes.map((note) => {
          const isUnlocked = note.day_number <= unlockedDays;
          const isToday = note.day_number === unlockedDays;
          const daysToWait = note.day_number - unlockedDays;

          return (
            <button
              key={note.id}
              onClick={(e) => handleOpenNote(note, e)}
              disabled={!isUnlocked}
              className={`rounded-2xl p-3.5 text-left border transition-all flex flex-col justify-between min-h-[108px] ${
                isUnlocked ? 'cursor-pointer hover:-translate-y-0.5 shadow-sm' : 'opacity-65 cursor-not-allowed'
              }`}
              style={{
                background: isToday
                  ? 'var(--accent-soft)'
                  : isUnlocked
                  ? 'var(--input-bg)'
                  : 'transparent',
                borderColor: isToday ? 'var(--accent)' : 'var(--card-border)',
              }}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold" style={{ color: 'var(--accent-strong)' }}>
                  Day {note.day_number}
                </span>
                {isUnlocked ? (
                  isToday && !note.opened ? (
                    <Sparkles className="w-4 h-4 animate-pulse" style={{ color: 'var(--accent)' }} />
                  ) : (
                    <Unlock className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                  )
                ) : (
                  <Lock className="w-3.5 h-3.5" style={{ color: 'var(--text-secondary)' }} />
                )}
              </div>

              <div className="mt-2">
                {isUnlocked ? (
                  <>
                    <div className="text-xs font-semibold line-clamp-2">{note.title.replace(/^Day \d+:\s*/, '')}</div>
                    <div className="text-[10px] mt-1" style={{ color: 'var(--text-secondary)' }}>
                      {isToday && !note.opened ? 'New today! Tap to open' : note.opened ? 'Opened ♥' : 'Tap to read'}
                    </div>
                  </>
                ) : (
                  <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                    Unlocks in {daysToWait} {daysToWait === 1 ? 'day' : 'days'}
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
