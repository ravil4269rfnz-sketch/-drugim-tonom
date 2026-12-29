-- Initial private data model for "Другим тоном".
-- Apply only after creating a Supabase project and reviewing this migration.
-- Public story publishing is intentionally not enabled by this schema.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  preferred_locale text not null default 'ru',
  created_at timestamptz not null default now()
);

create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references auth.users(id) on delete cascade,
  category text not null check (category in ('apology','gratitude','reconciliation','life_story','other')),
  title text not null check (char_length(title) between 1 and 180),
  body text not null check (char_length(body) between 1 and 20000),
  status text not null default 'pending' check (status in ('pending','reviewing','approved','rejected','withdrawn')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.submission_consents (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null references public.submissions(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  consent_type text not null check (consent_type in ('data_processing','text_publication','image_publication','voice_publication','contact_for_followup')),
  policy_version text not null,
  granted boolean not null,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.submissions enable row level security;
alter table public.submission_consents enable row level security;

create policy "profile owner can read own profile"
  on public.profiles for select to authenticated
  using (id = auth.uid());

create policy "profile owner can create own profile"
  on public.profiles for insert to authenticated
  with check (id = auth.uid());

create policy "profile owner can update own profile"
  on public.profiles for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

create policy "authors can create submissions"
  on public.submissions for insert to authenticated
  with check (author_id = auth.uid() and status = 'pending');

create policy "authors can read own submissions"
  on public.submissions for select to authenticated
  using (author_id = auth.uid());

create policy "authors can edit own pending submissions"
  on public.submissions for update to authenticated
  using (author_id = auth.uid() and status = 'pending')
  with check (author_id = auth.uid() and status in ('pending','withdrawn'));

create policy "authors can read own consent records"
  on public.submission_consents for select to authenticated
  using (user_id = auth.uid());

create policy "authors can record consent for own submissions"
  on public.submission_consents for insert to authenticated
  with check (
    user_id = auth.uid()
    and exists (
      select 1 from public.submissions s
      where s.id = submission_id and s.author_id = auth.uid()
    )
  );

-- Intentionally absent:
-- * anonymous/public read access to submissions;
-- * client-side approval or editorial status changes;
-- * public storage buckets;
-- * client-side role assignment.
-- Editorial access must be added through trusted server-side authorization
-- based on verified app_metadata claims, never user-editable profile fields.
