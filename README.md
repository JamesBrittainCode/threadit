# Threadit

A full-stack Reddit-style discussion platform built with:

- Next.js (App Router) + React + TypeScript
- Tailwind CSS
- Supabase (Auth, Postgres, RLS, Storage, Realtime)

## Features (v1)

- Auth: email/password, OAuth callback route ready (`/auth/callback`)
- Communities: create `t/{slug}`, join/leave, rules sidebar, mod rules editor
- Posts: create text + link posts, feeds (home/popular/community), infinite scroll
- Voting: post + comment upvote/downvote (prevents duplicates)
- Comments: nested threads, markdown, permalinks
- Search: communities, users, posts (Postgres full-text)
- Notifications: realtime bell + list; notifications on replies + `@mentions`
- Messaging: basic inbox + send by username

## Local development

### 1) Install deps

```bash
npm install
```

### 2) Create a Supabase project (local or hosted)

Option A — Local Supabase (recommended):

1. Install Supabase CLI
2. Run:

```bash
supabase start
supabase db reset
```

This repo includes migrations in `supabase/migrations/`.

Option B — Hosted Supabase:

1. Create a project in Supabase
2. Run migrations in the SQL editor (in order) from `supabase/migrations/`

### 3) Configure environment variables

Copy `.env.example` to `.env.local` and fill:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (required for seeding; never expose on the client)

### 4) Run the app

```bash
npm run dev
```

Open `http://localhost:3000`.

### 5) Seed demo data (optional)

```bash
npm run seed
```

Creates demo users, communities, posts, and comments.

Demo accounts:

- `alice@threadit.dev` / `password123`
- `bob@threadit.dev` / `password123`
- `carol@threadit.dev` / `password123`

## Supabase setup notes

### Auth

- Email/password is enabled by default.
- OAuth providers can be enabled in the Supabase dashboard. Ensure redirect URL includes:
  - `http://localhost:3000/auth/callback`
  - Your production callback: `https://<your-domain>/auth/callback`

### Storage buckets

Migrations create public buckets:

- `avatars`
- `banners`
- `post-images`

Write policies require object paths to start with the user id (e.g. `<uid>/file.png`).

### RLS

All tables have RLS enabled and policies defined in `supabase/migrations/20260511200000_init.sql`.

## TypeScript types

This repo includes a minimal `Database` type at `src/lib/supabase/database.types.ts`.

For fully generated types, run (requires Supabase CLI):

```bash
supabase gen types typescript --local > src/lib/supabase/database.types.ts
```

## Vercel deployment

1. Push this repo to GitHub.
2. Import the project in Vercel.
3. Add environment variables in Vercel project settings:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - (optional) `SUPABASE_SERVICE_ROLE_KEY` (only needed if you run seeding in CI)
4. Deploy.

## Design decisions (high level)

- **RLS-first**: client operations are allowed only through Supabase policies.
- **Route handlers for mutations**: voting/saving/joining/commenting are simple POST endpoints for clean optimistic UI.
- **Keyset pagination**: feeds paginate via `created_at`/`score`/`hot_rank` cursors.
- **Realtime notifications**: the bell subscribes to `postgres_changes` for the current user’s notifications.

