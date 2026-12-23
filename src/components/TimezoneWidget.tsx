import { useEffect, useState } from 'react';
import { Clock, Globe2, Moon, Sun, PhoneCall } from 'lucide-react';
import type { AppSettings } from '../types';

interface TimezoneWidgetProps {
  settings: AppSettings;
}

function formatInTz(date: Date, timeZone: string) {
  const time = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  }).format(date);

  const dayStr = new Intl.DateTimeFormat('en-US', {
    timeZone,
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(date);

  const hour24 = Number(
    new Intl.DateTimeFormat('en-US', {
      timeZone,
      hour: '2-digit',
      hour12: false,
    }).format(date)
  );

  return { time, dayStr, hour24 };
}

function getMoodLabel(hour: number): { label: string; isNight: boolean } {
  if (hour >= 6 && hour < 12) return { label: 'Morning sunshine ☀️', isNight: false };
  if (hour >= 12 && hour < 18) return { label: 'CS study & afternoon 💻', isNight: false };
  if (hour >= 18 && hour < 23) return { label: 'Evening & call time 💬', isNight: false };
  return { label: 'Sweet dreams / late night 🌙', isNight: true };
}

export function TimezoneWidget({ settings }: TimezoneWidgetProps) {
  const [now, setNow] = useState(() => new Date());
  // Converter offset in hours from current moment (-12 to +12) or custom Morocco hour
  const [moroccoHour, setMoroccoHour] = useState<number>(() => {
    const h = Number(
      new Intl.DateTimeFormat('en-US', {
        timeZone: settings.partner1_timezone,
        hour: '2-digit',
        hour12: false,
      }).format(new Date())
    );
    return Number.isNaN(h) ? 14 : h % 24;
  });

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const p1 = formatInTz(now, settings.partner1_timezone);
  const p2 = formatInTz(now, settings.partner2_timezone);
  const p1Mood = getMoodLabel(p1.hour24);
  const p2Mood = getMoodLabel(p2.hour24);

  // Calculate timezone offset difference in hours dynamically
  const getOffsetMinutes = (tz: string) => {
    const utcDate = new Date(now.toLocaleString('en-US', { timeZone: 'UTC' }));
    const tzDate = new Date(now.toLocaleString('en-US', { timeZone: tz }));
    return Math.round((tzDate.getTime() - utcDate.getTime()) / 60000);
  };

  const diffHours = Math.round(
    (getOffsetMinutes(settings.partner2_timezone) - getOffsetMinutes(settings.partner1_timezone)) / 60
  );

  // Interactive converter calculation
  const convertedChinaHour = ((moroccoHour + diffHours) % 24 + 24) % 24;
  const dayShift =
    moroccoHour + diffHours >= 24 ? ' (+1 day)' : moroccoHour + diffHours < 0 ? ' (-1 day)' : ' (Same day)';

  const formatHour12 = (h: number) => {
    const period = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 === 0 ? 12 : h % 12;
    return `${h12}:00 ${period}`;
  };

  const goodToCall =
    moroccoHour >= 8 && moroccoHour <= 23 && convertedChinaHour >= 8 && convertedChinaHour <= 23;

  return (
    <section className="love-card rounded-3xl p-6 sm:p-7 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--accent-strong)' }}>
            <Globe2 className="w-4 h-4" />
            <span>Live Timezone Sync</span>
          </div>
          <h2 className="font-serif-romantic text-2xl sm:text-3xl font-bold mt-0.5">
            {settings.partner1_location} ↔ {settings.partner2_location}
          </h2>
        </div>
        <span
          className="text-xs font-mono-code px-3 py-1.5 rounded-full font-medium"
          style={{ background: 'var(--badge-bg)', color: 'var(--badge-text)' }}
        >
          {diffHours >= 0 ? `+${diffHours}h` : `${diffHours}h`} difference
        </span>
      </div>

      {/* Live clocks */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-2xl p-4 border" style={{ background: 'var(--input-bg)', borderColor: 'var(--card-border)' }}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
              🇲🇦 {settings.partner1_name} • {settings.partner1_location}
            </span>
            {p1Mood.isNight ? <Moon className="w-4 h-4 text-indigo-400" /> : <Sun className="w-4 h-4 text-amber-500" />}
          </div>
          <div className="font-mono-code text-2xl sm:text-3xl font-bold mt-2 tabular-nums">
            {p1.time}
          </div>
          <div className="flex items-center justify-between mt-1.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
            <span>{p1.dayStr}</span>
            <span>{p1Mood.label}</span>
          </div>
        </div>

        <div className="rounded-2xl p-4 border" style={{ background: 'var(--input-bg)', borderColor: 'var(--card-border)' }}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
              🇨🇳 {settings.partner2_name} • {settings.partner2_location}
            </span>
            {p2Mood.isNight ? <Moon className="w-4 h-4 text-indigo-400" /> : <Sun className="w-4 h-4 text-amber-500" />}
          </div>
          <div className="font-mono-code text-2xl sm:text-3xl font-bold mt-2 tabular-nums">
            {p2.time}
          </div>
          <div className="flex items-center justify-between mt-1.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
            <span>{p2.dayStr}</span>
            <span>{p2Mood.label}</span>
          </div>
        </div>
      </div>

      {/* Interactive Timezone Converter */}
      <div className="rounded-2xl p-4 sm:p-5 border space-y-3" style={{ background: 'var(--accent-soft)', borderColor: 'var(--card-border)' }}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--accent-strong)' }}>
            <Clock className="w-4 h-4" />
            <span>Interactive Call-Time Converter</span>
          </div>
          {goodToCall && (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
              <PhoneCall className="w-3 h-3" />
              Great time to call!
            </span>
          )}
        </div>

        <input
          type="range"
          min={0}
          max={23}
          value={moroccoHour}
          onChange={(e) => setMoroccoHour(Number(e.target.value))}
          className="w-full accent-pink-500 cursor-pointer"
          aria-label="Slide Morocco hour to check China local time"
        />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm">
          <div>
            When it’s{' '}
            <span className="font-mono-code font-bold" style={{ color: 'var(--accent-strong)' }}>
              {formatHour12(moroccoHour)}
            </span>{' '}
            for {settings.partner1_name} ({settings.partner1_location})
          </div>
          <div className="font-medium">
            → It’s{' '}
            <span className="font-mono-code font-bold" style={{ color: 'var(--accent-strong)' }}>
              {formatHour12(convertedChinaHour)}
            </span>
            <span className="text-xs ml-1" style={{ color: 'var(--text-secondary)' }}>
              {dayShift} for {settings.partner2_name} ({settings.partner2_location})
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
