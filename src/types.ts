export type ThemeId =
  | 'sakura-pink'
  | 'midnight-lavender'
  | 'sunset-rose'
  | 'matcha-cream';

export type HeartsDensity = 'gentle' | 'medium' | 'shower';

export interface AppSettings {
  partner1_name: string;
  partner2_name: string;
  partner1_location: string;
  partner2_location: string;
  partner1_timezone: string;
  partner2_timezone: string;
  partner1_mood?: string;
  partner2_mood?: string;
  relationship_start_date: string;
  reunion_date: string;
  reunion_title: string;
  theme: ThemeId;
  hearts_enabled: string;
  hearts_density: HeartsDensity;
  song_title: string;
  song_artist: string;
  song_url: string;
  daily_note_start_date: string;
}

export interface DailyMessage {
  id: number;
  message: string;
  code_snippet: string;
  author: string;
  is_pinned: number;
  created_at: string;
}

export interface PhotoItem {
  id: number;
  title: string;
  caption: string;
  url: string;
  category: 'maissa' | 'achraf' | 'together';
  taken_date: string;
  created_at: string;
}

export interface TimelineEvent {
  id: number;
  title: string;
  event_date: string;
  location: string;
  description: string;
  icon: string;
  created_at: string;
}

export interface LoveNote {
  id: number;
  day_number: number;
  title: string;
  content: string;
  mood: string;
  opened: number;
  created_at: string;
}

export interface CalendarEvent {
  id: number;
  title: string;
  event_date: string;
  category: 'reunion' | 'anniversary' | 'call' | 'milestone';
  note: string;
  created_at: string;
}

export interface LovePulse {
  id: number;
  sender: string;
  pulse_type: 'kiss' | 'hug' | 'heartbeat';
  created_at: string;
}

export interface PulsesResponse {
  summary: {
    kiss: number;
    hug: number;
    heartbeat: number;
  };
  recent: LovePulse[];
}
