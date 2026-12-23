import { useState } from 'react';
import { HeartHandshake, Sparkles, UserCheck } from 'lucide-react';
import { api } from '../api';
import type { AppSettings, PulsesResponse } from '../types';

interface LovePulseBarProps {
  settings: AppSettings;
  pulses: PulsesResponse;
  activeUser: string;
  onActiveUserChange: (name: string) => void;
  onPulsesChange: (pulses: PulsesResponse) => void;
  onSettingsChange: (settings: AppSettings) => void;
  onBurst: (emoji: string, x: number, y: number) => void;
}

const MOOD_PRESETS = [
  'Missing you 🥺',
  'Studying CS 💻',
  'Coffee / Tea ☕',
  'Ready to Call 📞',
  'Happy & In Love 💖',
  'Sleepy 🌙',
];

export function LovePulseBar({
  settings,
  pulses,
  activeUser,
  onActiveUserChange,
  onPulsesChange,
  onSettingsChange,
  onBurst,
}: LovePulseBarProps) {
  const [sending, setSending] = useState<string | null>(null);

  const handleSendPulse = async (
    type: 'kiss' | 'hug' | 'heartbeat',
    emoji: string,
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    const rect = e.currentTarget.getBoundingClientRect();
    onBurst(emoji, rect.left + rect.width / 2, rect.top);
    setSending(type);
    try {
      const created = await api.sendPulse({ sender: activeUser, pulse_type: type });
      onPulsesChange({
        summary: {
          ...pulses.summary,
          [type]: (pulses.summary[type] || 0) + 1,
        },
        recent: [created, ...pulses.recent].slice(0, 6),
      });
    } finally {
      setSending(null);
    }
  };

  const handleMoodSelect = async (mood: string) => {
    const isPartner1 = activeUser === settings.partner1_name;
    const updated = await api.updateSettings(
      isPartner1 ? { partner1_mood: mood } : { partner2_mood: mood }
    );
    onSettingsChange(updated);
  };

  const latestPulse = pulses.recent[0];

  return (
    <section className="love-card rounded-3xl p-5 sm:p-6 space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Identity Switcher + Latest Activity */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider"
              style={{ color: 'var(--accent-strong)' }}
            >
              <HeartHandshake className="w-4 h-4" />
              <span>Live Connection</span>
            </span>

            <div
              className="inline-flex items-center gap-1 p-1 rounded-full border text-xs"
              style={{ background: 'var(--input-bg)', borderColor: 'var(--card-border)' }}
            >
              <UserCheck className="w-3.5 h-3.5 ml-1.5" style={{ color: 'var(--accent)' }} />
              {[settings.partner1_name, settings.partner2_name].map((name) => {
                const active = activeUser === name;
                return (
                  <button
                    key={name}
                    onClick={() => onActiveUserChange(name)}
                    className={`px-3 py-1 rounded-full font-semibold transition-all cursor-pointer ${
                      active ? 'text-white shadow-sm' : 'opacity-70 hover:opacity-100'
                    }`}
                    style={active ? { background: 'var(--accent)' } : undefined}
                  >
                    I’m {name}
                  </button>
                );
              })}
            </div>
          </div>

          {latestPulse && (
            <p className="text-xs sm:text-sm flex items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}>
              <Sparkles className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--accent)' }} />
              <span>
                Latest:{' '}
                <strong style={{ color: 'var(--text-primary)' }}>{latestPulse.sender}</strong> sent a{' '}
                {latestPulse.pulse_type === 'kiss'
                  ? 'sweet kiss 😘'
                  : latestPulse.pulse_type === 'hug'
                  ? 'warm hug 🤗'
                  : 'heartbeat 💗'}
              </span>
            </p>
          )}
        </div>

        {/* Interactive Kiss / Hug / Heartbeat Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          {[
            { type: 'kiss' as const, emoji: '😘', label: 'Send a Kiss', count: pulses.summary.kiss },
            { type: 'hug' as const, emoji: '🤗', label: 'Send a Hug', count: pulses.summary.hug },
            { type: 'heartbeat' as const, emoji: '💗', label: 'Thinking of You', count: pulses.summary.heartbeat },
          ].map((btn) => (
            <button
              key={btn.type}
              onClick={(e) => handleSendPulse(btn.type, btn.emoji, e)}
              disabled={sending === btn.type}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold border transition-all active:scale-90 hover:-translate-y-0.5 cursor-pointer shadow-sm"
              style={{
                background: 'var(--input-bg)',
                borderColor: 'var(--card-border)',
              }}
            >
              <span className="text-base">{btn.emoji}</span>
              <span>{btn.label}</span>
              <span
                className="px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums"
                style={{ background: 'var(--badge-bg)', color: 'var(--badge-text)' }}
              >
                {btn.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Shared Live Moods */}
      <div
        className="pt-4 border-t flex flex-col md:flex-row md:items-center justify-between gap-4"
        style={{ borderColor: 'var(--card-border)' }}
      >
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <div
            className="px-3.5 py-2 rounded-2xl border"
            style={{ background: 'var(--input-bg)', borderColor: 'var(--card-border)' }}
          >
            <span className="font-semibold">🇲🇦 {settings.partner1_name}:</span>{' '}
            <span>{settings.partner1_mood || 'Missing Maissa 🥺'}</span>
          </div>
          <div
            className="px-3.5 py-2 rounded-2xl border"
            style={{ background: 'var(--input-bg)', borderColor: 'var(--card-border)' }}
          >
            <span className="font-semibold">🇨🇳 {settings.partner2_name}:</span>{' '}
            <span>{settings.partner2_mood || 'Studying CS 💻'}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-semibold mr-1" style={{ color: 'var(--text-secondary)' }}>
            Update my mood:
          </span>
          {MOOD_PRESETS.map((mood) => (
            <button
              key={mood}
              onClick={() => handleMoodSelect(mood)}
              className="px-2.5 py-1 rounded-full text-[11px] font-medium transition-transform active:scale-95 hover:opacity-90 cursor-pointer"
              style={{ background: 'var(--accent-soft)', color: 'var(--accent-strong)' }}
            >
              {mood}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
