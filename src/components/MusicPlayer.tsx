import { useEffect, useRef, useState } from 'react';
import { Music, Pause, Play, Upload, Volume2, VolumeX } from 'lucide-react';
import { api } from '../api';
import type { AppSettings } from '../types';

interface MusicPlayerProps {
  settings: AppSettings;
  onSettingsUpdated: (s: AppSettings) => void;
}

// Gentle romantic music-box melody frequencies (C major / A minor arpeggio)
const MELODY_NOTES = [
  523.25, 659.25, 783.99, 659.25,
  440.0, 523.25, 659.25, 523.25,
  349.23, 440.0, 523.25, 440.0,
  392.0, 493.88, 587.33, 493.88,
];

export function MusicPlayer({ settings, onSettingsUpdated }: MusicPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [muted, setMuted] = useState(false);
  const [uploading, setUploading] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<number | null>(null);
  const stepRef = useRef(0);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const hasCustomSong = Boolean(settings.song_url && settings.song_url.trim().length > 0);

  // Stop Web Audio synth
  const stopSynth = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  // Start Web Audio synth fallback
  const startSynth = () => {
    stopSynth();
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!ctxRef.current) {
      ctxRef.current = new AudioCtx();
    }
    if (ctxRef.current.state === 'suspended') {
      void ctxRef.current.resume();
    }

    const playNote = () => {
      const ctx = ctxRef.current;
      if (!ctx || muted) return;
      const freq = MELODY_NOTES[stepRef.current % MELODY_NOTES.length];
      stepRef.current += 1;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);

      const peak = Math.max(0.01, volume * 0.14);
      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(peak, ctx.currentTime + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.85);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.9);
    };

    playNote();
    timerRef.current = window.setInterval(playNote, 620);
  };

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = muted ? 0 : volume;
    }
  }, [volume, muted]);

  useEffect(() => {
    return () => {
      stopSynth();
      if (ctxRef.current) {
        void ctxRef.current.close();
      }
    };
  }, []);

  const togglePlay = async () => {
    if (isPlaying) {
      if (hasCustomSong && audioRef.current) {
        audioRef.current.pause();
      }
      stopSynth();
      setIsPlaying(false);
      return;
    }

    if (hasCustomSong && audioRef.current) {
      try {
        await audioRef.current.play();
        setIsPlaying(true);
      } catch {
        startSynth();
        setIsPlaying(true);
      }
    } else {
      startSynth();
      setIsPlaying(true);
    }
  };

  const handleUploadSong = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { url } = await api.uploadAudio(file);
      const cleanName = file.name.replace(/\.[^/.]+$/, '');
      const updated = await api.updateSettings({
        song_url: url,
        song_title: cleanName || 'Our Favorite Song',
      });
      onSettingsUpdated(updated);
      stopSynth();
      setIsPlaying(false);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-40 max-w-xs sm:max-w-sm">
      {hasCustomSong && (
        <audio ref={audioRef} src={settings.song_url} loop preload="auto" />
      )}
      <div className="love-card rounded-2xl px-4 py-3 flex items-center gap-3 shadow-xl">
        <button
          onClick={togglePlay}
          className="w-10 h-10 rounded-full flex items-center justify-center text-white shrink-0 transition-transform active:scale-95 cursor-pointer"
          style={{ background: 'var(--accent)' }}
          title={isPlaying ? 'Pause music' : 'Play our song'}
        >
          {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 text-xs font-semibold truncate">
            <Music className={`w-3.5 h-3.5 shrink-0 ${isPlaying ? 'animate-bounce' : ''}`} style={{ color: 'var(--accent)' }} />
            <span className="truncate">{settings.song_title}</span>
          </div>
          <p className="text-[11px] truncate" style={{ color: 'var(--text-secondary)' }}>
            {hasCustomSong ? settings.song_artist : 'Built-in Romantic Melody (upload MP3 anytime)'}
          </p>
        </div>

        <div className="hidden sm:flex items-center gap-1.5">
          <button
            onClick={() => setMuted((m) => !m)}
            className="p-1.5 rounded-lg hover:opacity-80 cursor-pointer"
            style={{ color: 'var(--text-secondary)' }}
            title={muted ? 'Unmute' : 'Mute'}
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={muted ? 0 : volume}
            onChange={(e) => {
              setMuted(false);
              setVolume(Number(e.target.value));
            }}
            className="w-14 accent-pink-500 cursor-pointer"
            aria-label="Music volume"
          />
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="audio/*"
          className="hidden"
          onChange={handleUploadSong}
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="p-1.5 rounded-lg transition-colors cursor-pointer"
          style={{ background: 'var(--accent-soft)', color: 'var(--accent-strong)' }}
          title="Upload your favorite MP3 song"
        >
          <Upload className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
