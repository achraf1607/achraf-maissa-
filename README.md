# Achraf & Maissa — Romantic App (Morocco ↔ China)

A full-stack romantic web application built with **React + TypeScript + Tailwind CSS**, **Express**, and **dual SQLite / PostgreSQL (Supabase)** support, pre-seeded with rich default data so everything works out of the box.

## Features
- **Live Kiss / Hug / Heartbeat Pulses & Mood Sync**: Tap *Send a Kiss*, *Send a Hug*, or *Thinking of You* for a burst of floating emojis saved to the shared database, plus one-tap live mood updates.
- **Days Together Counter & Special Daily Love Message**: Live days/hours/minutes/seconds counter + CS-flavored daily love messages.
- **Daily Love Notes Vault**: Unlock a new love note every day with a heart-burst reveal animation.
- **Morocco ↔ China Timezone Sync & Converter**: Live clocks for `Africa/Casablanca` and `Asia/Shanghai` plus an interactive call-time slider.
- **Reunion Countdown & Calendar**: Days left until you meet again + interactive monthly calendar.
- **Photo Gallery & Relationship Timeline**: Upload photos (stored permanently in Supabase Storage when deployed, or `uploads/` locally) and add milestones.
- **Background Music Player**: Built-in gentle Web Audio melody out of the box, or upload your favorite MP3 song.
- **Customizable Themes & Floating Pink Hearts**: *Sakura Pink*, *Midnight Lavender*, *Sunset Rose*, and *Matcha & Blush*.

---

## Run Locally (Zero Setup)
```bash
npm install
npm run dev
```
- Frontend: `http://localhost:5173`
- Backend: `http://localhost:3001` (auto-creates `data/love.db` and `uploads/`)

---

## Deploy 100% Free Forever & Get Your Permanent Link (`https://...`)
Using **Supabase (Free PostgreSQL + Free Storage)** + **Render (Free Web Service)** means your photos, songs, notes, and pulses are **never lost** even when the free server sleeps or redeploys, and both you and Maissa share the exact same live website.

### Step 1: Create a Free Supabase Project
1. Go to [supabase.com](https://supabase.com) and create a free project (e.g. `achraf-maissa`).
2. **Database URL**: Go to **Project Settings → Database → Connection string (URI)** (use the **Transaction pooler** or **Session pooler** URI so it works over IPv4, and replace `[YOUR-PASSWORD]` with your database password). Copy it as `DATABASE_URL`.
3. **Storage Keys**: Go to **Project Settings → API**:
   - Copy **Project URL** as `SUPABASE_URL`
   - Copy **`service_role` secret** key as `SUPABASE_SERVICE_ROLE_KEY`
   *(The app automatically creates the public `love-uploads` storage bucket on the first upload!)*

### Step 2: Push to GitHub & Deploy on Render (Free)
1. Push this folder to a **Private GitHub repository**.
2. Go to [render.com](https://render.com) → **New +** → **Web Service** → connect your GitHub repo.
3. Set:
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm run start`
4. Add **Environment Variables** in Render:
   - `NODE_ENV` = `production`
   - `DATABASE_URL` = *(your Supabase PostgreSQL URI)*
   - `SUPABASE_URL` = *(your Supabase Project URL)*
   - `SUPABASE_SERVICE_ROLE_KEY` = *(your Supabase service_role key)*
5. Click **Create Web Service**! Once live, Render gives you a permanent `https://...onrender.com` link to send directly to Maissa.
