-- Locara Atlas — Schema (PRD §5)
-- All tables live in Supabase PostgreSQL. RLS enabled in 0002_rls.sql.

create extension if not exists "pgcrypto";

-- 5.1 organizations -----------------------------------------------------------
create table if not exists public.organizations (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  logo_url    text,
  created_at  timestamptz not null default now(),
  is_active   boolean not null default true
);

-- 5.2 users -------------------------------------------------------------------
-- id must match the Supabase Auth user id.
create table if not exists public.users (
  id              uuid primary key references auth.users (id) on delete cascade,
  organization_id uuid not null references public.organizations (id) on delete restrict,
  name            text not null,
  email           text unique not null,
  role            text not null check (role in ('admin', 'client')),
  created_at      timestamptz not null default now(),
  is_active       boolean not null default true
);
create index if not exists users_org_idx on public.users (organization_id);

-- 5.3 collections -------------------------------------------------------------
create table if not exists public.collections (
  id              uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  title           text not null,
  description     text,
  cover_image_url text,
  tags            text[] not null default '{}',
  is_published    boolean not null default false,
  created_at      timestamptz not null default now()
);
create index if not exists collections_org_idx on public.collections (organization_id);

-- 5.4 videos ------------------------------------------------------------------
create table if not exists public.videos (
  id               uuid primary key default gen_random_uuid(),
  collection_id    uuid not null references public.collections (id) on delete cascade,
  video_id         text not null,
  worker_id        text,
  task_type        text[] not null default '{}',
  normalized_tags  text[] not null default '{}',
  duration_minutes integer not null default 0,
  video_length     text,
  environment      text,
  recording_date   date,
  video_url        text not null,
  thumbnail_url    text,
  file_size        text,
  resolution       text,
  frame_rate       text,
  audio_quality    text,
  hands_visible    boolean not null default false,
  lighting_quality text,
  pii_check_status text,
  qa_status        text not null default 'Pending',
  created_at       timestamptz not null default now()
);
create index if not exists videos_collection_idx on public.videos (collection_id);

-- 5.5 dataset_requests --------------------------------------------------------
create table if not exists public.dataset_requests (
  id              uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  user_id         uuid not null references public.users (id) on delete cascade,
  task_type       text,
  environment     text,
  hours_needed    integer,
  deadline        date,
  notes           text,
  status          text not null default 'Submitted',
  created_at      timestamptz not null default now()
);
create index if not exists requests_org_idx on public.dataset_requests (organization_id);

-- 5.6 access_logs -------------------------------------------------------------
create table if not exists public.access_logs (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references public.users (id) on delete set null,
  action      text not null,
  resource_id text,
  created_at  timestamptz not null default now()
);
create index if not exists access_logs_user_idx on public.access_logs (user_id);

-- Helper: current user's organization_id (used by RLS policies). ---------------
create or replace function public.current_org_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select organization_id from public.users where id = auth.uid();
$$;

-- Helper: is the current user an admin? ---------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.users where id = auth.uid() and role = 'admin'
  );
$$;
