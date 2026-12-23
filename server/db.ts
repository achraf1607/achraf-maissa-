import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { Pool } from 'pg';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const UPLOADS_DIR = path.resolve(process.cwd(), 'uploads');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

export const isPostgres = Boolean(process.env.DATABASE_URL);

let pgPool: Pool | null = null;
let sqliteDb: DatabaseSync | null = null;

if (isPostgres) {
  pgPool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.DATABASE_SSL === 'false' ? false : { rejectUnauthorized: false },
  });
} else {
  sqliteDb = new DatabaseSync(path.join(DATA_DIR, 'love.db'));
  sqliteDb.exec('PRAGMA journal_mode = WAL;');
  sqliteDb.exec('PRAGMA foreign_keys = ON;');
}

function toPgParams(sql: string): string {
  let idx = 0;
  return sql.replace(/\?/g, () => `$${++idx}`);
}

export async function queryAll<T = Record<string, unknown>>(
  sql: string,
  params: Array<string | number> = []
): Promise<T[]> {
  if (pgPool) {
    const res = await pgPool.query(toPgParams(sql), params);
    return res.rows as T[];
  }
  return sqliteDb!.prepare(sql).all(...params) as T[];
}

export async function queryOne<T = Record<string, unknown>>(
  sql: string,
  params: Array<string | number> = []
): Promise<T | undefined> {
  if (pgPool) {
    const res = await pgPool.query(toPgParams(sql), params);
    return res.rows[0] as T | undefined;
  }
  return sqliteDb!.prepare(sql).get(...params) as T | undefined;
}

export async function execute(
  sql: string,
  params: Array<string | number> = []
): Promise<void> {
  if (pgPool) {
    await pgPool.query(toPgParams(sql), params);
    return;
  }
  sqliteDb!.prepare(sql).run(...params);
}

export async function insertAndGet<T = Record<string, unknown>>(
  table: string,
  sql: string,
  params: Array<string | number> = []
): Promise<T> {
  if (pgPool) {
    const res = await pgPool.query(`${toPgParams(sql)} RETURNING *`, params);
    return res.rows[0] as T;
  }
  const result = sqliteDb!.prepare(sql).run(...params);
  return sqliteDb!
    .prepare(`SELECT * FROM ${table} WHERE id = ?`)
    .get(Number(result.lastInsertRowid)) as T;
}

export async function initDatabase(): Promise<void> {
  if (pgPool) {
    await pgPool.query(`
      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS daily_messages (
        id SERIAL PRIMARY KEY,
        message TEXT NOT NULL,
        code_snippet TEXT DEFAULT '',
        author TEXT NOT NULL DEFAULT 'Achraf',
        is_pinned INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS photos (
        id SERIAL PRIMARY KEY,
        title TEXT NOT NULL,
        caption TEXT NOT NULL,
        url TEXT NOT NULL,
        category TEXT NOT NULL CHECK(category IN ('maissa', 'achraf', 'together')),
        taken_date TEXT NOT NULL,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS timeline_events (
        id SERIAL PRIMARY KEY,
        title TEXT NOT NULL,
        event_date TEXT NOT NULL,
        location TEXT NOT NULL,
        description TEXT NOT NULL,
        icon TEXT NOT NULL DEFAULT 'heart',
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS love_notes (
        id SERIAL PRIMARY KEY,
        day_number INTEGER NOT NULL UNIQUE,
        title TEXT NOT NULL,
        content TEXT NOT NULL,
        mood TEXT NOT NULL DEFAULT 'romantic',
        opened INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS calendar_events (
        id SERIAL PRIMARY KEY,
        title TEXT NOT NULL,
        event_date TEXT NOT NULL,
        category TEXT NOT NULL CHECK(category IN ('reunion', 'anniversary', 'call', 'milestone')),
        note TEXT NOT NULL DEFAULT '',
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS love_pulses (
        id SERIAL PRIMARY KEY,
        sender TEXT NOT NULL,
        pulse_type TEXT NOT NULL CHECK(pulse_type IN ('kiss', 'hug', 'heartbeat')),
        created_at TEXT NOT NULL
      );
    `);
  } else {
    sqliteDb!.exec(`
      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS daily_messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        message TEXT NOT NULL,
        code_snippet TEXT DEFAULT '',
        author TEXT NOT NULL DEFAULT 'Achraf',
        is_pinned INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS photos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        caption TEXT NOT NULL,
        url TEXT NOT NULL,
        category TEXT NOT NULL CHECK(category IN ('maissa', 'achraf', 'together')),
        taken_date TEXT NOT NULL,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS timeline_events (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        event_date TEXT NOT NULL,
        location TEXT NOT NULL,
        description TEXT NOT NULL,
        icon TEXT NOT NULL DEFAULT 'heart',
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS love_notes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        day_number INTEGER NOT NULL UNIQUE,
        title TEXT NOT NULL,
        content TEXT NOT NULL,
        mood TEXT NOT NULL DEFAULT 'romantic',
        opened INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS calendar_events (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        event_date TEXT NOT NULL,
        category TEXT NOT NULL CHECK(category IN ('reunion', 'anniversary', 'call', 'milestone')),
        note TEXT NOT NULL DEFAULT '',
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS love_pulses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        sender TEXT NOT NULL,
        pulse_type TEXT NOT NULL CHECK(pulse_type IN ('kiss', 'hug', 'heartbeat')),
        created_at TEXT NOT NULL
      );
    `);
  }

  await seedIfEmpty();
}

async function seedIfEmpty(): Promise<void> {
  const now = new Date().toISOString();

  const defaultSettings: Record<string, string> = {
    partner1_name: 'Achraf',
    partner2_name: 'Maissa',
    partner1_location: 'Morocco',
    partner2_location: 'China',
    partner1_timezone: 'Africa/Casablanca',
    partner2_timezone: 'Asia/Shanghai',
    partner1_mood: 'Missing Maissa 🥺',
    partner2_mood: 'Studying CS 💻',
    relationship_start_date: '2024-09-14',
    reunion_date: '2027-06-20',
    reunion_title: 'When Maissa & Achraf Meet Again',
    theme: 'sakura-pink',
    hearts_enabled: 'true',
    hearts_density: 'medium',
    song_title: 'Our Melody — Always & Forever',
    song_artist: 'Achraf & Maissa',
    song_url: '',
    daily_note_start_date: '2026-12-16',
  };

  for (const [k, v] of Object.entries(defaultSettings)) {
    await execute(
      'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT (key) DO NOTHING',
      [k, v]
    );
  }

  const msgRow = await queryOne<{ cnt: number | string }>('SELECT COUNT(*) as cnt FROM daily_messages');
  if (Number(msgRow?.cnt ?? 0) === 0) {
    const messages = [
      [
        'No matter how many timezones separate Morocco and China, my heart always runs on your local time, Maissa.',
        'while (alive) { love(Maissa); }',
        'Achraf',
        1,
      ],
      [
        'You are my favorite notification in the morning and the sweetest thought before I fall asleep.',
        'if (distance > 0) missYou(Infinity);',
        'Achraf',
        0,
      ],
      [
        'Two computer science hearts, one shared repository of memories that never has a merge conflict.',
        'git commit -m "Forever yours, Maissa"',
        'Achraf',
        0,
      ],
      [
        'Every algorithm has a complexity, but loving you is O(1) — effortless, constant, and instantaneous.',
        'const love = (you) => Promise.resolve("forever");',
        'Achraf',
        0,
      ],
      [
        'Study hard in China, my brilliant girl. I am cheering for every line of code you write and every dream you chase.',
        'assert(maissa.brilliance === Number.MAX_SAFE_INTEGER);',
        'Achraf',
        0,
      ],
      [
        'Even 7,500 kilometers away, looking at the same moon makes me feel like you are right next to me.',
        'syncTimezones("Africa/Casablanca", "Asia/Shanghai");',
        'Achraf',
        0,
      ],
      [
        'Every day that passes is one day closer to holding your hand again without a screen between us.',
        'daysUntilReunion--; // getting closer!',
        'Achraf',
        0,
      ],
    ] as const;
    for (const [message, code_snippet, author, is_pinned] of messages) {
      await execute(
        'INSERT INTO daily_messages (message, code_snippet, author, is_pinned, created_at) VALUES (?, ?, ?, ?, ?)',
        [message, code_snippet, author, is_pinned, now]
      );
    }
  }

  const photoRow = await queryOne<{ cnt: number | string }>('SELECT COUNT(*) as cnt FROM photos');
  if (Number(photoRow?.cnt ?? 0) === 0) {
    const photos = [
      [
        'Maissa — My Sunshine in China',
        'Your smile lights up every video call, even across 7 hours of time difference.',
        '/images/maissa-portrait.svg',
        'maissa',
        '2026-10-12',
      ],
      [
        'Late Night Coding & Tea',
        'Maissa conquering computer science algorithms in her study corner.',
        '/images/maissa-study.svg',
        'maissa',
        '2026-11-03',
      ],
      [
        'Achraf — Thinking of You from Morocco',
        'Counting down the days under the Moroccan sunset until you are back in my arms.',
        '/images/achraf-portrait.svg',
        'achraf',
        '2026-10-20',
      ],
      [
        'Debugging Together at Midnight',
        'Achraf with coffee, dual monitors, and your photo always on the desk.',
        '/images/achraf-code.svg',
        'achraf',
        '2026-11-18',
      ],
      [
        'Morocco ↔ China: One Heart',
        'Two cities, two timezones, one unbreakable connection.',
        '/images/together-bridge.svg',
        'together',
        '2026-09-14',
      ],
      [
        'Our Favorite Cherry Blossom Promise',
        'A promise that every spring and summer will bring us closer together.',
        '/images/together-sakura.svg',
        'together',
        '2026-12-01',
      ],
    ] as const;
    for (const [title, caption, url, category, taken_date] of photos) {
      await execute(
        'INSERT INTO photos (title, caption, url, category, taken_date, created_at) VALUES (?, ?, ?, ?, ?, ?)',
        [title, caption, url, category, taken_date, now]
      );
    }
  }

  const timelineRow = await queryOne<{ cnt: number | string }>('SELECT COUNT(*) as cnt FROM timeline_events');
  if (Number(timelineRow?.cnt ?? 0) === 0) {
    const events = [
      [
        'First "Hello, World!"',
        '2024-05-10',
        'CS Lecture Hall, Morocco',
        'The day our paths crossed between lectures and shared notes. Neither of us knew we had just met our favorite person forever.',
        'sparkles',
      ],
      [
        'Our First Pair-Programming Date',
        '2024-07-02',
        'Favorite Campus Café',
        'Hours spent talking about code, dreams, and life over iced coffee — forgetting to even check the clock.',
        'code',
      ],
      [
        'Officially Us',
        '2024-09-14',
        'Morocco',
        'The best day of my life: when we decided to write our story together as Achraf & Maissa.',
        'heart',
      ],
      [
        'One Year of Endless Laughs',
        '2025-09-14',
        'Morocco',
        '365 days of memories, inside jokes, late-night calls, and supporting each other through every exam.',
        'cake',
      ],
      [
        'Maissa Flies to China',
        '2026-09-01',
        'Morocco → China',
        'So proud of you chasing your computer science dreams in China. Distance only proved how strong our love really is.',
        'plane',
      ],
      [
        'Bridging 7 Timezones Every Day',
        '2026-12-23',
        'Casablanca ↔ Shanghai',
        'Good morning texts from China meeting late-night study sessions in Morocco — always synced in heart.',
        'globe',
      ],
      [
        'Our Big Reunion',
        '2027-06-20',
        'Together Again',
        'The day the countdown hits zero and I finally get to hug you in person again.',
        'calendar',
      ],
    ] as const;
    for (const [title, event_date, location, description, icon] of events) {
      await execute(
        'INSERT INTO timeline_events (title, event_date, location, description, icon, created_at) VALUES (?, ?, ?, ?, ?, ?)',
        [title, event_date, location, description, icon, now]
      );
    }
  }

  const notesRow = await queryOne<{ cnt: number | string }>('SELECT COUNT(*) as cnt FROM love_notes');
  if (Number(notesRow?.cnt ?? 0) === 0) {
    const notes = [
      [1, 'Day 1: Why You Are My Home', 'Maissa, before you, home was just a place on a map. Now, home is wherever you are — even if that is thousands of miles away in China.', 'warm', 1],
      [2, 'Day 2: My Favorite CS Partner', 'People talk about finding the right framework, but I found the right person. You make every hard problem feel solvable just by being on call with me.', 'playful', 1],
      [3, 'Day 3: Your Laugh', 'I have memorized the exact sound of your laugh over voice messages. Whenever my day gets heavy, I replay one and everything feels lighter.', 'sweet', 1],
      [4, 'Day 4: Proud of You', 'Moving to another country to study computer science takes so much courage. I admire your strength, your mind, and your kind heart every single day.', 'proud', 1],
      [5, 'Day 5: Across the Clock', 'Even when you are eating dinner and I am just starting my afternoon, knowing we exist under the same sky is my favorite comfort.', 'romantic', 1],
      [6, 'Day 6: Little Things I Miss', 'I miss walking next to you, stealing glances while you focus, and sharing snacks after class. Soon we will do all of that again.', 'nostalgic', 1],
      [7, 'Day 7: Always Rooted in Love', 'If our love were a binary tree, every single node would point right back to you. Thank you for choosing me every day.', 'playful', 1],
      [8, 'Day 8: Today’s Surprise Note', 'I built this whole website just for you, Maissa! Every heart floating on this screen is a tiny reminder of how deeply Achraf loves you.', 'romantic', 0],
      [9, 'Day 9: Morning Sunshine', 'Good morning to the prettiest girl in China! Drink some water, smile, and remember you are loved beyond measure.', 'warm', 0],
      [10, 'Day 10: No Distance Too Far', '7,500 km is just a number. What we have is infinite.', 'romantic', 0],
      [11, 'Day 11: My Future With You', 'I cannot wait for the day when "goodnight" means turning off the lamp beside you instead of hanging up a call.', 'sweet', 0],
      [12, 'Day 12: Keep Shining', 'Whenever a bug or exam feels tough, remember you have a personal cheerleader in Morocco who believes in you 1000%.', 'proud', 0],
      [13, 'Day 13: Date Night Promise', 'I owe you the longest walk, the best dinner, and a thousand hugs when we reunite.', 'playful', 0],
      [14, 'Day 14: Two Weeks of Notes', 'Two weeks of daily notes, and I still have a million more reasons why I adore you.', 'romantic', 0],
    ] as const;
    for (const [day_number, title, content, mood, opened] of notes) {
      await execute(
        'INSERT INTO love_notes (day_number, title, content, mood, opened, created_at) VALUES (?, ?, ?, ?, ?, ?)',
        [day_number, title, content, mood, opened, now]
      );
    }
  }

  const calRow = await queryOne<{ cnt: number | string }>('SELECT COUNT(*) as cnt FROM calendar_events');
  if (Number(calRow?.cnt ?? 0) === 0) {
    const calEvents = [
      ['Website Surprise Launch!', '2026-12-23', 'milestone', 'Achraf surprises Maissa with our romantic website.'],
      ['Movie Night Over Video Call', '2026-12-27', 'call', 'Popcorn in Morocco & snacks in China — synchronized play!'],
      ['New Year Countdown Together', '2026-12-31', 'call', 'Celebrating 2027 across timezones together.'],
      ['Monthly Anniversary', '2027-01-14', 'anniversary', 'Another month stronger together!'],
      ['Valentine’s Day Date', '2027-02-14', 'anniversary', 'Special virtual dinner & love letters.'],
      ['Maissa & Achraf Reunion Day!', '2027-06-20', 'reunion', 'Finally together again — no more screens between us!'],
    ] as const;
    for (const [title, event_date, category, note] of calEvents) {
      await execute(
        'INSERT INTO calendar_events (title, event_date, category, note, created_at) VALUES (?, ?, ?, ?, ?)',
        [title, event_date, category, note, now]
      );
    }
  }

  const pulseRow = await queryOne<{ cnt: number | string }>('SELECT COUNT(*) as cnt FROM love_pulses');
  if (Number(pulseRow?.cnt ?? 0) === 0) {
    await execute(
      'INSERT INTO love_pulses (sender, pulse_type, created_at) VALUES (?, ?, ?)',
      ['Achraf', 'kiss', now]
    );
    await execute(
      'INSERT INTO love_pulses (sender, pulse_type, created_at) VALUES (?, ?, ?)',
      ['Achraf', 'hug', now]
    );
    await execute(
      'INSERT INTO love_pulses (sender, pulse_type, created_at) VALUES (?, ?, ?)',
      ['Maissa', 'heartbeat', now]
    );
  }
}
