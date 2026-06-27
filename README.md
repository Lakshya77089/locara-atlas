# Locara Atlas

Private, invitation-only portal for delivering curated egocentric household video
datasets to enterprise clients. Built to the MVP PRD (v1.0).

**🔗 Live demo:** https://locara.lakshyasharma.me

Sign in with either demo account (**any password works**):

| Role   | Email                   | Lands on      |
| ------ | ----------------------- | ------------- |
| Client | `client@demo.locara.ai` | Client portal |
| Admin  | `admin@demo.locara.ai`  | Admin panel   |

> The live demo runs in **demo mode** (built-in dataset, no backend required).

> **Next.js note:** scaffolded on Next.js 16 (App Router, React 19) rather than the
> PRD's Next 15 — the App Router paradigm is identical and 16 is the current stable.

## Quick start (demo mode)

No backend required — runs against the 12 real seed records with a demo login.

```bash
npm install
npm run dev          # http://localhost:3000
```

Sign in with either demo account (any password):

| Role   | Email                   | Lands on      |
| ------ | ----------------------- | ------------- |
| Client | `client@demo.locara.ai` | Client portal |
| Admin  | `admin@demo.locara.ai`  | Admin (stub)  |

## Switching to Supabase

Set both env vars (see `.env.local.example`) and the app moves entirely onto
Supabase — auth, queries, and row-level security:

```
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
```

Then provision the database (SQL Editor or `supabase db`):

1. `supabase/migrations/0001_schema.sql` — 6 tables + helper functions (PRD §5)
2. `supabase/migrations/0002_rls.sql` — row-level security policies (PRD §6)
3. Create the two auth users, then `supabase/seed.sql` — org, collection, 12 videos (PRD §10)

Real S3/R2 `video_url`s replace the placeholder sample clips in `seed.sql`.

## Architecture

- **Data layer** (`src/lib/data/`) — single source that serves Supabase queries when
  credentials exist, otherwise typed mock data. UI is identical in both modes.
- **Auth** (`src/lib/auth.ts`, `src/lib/actions/auth.ts`) — session via Supabase Auth
  or a demo cookie; role-based redirect; layout-level route protection.
- **Design system** (`src/app/globals.css`, `src/components/ui/`) — dark theme tokens
  (PRD §11), shadcn-style primitives, Inter + JetBrains Mono.

## Pages (PRD §7)

| Route               | Description                                                       |
| ------------------- | ----------------------------------------------------------------- |
| `/login`            | Glassmorphism login, show/hide password, role redirect            |
| `/dashboard`        | 4 animated metric cards, 3 charts, recent activity, quick links   |
| `/collections`      | Netflix-style collection grid                                     |
| `/collections/[id]` | Hero banner + stats + scoped explorer                            |
| `/explorer`         | Search (debounced) + 9 filters + sort + grid/list + pagination    |
| `/videos/[id]`      | Custom player, activity timeline, metadata panel, related videos  |
| `/requests`         | Request form (pre-fillable) + history                             |
| `/settings`         | Account & organization details                                    |

## Admin panel (PRD §7.6, §8.2)

Admin accounts land on `/admin` with a dedicated sidebar and full CRUD:

| Route                  | Description                                                       |
| ---------------------- | ----------------------------------------------------------------- |
| `/admin`               | Operational overview + latest requests                            |
| `/admin/organizations` | Create / edit / activate-deactivate client companies              |
| `/admin/users`         | Create users, assign org + role, activate-deactivate              |
| `/admin/collections`   | Create / edit, publish toggle, **assign videos**, delete          |
| `/admin/videos`        | Add / edit (full §5.4 schema) / delete, auto-normalized tags      |
| `/admin/requests`      | Update request status + internal notes                            |
| `/admin/analytics`     | Platform-wide dataset & demand charts                             |

All mutations run through guarded server actions and are reflected in the client
portal immediately (a shared store in demo mode, Supabase tables in prod). A second
demo org (RIME Robotics) is seeded so multi-tenant scoping is visible.
