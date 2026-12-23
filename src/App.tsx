import { useCallback, useEffect, useRef, useState } from 'react';
import { Calendar, Camera, Globe2, Heart, MailOpen, Palette, Sparkles } from 'lucide-react';
import { api } from './api';
import type {
  AppSettings,
  CalendarEvent,
  DailyMessage,
  LoveNote,
  PhotoItem,
  PulsesResponse,
  TimelineEvent,
} from './types';
import { FloatingHearts } from './components/FloatingHearts';
import { MusicPlayer } from './components/MusicPlayer';
import { HeroCounter } from './components/HeroCounter';
import { LovePulseBar } from './components/LovePulseBar';
import { BurstOverlay, type BurstItem } from './components/BurstOverlay';
import { TimezoneWidget } from './components/TimezoneWidget';
import { ReunionCalendar } from './components/ReunionCalendar';
import { DailyNotesVault } from './components/DailyNotesVault';
import { TimelineSection } from './components/TimelineSection';
import { PhotoGallery } from './components/PhotoGallery';
import { ThemeSettingsModal } from './components/ThemeSettingsModal';

export function App() {
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [messages, setMessages] = useState<DailyMessage[]>([]);
  const [photos, setPhotos] = useState<PhotoItem[]>([]);
  const [timeline, setTimeline] = useState<TimelineEvent[]>([]);
  const [notes, setNotes] = useState<LoveNote[]>([]);
  const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>([]);
  const [pulses, setPulses] = useState<PulsesResponse>({
    summary: { kiss: 0, hug: 0, heartbeat: 0 },
    recent: [],
  });
  const [activeUser, setActiveUser] = useState<string>(() => {
    return localStorage.getItem('love_active_user') || 'Achraf';
  });
  const [bursts, setBursts] = useState<BurstItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showThemeModal, setShowThemeModal] = useState(false);
  const burstIdRef = useRef(0);

  const triggerBurst = useCallback((emoji: string, x: number, y: number) => {
    const newItems: BurstItem[] = Array.from({ length: 10 }, (_, idx) => {
      const id = ++burstIdRef.current;
      const angle = (Math.PI * 2 * idx) / 10 + (Math.random() - 0.5) * 0.4;
      const dist = 55 + Math.random() * 85;
      return {
        id,
        emoji,
        x,
        y,
        bx: `${Math.round(Math.cos(angle) * dist)}px`,
        by: `${Math.round(Math.sin(angle) * dist - 45)}px`,
        brot: `${Math.round((Math.random() - 0.5) * 50)}deg`,
      };
    });
    setBursts((prev) => [...prev, ...newItems]);
    window.setTimeout(() => {
      const ids = new Set(newItems.map((i) => i.id));
      setBursts((prev) => prev.filter((i) => !ids.has(i.id)));
    }, 1250);
  }, []);

  useEffect(() => {
    async function loadAll() {
      try {
        const [s, m, p, t, n, c, pl] = await Promise.all([
          api.getSettings(),
          api.getDailyMessages(),
          api.getPhotos(),
          api.getTimeline(),
          api.getLoveNotes(),
          api.getCalendarEvents(),
          api.getPulses(),
        ]);
        setSettings(s);
        setMessages(m);
        setPhotos(p);
        setTimeline(t);
        setNotes(n);
        setCalendarEvents(c);
        setPulses(pl);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load data');
      } finally {
        setLoading(false);
      }
    }
    void loadAll();
  }, []);

  useEffect(() => {
    if (settings?.theme) {
      document.documentElement.setAttribute('data-theme', settings.theme);
    }
  }, [settings?.theme]);

  const handleActiveUserChange = (name: string) => {
    setActiveUser(name);
    localStorage.setItem('love_active_user', name);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 p-6">
        <Heart className="w-10 h-10 animate-heartbeat fill-current" style={{ color: 'var(--accent)' }} />
        <p className="font-serif-romantic text-2xl font-semibold">
          Loading Achraf & Maissa’s Universe...
        </p>
      </div>
    );
  }

  if (error || !settings) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 p-6 text-center">
        <p className="text-lg font-semibold text-rose-600">Could not connect to database</p>
        <p className="text-sm opacity-75">{error}</p>
      </div>
    );
  }

  const heartsEnabled = settings.hearts_enabled === 'true';

  return (
    <div className="min-h-screen relative pb-24">
      <FloatingHearts enabled={heartsEnabled} density={settings.hearts_density} />
      <BurstOverlay items={bursts} />

      {/* Sticky Top Header */}
      <header className="sticky top-0 z-30 backdrop-blur-md border-b" style={{ background: 'var(--card-bg)', borderColor: 'var(--card-border)' }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <a href="#top" className="flex items-center gap-2 font-serif-romantic text-xl sm:text-2xl font-bold">
            <Heart className="w-5 h-5 fill-current" style={{ color: 'var(--accent)' }} />
            <span>
              {settings.partner1_name} & {settings.partner2_name}
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-5 text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
            <a href="#sync" className="hover:opacity-100 flex items-center gap-1.5">
              <Globe2 className="w-3.5 h-3.5" /> Time & Reunion
            </a>
            <a href="#notes" className="hover:opacity-100 flex items-center gap-1.5">
              <MailOpen className="w-3.5 h-3.5" /> Daily Notes
            </a>
            <a href="#photos" className="hover:opacity-100 flex items-center gap-1.5">
              <Camera className="w-3.5 h-3.5" /> Photos
            </a>
            <a href="#timeline" className="hover:opacity-100 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" /> Timeline
            </a>
          </nav>

          <button
            onClick={() => setShowThemeModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold cursor-pointer transition-transform active:scale-95"
            style={{ background: 'var(--accent-soft)', color: 'var(--accent-strong)' }}
          >
            <Palette className="w-3.5 h-3.5" />
            <span>Customize Theme</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main id="top" className="relative z-20 max-w-6xl mx-auto px-4 sm:px-6 pt-8 space-y-8">
        <HeroCounter
          settings={settings}
          messages={messages}
          onMessagesChange={setMessages}
        />

        <LovePulseBar
          settings={settings}
          pulses={pulses}
          activeUser={activeUser}
          onActiveUserChange={handleActiveUserChange}
          onPulsesChange={setPulses}
          onSettingsChange={setSettings}
          onBurst={triggerBurst}
        />

        <div id="sync" className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          <TimezoneWidget settings={settings} />
          <ReunionCalendar
            settings={settings}
            events={calendarEvents}
            onEventsChange={setCalendarEvents}
          />
        </div>

        <div id="notes">
          <DailyNotesVault
            settings={settings}
            notes={notes}
            onNotesChange={setNotes}
            onBurst={triggerBurst}
          />
        </div>

        <div id="photos">
          <PhotoGallery
            settings={settings}
            photos={photos}
            onPhotosChange={setPhotos}
          />
        </div>

        <div id="timeline">
          <TimelineSection
            events={timeline}
            onEventsChange={setTimeline}
          />
        </div>

        <footer className="text-center py-8 text-xs space-y-1" style={{ color: 'var(--text-secondary)' }}>
          <div className="inline-flex items-center gap-1.5 font-medium">
            <Sparkles className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
            <span>
              Made with infinite love by {settings.partner1_name} for {settings.partner2_name} — {settings.partner1_location} ↔ {settings.partner2_location}
            </span>
          </div>
        </footer>
      </main>

      <MusicPlayer settings={settings} onSettingsUpdated={setSettings} />

      {showThemeModal && (
        <ThemeSettingsModal
          settings={settings}
          onClose={() => setShowThemeModal(false)}
          onSaved={setSettings}
        />
      )}
    </div>
  );
}

export default App;
