import { Router } from 'express';
import multer from 'multer';
import {
  execute,
  insertAndGet,
  isPostgres,
  queryAll,
  queryOne,
} from './db.js';
import { hasSupabaseStorage, saveUploadedFile } from './storage.js';

export const apiRouter = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 },
});

async function getAllSettings(): Promise<Record<string, string>> {
  const rows = await queryAll<{ key: string; value: string }>(
    'SELECT key, value FROM settings'
  );
  const out: Record<string, string> = {};
  for (const row of rows) {
    out[row.key] = row.value;
  }
  return out;
}

apiRouter.get('/health', (_req, res) => {
  res.json({
    ok: true,
    database: isPostgres ? 'postgresql' : 'sqlite',
    storage: hasSupabaseStorage ? 'supabase' : 'local',
    timestamp: new Date().toISOString(),
  });
});

// --- SETTINGS ---
apiRouter.get('/settings', async (_req, res, next) => {
  try {
    res.json(await getAllSettings());
  } catch (err) {
    next(err);
  }
});

apiRouter.put('/settings', async (req, res, next) => {
  try {
    const updates = req.body as Record<string, unknown>;
    if (!updates || typeof updates !== 'object') {
      res.status(400).json({ error: 'Invalid settings payload' });
      return;
    }
    for (const [k, v] of Object.entries(updates)) {
      if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') {
        await execute(
          'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value',
          [k, String(v)]
        );
      }
    }
    res.json(await getAllSettings());
  } catch (err) {
    next(err);
  }
});

// --- LOVE PULSES (KISSES / HUGS / HEARTBEATS) ---
apiRouter.get('/pulses', async (_req, res, next) => {
  try {
    const counts = await queryAll<{ pulse_type: string; cnt: number | string }>(
      'SELECT pulse_type, COUNT(*) as cnt FROM love_pulses GROUP BY pulse_type'
    );
    const recent = await queryAll(
      'SELECT * FROM love_pulses ORDER BY id DESC LIMIT 6'
    );
    const summary: Record<string, number> = { kiss: 0, hug: 0, heartbeat: 0 };
    for (const row of counts) {
      summary[row.pulse_type] = Number(row.cnt);
    }
    res.json({ summary, recent });
  } catch (err) {
    next(err);
  }
});

apiRouter.post('/pulses', async (req, res, next) => {
  try {
    const { sender = 'Achraf', pulse_type = 'kiss' } = req.body;
    const validType = ['kiss', 'hug', 'heartbeat'].includes(pulse_type) ? pulse_type : 'kiss';
    const now = new Date().toISOString();
    const created = await insertAndGet(
      'love_pulses',
      'INSERT INTO love_pulses (sender, pulse_type, created_at) VALUES (?, ?, ?)',
      [String(sender).trim(), validType, now]
    );
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

// --- DAILY MESSAGES ---
apiRouter.get('/daily-messages', async (_req, res, next) => {
  try {
    const rows = await queryAll(
      'SELECT * FROM daily_messages ORDER BY is_pinned DESC, id DESC'
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

apiRouter.post('/daily-messages', async (req, res, next) => {
  try {
    const { message, code_snippet = '', author = 'Achraf', is_pinned = false } = req.body;
    if (!message || typeof message !== 'string') {
      res.status(400).json({ error: 'Message is required' });
      return;
    }
    if (is_pinned) {
      await execute('UPDATE daily_messages SET is_pinned = 0');
    }
    const now = new Date().toISOString();
    const created = await insertAndGet(
      'daily_messages',
      'INSERT INTO daily_messages (message, code_snippet, author, is_pinned, created_at) VALUES (?, ?, ?, ?, ?)',
      [message.trim(), String(code_snippet).trim(), String(author).trim(), is_pinned ? 1 : 0, now]
    );
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

apiRouter.put('/daily-messages/:id/pin', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    await execute('UPDATE daily_messages SET is_pinned = 0');
    await execute('UPDATE daily_messages SET is_pinned = 1 WHERE id = ?', [id]);
    const updated = await queryOne('SELECT * FROM daily_messages WHERE id = ?', [id]);
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

apiRouter.delete('/daily-messages/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    await execute('DELETE FROM daily_messages WHERE id = ?', [id]);
    res.json({ deleted: id });
  } catch (err) {
    next(err);
  }
});

// --- PHOTOS ---
apiRouter.get('/photos', async (_req, res, next) => {
  try {
    const rows = await queryAll('SELECT * FROM photos ORDER BY taken_date DESC, id DESC');
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

apiRouter.post('/photos', async (req, res, next) => {
  try {
    const { title, caption, url, category = 'together', taken_date } = req.body;
    if (!title || !url) {
      res.status(400).json({ error: 'Title and URL are required' });
      return;
    }
    const validCat = ['maissa', 'achraf', 'together'].includes(category) ? category : 'together';
    const dateStr = taken_date || new Date().toISOString().slice(0, 10);
    const now = new Date().toISOString();
    const created = await insertAndGet(
      'photos',
      'INSERT INTO photos (title, caption, url, category, taken_date, created_at) VALUES (?, ?, ?, ?, ?, ?)',
      [title.trim(), (caption || '').trim(), url.trim(), validCat, dateStr, now]
    );
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

apiRouter.post('/upload/photo', upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'No photo file uploaded' });
      return;
    }
    const url = await saveUploadedFile(req.file);
    res.json({ url });
  } catch (err) {
    next(err);
  }
});

apiRouter.post('/upload/audio', upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'No audio file uploaded' });
      return;
    }
    const url = await saveUploadedFile(req.file);
    await execute(
      'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value',
      ['song_url', url]
    );
    res.json({ url });
  } catch (err) {
    next(err);
  }
});

apiRouter.delete('/photos/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    await execute('DELETE FROM photos WHERE id = ?', [id]);
    res.json({ deleted: id });
  } catch (err) {
    next(err);
  }
});

// --- TIMELINE ---
apiRouter.get('/timeline', async (_req, res, next) => {
  try {
    const rows = await queryAll('SELECT * FROM timeline_events ORDER BY event_date ASC, id ASC');
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

apiRouter.post('/timeline', async (req, res, next) => {
  try {
    const { title, event_date, location, description, icon = 'heart' } = req.body;
    if (!title || !event_date || !description) {
      res.status(400).json({ error: 'Title, date, and description are required' });
      return;
    }
    const now = new Date().toISOString();
    const created = await insertAndGet(
      'timeline_events',
      'INSERT INTO timeline_events (title, event_date, location, description, icon, created_at) VALUES (?, ?, ?, ?, ?, ?)',
      [
        title.trim(),
        event_date.trim(),
        (location || 'Morocco ↔ China').trim(),
        description.trim(),
        icon,
        now,
      ]
    );
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

apiRouter.delete('/timeline/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    await execute('DELETE FROM timeline_events WHERE id = ?', [id]);
    res.json({ deleted: id });
  } catch (err) {
    next(err);
  }
});

// --- DAILY LOVE NOTES ---
apiRouter.get('/love-notes', async (_req, res, next) => {
  try {
    const rows = await queryAll('SELECT * FROM love_notes ORDER BY day_number ASC');
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

apiRouter.post('/love-notes', async (req, res, next) => {
  try {
    const { day_number, title, content, mood = 'romantic' } = req.body;
    if (!title || !content) {
      res.status(400).json({ error: 'Title and content are required' });
      return;
    }
    const maxRow = await queryOne<{ maxday: number | string }>(
      'SELECT COALESCE(MAX(day_number), 0) as maxDay FROM love_notes'
    );
    const maxVal = Number((maxRow as Record<string, unknown>)?.maxDay ?? (maxRow as Record<string, unknown>)?.maxday ?? 0);
    const nextDay = day_number ? Number(day_number) : maxVal + 1;
    const now = new Date().toISOString();
    const created = await insertAndGet(
      'love_notes',
      'INSERT INTO love_notes (day_number, title, content, mood, opened, created_at) VALUES (?, ?, ?, ?, 0, ?)',
      [nextDay, title.trim(), content.trim(), mood, now]
    );
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

apiRouter.put('/love-notes/:id/open', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    await execute('UPDATE love_notes SET opened = 1 WHERE id = ?', [id]);
    const updated = await queryOne('SELECT * FROM love_notes WHERE id = ?', [id]);
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

apiRouter.delete('/love-notes/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    await execute('DELETE FROM love_notes WHERE id = ?', [id]);
    res.json({ deleted: id });
  } catch (err) {
    next(err);
  }
});

// --- CALENDAR EVENTS ---
apiRouter.get('/calendar-events', async (_req, res, next) => {
  try {
    const rows = await queryAll('SELECT * FROM calendar_events ORDER BY event_date ASC, id ASC');
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

apiRouter.post('/calendar-events', async (req, res, next) => {
  try {
    const { title, event_date, category = 'milestone', note = '' } = req.body;
    if (!title || !event_date) {
      res.status(400).json({ error: 'Title and date are required' });
      return;
    }
    const validCat = ['reunion', 'anniversary', 'call', 'milestone'].includes(category)
      ? category
      : 'milestone';
    const now = new Date().toISOString();
    const created = await insertAndGet(
      'calendar_events',
      'INSERT INTO calendar_events (title, event_date, category, note, created_at) VALUES (?, ?, ?, ?, ?)',
      [title.trim(), event_date.trim(), validCat, note.trim(), now]
    );
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

apiRouter.delete('/calendar-events/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    await execute('DELETE FROM calendar_events WHERE id = ?', [id]);
    res.json({ deleted: id });
  } catch (err) {
    next(err);
  }
});
