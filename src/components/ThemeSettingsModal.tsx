import { useState } from 'react';
import { Palette, X } from 'lucide-react';
import { api } from '../api';
import type { AppSettings, HeartsDensity, ThemeId } from '../types';

interface ThemeSettingsModalProps {
  settings: AppSettings;
  onClose: () => void;
  onSaved: (settings: AppSettings) => void;
}

const THEMES: Array<{ id: ThemeId; name: string; swatch: string }> = [
  { id: 'sakura-pink', name: 'Sakura Pink', swatch: 'linear-gradient(135deg, #fbcfe8, #ec4899)' },
  { id: 'midnight-lavender', name: 'Midnight Lavender', swatch: 'linear-gradient(135deg, #2e1065, #db2777)' },
  { id: 'sunset-rose', name: 'Sunset Rose', swatch: 'linear-gradient(135deg, #fed7aa, #f43f5e)' },
  { id: 'matcha-cream', name: 'Matcha & Blush', swatch: 'linear-gradient(135deg, #bbf7d0, #f472b6)' },
];

export function ThemeSettingsModal({ settings, onClose, onSaved }: ThemeSettingsModalProps) {
  const [form, setForm] = useState<AppSettings>(settings);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await api.updateSettings(form);
      onSaved(updated);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="love-card rounded-3xl max-w-lg w-full p-6 sm:p-7 max-h-[90vh] overflow-y-auto space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Palette className="w-5 h-5" style={{ color: 'var(--accent)' }} />
            <h2 className="font-serif-romantic text-2xl font-bold">Customize Theme & Dates</h2>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-xl cursor-pointer" aria-label="Close">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Theme selector */}
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
              Color Theme
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              {THEMES.map((t) => {
                const active = form.theme === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setForm({ ...form, theme: t.id })}
                    className={`flex items-center gap-2.5 p-2.5 rounded-2xl border text-left text-xs font-semibold cursor-pointer ${
                      active ? 'ring-2 ring-pink-500' : ''
                    }`}
                    style={{ background: 'var(--input-bg)', borderColor: 'var(--card-border)' }}
                  >
                    <span className="w-6 h-6 rounded-full shrink-0" style={{ background: t.swatch }} />
                    <span>{t.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Floating Pink Hearts */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold block mb-1" style={{ color: 'var(--text-secondary)' }}>
                Floating Pink Hearts
              </label>
              <select
                value={form.hearts_enabled}
                onChange={(e) => setForm({ ...form, hearts_enabled: e.target.value })}
                className="love-input w-full rounded-xl px-3 py-2 text-sm"
              >
                <option value="true">Enabled 💗</option>
                <option value="false">Hidden</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1" style={{ color: 'var(--text-secondary)' }}>
                Hearts Density
              </label>
              <select
                value={form.hearts_density}
                onChange={(e) => setForm({ ...form, hearts_density: e.target.value as HeartsDensity })}
                className="love-input w-full rounded-xl px-3 py-2 text-sm"
              >
                <option value="gentle">Gentle</option>
                <option value="medium">Medium</option>
                <option value="shower">Heart Shower</option>
              </select>
            </div>
          </div>

          {/* Key dates */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold block mb-1" style={{ color: 'var(--text-secondary)' }}>
                Together Since
              </label>
              <input
                type="date"
                value={form.relationship_start_date}
                onChange={(e) => setForm({ ...form, relationship_start_date: e.target.value })}
                className="love-input w-full rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1" style={{ color: 'var(--text-secondary)' }}>
                Next Reunion Date
              </label>
              <input
                type="date"
                value={form.reunion_date}
                onChange={(e) => setForm({ ...form, reunion_date: e.target.value })}
                className="love-input w-full rounded-xl px-3 py-2 text-sm"
              />
            </div>
          </div>

          {/* Song metadata */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold block mb-1" style={{ color: 'var(--text-secondary)' }}>
                Favorite Song Title
              </label>
              <input
                type="text"
                value={form.song_title}
                onChange={(e) => setForm({ ...form, song_title: e.target.value })}
                className="love-input w-full rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1" style={{ color: 'var(--text-secondary)' }}>
                Song URL (optional MP3)
              </label>
              <input
                type="text"
                value={form.song_url}
                onChange={(e) => setForm({ ...form, song_url: e.target.value })}
                placeholder="Leave blank for built-in melody"
                className="love-input w-full rounded-xl px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
              style={{ color: 'var(--text-secondary)' }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer"
              style={{ background: 'var(--accent)' }}
            >
              {saving ? 'Saving...' : 'Save Preferences'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
