import type {
  AppSettings,
  CalendarEvent,
  DailyMessage,
  LoveNote,
  LovePulse,
  PhotoItem,
  PulsesResponse,
  TimelineEvent,
} from './types';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: {
      ...(options?.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
    },
    ...options,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Request failed: ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  getSettings: () => request<AppSettings>('/api/settings'),
  updateSettings: (updates: Partial<AppSettings>) =>
    request<AppSettings>('/api/settings', {
      method: 'PUT',
      body: JSON.stringify(updates),
    }),

  getPulses: () => request<PulsesResponse>('/api/pulses'),
  sendPulse: (data: { sender: string; pulse_type: 'kiss' | 'hug' | 'heartbeat' }) =>
    request<LovePulse>('/api/pulses', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getDailyMessages: () => request<DailyMessage[]>('/api/daily-messages'),
  createDailyMessage: (data: {
    message: string;
    code_snippet?: string;
    author?: string;
    is_pinned?: boolean;
  }) =>
    request<DailyMessage>('/api/daily-messages', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  pinDailyMessage: (id: number) =>
    request<DailyMessage>(`/api/daily-messages/${id}/pin`, { method: 'PUT' }),
  deleteDailyMessage: (id: number) =>
    request<{ deleted: number }>(`/api/daily-messages/${id}`, { method: 'DELETE' }),

  getPhotos: () => request<PhotoItem[]>('/api/photos'),
  createPhoto: (data: {
    title: string;
    caption: string;
    url: string;
    category: 'maissa' | 'achraf' | 'together';
    taken_date: string;
  }) =>
    request<PhotoItem>('/api/photos', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  deletePhoto: (id: number) =>
    request<{ deleted: number }>(`/api/photos/${id}`, { method: 'DELETE' }),

  uploadPhoto: (file: File) => {
    const fd = new FormData();
    fd.append('file', file);
    return request<{ url: string }>('/api/upload/photo', { method: 'POST', body: fd });
  },

  uploadAudio: (file: File) => {
    const fd = new FormData();
    fd.append('file', file);
    return request<{ url: string }>('/api/upload/audio', { method: 'POST', body: fd });
  },

  getTimeline: () => request<TimelineEvent[]>('/api/timeline'),
  createTimelineEvent: (data: {
    title: string;
    event_date: string;
    location: string;
    description: string;
    icon: string;
  }) =>
    request<TimelineEvent>('/api/timeline', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  deleteTimelineEvent: (id: number) =>
    request<{ deleted: number }>(`/api/timeline/${id}`, { method: 'DELETE' }),

  getLoveNotes: () => request<LoveNote[]>('/api/love-notes'),
  createLoveNote: (data: {
    day_number?: number;
    title: string;
    content: string;
    mood?: string;
  }) =>
    request<LoveNote>('/api/love-notes', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  openLoveNote: (id: number) =>
    request<LoveNote>(`/api/love-notes/${id}/open`, { method: 'PUT' }),
  deleteLoveNote: (id: number) =>
    request<{ deleted: number }>(`/api/love-notes/${id}`, { method: 'DELETE' }),

  getCalendarEvents: () => request<CalendarEvent[]>('/api/calendar-events'),
  createCalendarEvent: (data: {
    title: string;
    event_date: string;
    category: 'reunion' | 'anniversary' | 'call' | 'milestone';
    note: string;
  }) =>
    request<CalendarEvent>('/api/calendar-events', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  deleteCalendarEvent: (id: number) =>
    request<{ deleted: number }>(`/api/calendar-events/${id}`, { method: 'DELETE' }),
};
