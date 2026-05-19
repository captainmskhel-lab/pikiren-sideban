# Pikiren Sideban

Personal second brain for dr. miskhel. Built on the PARA method + Inbox.

> "Pikiren Sideban" — *second brain* (Karo).

A private, calm, premium-feeling capture-and-retrieve system. Not Notion. Not Trello. Not a SaaS dashboard. Just enough to remember, continue, and find your own thoughts.

## Stack

- Next.js 14 (App Router) + TypeScript
- Tailwind CSS
- Supabase (Postgres + Auth, magic link)
- Server Actions for mutations
- PWA-friendly manifest
- Vercel-ready

## Setup

### 1. Install

```bash
npm install
```

### 2. Supabase project

1. Create a Supabase project at https://supabase.com
2. Open the SQL editor and run `supabase/schema.sql`
3. In **Authentication → URL Configuration**:
   - Site URL: `https://pikiren-sideban.vercel.app` (and your Vercel URL in production)
   - Redirect URLs: include `https://pikiren-sideban.vercel.app/auth/callback` and `https://<your-vercel-domain>/auth/callback`

### 3. Env

Copy `.env.local.example` to `.env.local` and fill:

```env
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
NEXT_PUBLIC_SITE_URL=https://pikiren-sideban.vercel.app
```

### 4. Run

```bash
npm run dev
```

Open https://pikiren-sideban.vercel.app — you'll be redirected to `/login`. Enter your email, click the magic link in your inbox.

### 5. Deploy

Push to GitHub, import into Vercel, set the same env vars. Update `NEXT_PUBLIC_SITE_URL` and Supabase redirect URLs to the production domain.

## Data model

Single `items` table with `type` ∈ {`inbox`, `project`, `area`, `resource`, `archive`}.

| Field            | Purpose |
| ---------------- | ------- |
| `title`          | Short label |
| `content`        | Long-form notes / capture body |
| `status`         | Project-only: `active` / `paused` / `completed` |
| `next_action`    | "Lanjut Apa?" — where you left off |
| `external_url`   | Google Drive / web link (no file upload) |
| `is_kept`        | Inbox-only: protect from bulk clear |
| `previous_type`  | Set on archive so "Kembalikan" restores the right type |
| `created_at` / `updated_at` / `last_opened_at` | timestamps |

RLS: every row is scoped to `auth.uid()`.

## Features

- **Quick Capture** — autofocused textbox, Cmd/Ctrl+Enter, autosaves draft to localStorage, queues offline.
- **Inbox + Quick Move** — one-tap to Keep / Project / Area / Resource / Archive / Hapus.
- **Bersihkan Inbox** — confirmation modal, only deletes non-kept items.
- **Projects** — title, status, "Lanjut Apa?" note, description. Autosave (700ms debounce).
- **Areas / Resources / Archives** — simple, link-only Resources (no file upload).
- **Global Search** — across all types, includes archives.
- **Recently Active** — Home shows the 6 most recently updated items.
- **Simple Stats** — counts only; no charts.
- **Offline temporary capture** — captures queued in localStorage, flushed when online.
- **PWA manifest** — installable on iOS/Android.

## What it deliberately does NOT have

- No audio recording (use iOS keyboard dictation into the textbox instead).
- No file upload. Resources are external links (Google Drive, etc).
- No AI summaries, graph view, collaboration, gamification.
- No nested folders, no tags, no complex task management.

## File layout

```
app/
  (app)/              # Authenticated routes
    page.tsx          # Home
    inbox/
    projects/
      [id]/
    areas/
    resources/
    archives/
    search/
    layout.tsx        # Shell with sidebar + bottom nav
  auth/callback/      # Magic-link exchange
  login/              # Login page
  layout.tsx
  globals.css
components/           # Nav, QuickCapture, ItemRow, modals, etc.
lib/
  actions.ts          # All server actions
  supabase/           # client/server/middleware helpers
  types.ts
  utils.ts
middleware.ts         # Auth gate
supabase/schema.sql   # Run this in Supabase SQL editor
public/
  manifest.webmanifest
  icons/              # Drop icon-192.png and icon-512.png here
```

## Notes for dr. miskhel

- Use iPhone keyboard mic to dictate straight into Quick Capture. The app itself never records audio.
- For PDFs, guidelines, papers — keep them in a dedicated Google Drive folder and paste the share link as a Resource.
- "Lanjut Apa?" is the most important field for projects. One sentence: where you left off, what to do next.
