import { useEffect, useState } from 'react';
import { Code2, Heart, Plus, RefreshCw, Sparkles } from 'lucide-react';
import { api } from '../api';
import type { AppSettings, DailyMessage } from '../types';

interface HeroCounterProps {
  settings: AppSettings;
  messages: DailyMessage[];
  onMessagesChange: (msgs: DailyMessage[]) => void;
}

export function HeroCounter({ settings, messages, onMessagesChange }: HeroCounterProps) {
  const [now, setNow] = useState(() => new Date());
  const [msgIndex, setMsgIndex] = useState(0);
  const [showAdd, setShowAdd] = useState(false);
  const [newMsg, setNewMsg] = useState('');
  const [newCode, setNewCode] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const startMs = new Date(`${settings.relationship_start_date}T00:00:00`).getTime();
  const diffMs = Math.max(0, now.getTime() - (Number.isNaN(startMs) ? now.getTime() : startMs));
  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const activeMessage = messages[msgIndex % Math.max(1, messages.length)];

  const handleAddMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMsg.trim()) return;
    setSaving(true);
    try {
      const created = await api.createDailyMessage({
        message: newMsg,
        code_snippet: newCode,
        author: settings.partner1_name,
        is_pinned: true,
      });
      onMessagesChange([created, ...messages]);
      setMsgIndex(0);
      setNewMsg('');
      setNewCode('');
      setShowAdd(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="love-card rounded-3xl p-6 sm:p-10 relative overflow-hidden">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
        {/* Left: Couple title & Days Together Counter */}
        <div className="space-y-4 flex-1">
          <div
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold"
            style={{ background: 'var(--badge-bg)', color: 'var(--badge-text)' }}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>
              {settings.partner1_location} ↔ {settings.partner2_location} • Computer Science Hearts
            </span>
          </div>

          <h1 className="font-serif-romantic text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight">
            {settings.partner1_name}{' '}
            <span className="inline-block animate-heartbeat" style={{ color: 'var(--accent)' }}>
              ♥
            </span>{' '}
            {settings.partner2_name}
          </h1>

          <p className="text-sm sm:text-base max-w-xl" style={{ color: 'var(--text-secondary)' }}>
            Every second since <span className="font-semibold">{settings.relationship_start_date}</span> has been my favorite chapter.
          </p>

          {/* Counter grid */}
          <div className="grid grid-cols-4 gap-2.5 sm:gap-4 max-w-lg pt-2">
            {[
              { label: 'Days', value: days },
              { label: 'Hours', value: hours },
              { label: 'Minutes', value: minutes },
              { label: 'Seconds', value: seconds },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-2xl p-3 sm:p-4 text-center border"
                style={{
                  background: 'var(--accent-soft)',
                  borderColor: 'var(--card-border)',
                }}
              >
                <div
                  className="text-2xl sm:text-3xl font-bold tabular-nums"
                  style={{ color: 'var(--accent-strong)' }}
                >
                  {item.value}
                </div>
                <div
                  className="text-[11px] sm:text-xs font-medium uppercase tracking-wider mt-0.5"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {item.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Special Daily Love Message */}
        <div
          className="flex-1 rounded-2xl p-5 sm:p-6 border flex flex-col justify-between gap-4"
          style={{
            background: 'var(--input-bg)',
            borderColor: 'var(--card-border)',
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--accent-strong)' }}>
              <Heart className="w-4 h-4 fill-current" />
              <span>Special Daily Love Message</span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setMsgIndex((i) => (i + 1) % Math.max(1, messages.length))}
                className="p-1.5 rounded-lg hover:opacity-80 cursor-pointer"
                style={{ background: 'var(--accent-soft)', color: 'var(--accent-strong)' }}
                title="Next love message"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setShowAdd((s) => !s)}
                className="p-1.5 rounded-lg hover:opacity-80 cursor-pointer"
                style={{ background: 'var(--accent-soft)', color: 'var(--accent-strong)' }}
                title="Write a new daily message"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {activeMessage ? (
            <div className="space-y-3">
              <p className="font-serif-romantic text-xl sm:text-2xl italic leading-relaxed">
                “{activeMessage.message}”
              </p>
              {activeMessage.code_snippet && (
                <div
                  className="font-mono-code text-xs px-3 py-2 rounded-xl flex items-center gap-2 overflow-x-auto"
                  style={{
                    background: 'var(--accent-soft)',
                    color: 'var(--accent-strong)',
                  }}
                >
                  <Code2 className="w-3.5 h-3.5 shrink-0" />
                  <span>{activeMessage.code_snippet}</span>
                </div>
              )}
              <div className="text-xs font-medium text-right" style={{ color: 'var(--text-secondary)' }}>
                — With all my love, {activeMessage.author}
              </div>
            </div>
          ) : null}

          {showAdd && (
            <form onSubmit={handleAddMessage} className="space-y-2.5 pt-3 border-t" style={{ borderColor: 'var(--card-border)' }}>
              <textarea
                rows={2}
                value={newMsg}
                onChange={(e) => setNewMsg(e.target.value)}
                placeholder={`Write a sweet message for ${settings.partner2_name}...`}
                className="love-input w-full rounded-xl px-3 py-2 text-sm"
                required
              />
              <input
                type="text"
                value={newCode}
                onChange={(e) => setNewCode(e.target.value)}
                placeholder="Optional CS love snippet (e.g. while(true) hug(Maissa);)"
                className="love-input w-full rounded-xl px-3 py-2 text-xs font-mono-code"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAdd(false)}
                  className="px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-1.5 rounded-xl text-xs font-semibold text-white cursor-pointer"
                  style={{ background: 'var(--accent)' }}
                >
                  {saving ? 'Saving...' : 'Pin Message'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
