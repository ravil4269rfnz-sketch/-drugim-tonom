-- Safety reports, private user blocks, and audited moderation.
-- Apply after migrations 001-006. This does not open story intake or public publishing.

create table if not exists public.user_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references auth.users(id) on delete cascade,
  subject_type text not null check (subject_type in ('story','account','platform','other')),
  subject_reference text check (subject_reference is null or char_length(subject_reference) <= 300),
  reason text not null check (reason in ('harassment','threats','privacy','impersonation','misinformation','unsafe_content','other')),
  details text not null check (char_length(details) between 10 and 4000),
  status text not null default 'pending' check (status in ('pending','reviewing','resolved','dismissed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.user_blocks (
  blocker_id uuid not null references auth.users(id) on delete cascade,
  blocked_user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_user_id),
  check (blocker_id <> blocked_user_id)
);

create table if not exists public.user_report_audit (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.user_reports(id) on delete cascade,
  changed_by uuid not null references auth.users(id),
  old_status text not null,
  new_status text not null check (new_status in ('reviewing','resolved','dismissed')),
  note text,
  created_at timestamptz not null default now()
);

alter table public.user_reports enable row level security;
alter table public.user_blocks enable row level security;
alter table public.user_report_audit enable row level security;

drop policy if exists "authors can read own reports" on public.user_reports;
create policy "authors can read own reports"
  on public.user_reports for select to authenticated
  using (reporter_id = auth.uid());

drop policy if exists "editors can read reports" on public.user_reports;
create policy "editors can read reports"
  on public.user_reports for select to authenticated
  using (public.is_editor_or_admin());

drop policy if exists "users can read own blocks" on public.user_blocks;
create policy "users can read own blocks"
  on public.user_blocks for select to authenticated
  using (blocker_id = auth.uid());

drop policy if exists "editors can read report audit" on public.user_report_audit;
create policy "editors can read report audit"
  on public.user_report_audit for select to authenticated
  using (public.is_editor_or_admin());

revoke all on table public.user_reports from anon, authenticated;
revoke all on table public.user_blocks from anon, authenticated;
revoke all on table public.user_report_audit from anon, authenticated;
grant select on table public.user_reports to authenticated;
grant select on table public.user_blocks to authenticated;
grant select on table public.user_report_audit to authenticated;

create or replace function public.submit_safety_report(
  p_subject_type text,
  p_subject_reference text,
  p_reason text,
  p_details text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_reporter uuid := auth.uid();
  v_report_id uuid;
begin
  if v_reporter is null then raise exception 'Authentication required'; end if;
  if p_subject_type not in ('story','account','platform','other') then raise exception 'Invalid subject type'; end if;
  if p_reason not in ('harassment','threats','privacy','impersonation','misinformation','unsafe_content','other') then raise exception 'Invalid report reason'; end if;
  if char_length(btrim(coalesce(p_details,''))) < 10 or char_length(p_details) > 4000 then raise exception 'Report details must be between 10 and 4000 characters'; end if;
  if char_length(coalesce(p_subject_reference,'')) > 300 then raise exception 'Reference is too long'; end if;

  -- Serialize report submissions per member to enforce a simple abuse limit.
  perform pg_advisory_xact_lock(hashtextextended(v_reporter::text, 0));
  if (select count(*) from public.user_reports r where r.reporter_id = v_reporter and r.created_at > now() - interval '1 hour') >= 5 then
    raise exception 'Report rate limit reached';
  end if;

  insert into public.user_reports(reporter_id,subject_type,subject_reference,reason,details)
  values (v_reporter,p_subject_type,nullif(btrim(p_subject_reference),''),p_reason,btrim(p_details))
  returning id into v_report_id;

  return v_report_id;
end;
$$;

create or replace function public.block_user(p_blocked_user_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare v_blocker uuid := auth.uid();
begin
  if v_blocker is null then raise exception 'Authentication required'; end if;
  if p_blocked_user_id is null or p_blocked_user_id = v_blocker then raise exception 'Invalid account'; end if;
  if not exists (select 1 from auth.users where id = p_blocked_user_id) then raise exception 'Account not found'; end if;
  insert into public.user_blocks(blocker_id,blocked_user_id)
  values (v_blocker,p_blocked_user_id)
  on conflict do nothing;
end;
$$;

create or replace function public.unblock_user(p_blocked_user_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare v_blocker uuid := auth.uid();
begin
  if v_blocker is null then raise exception 'Authentication required'; end if;
  delete from public.user_blocks
  where blocker_id = v_blocker and blocked_user_id = p_blocked_user_id;
end;
$$;

create or replace function public.editor_update_report_status(
  p_report_id uuid,
  p_new_status text,
  p_note text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor uuid := auth.uid();
  v_old_status text;
begin
  if v_actor is null or not coalesce(auth.jwt() -> 'app_metadata' ->> 'role' in ('editor','admin'), false) then
    raise exception 'Editorial access required';
  end if;
  if p_new_status not in ('reviewing','resolved','dismissed') then raise exception 'Invalid report status'; end if;

  select status into v_old_status from public.user_reports where id = p_report_id for update;
  if not found then raise exception 'Report not found'; end if;

  update public.user_reports set status = p_new_status, updated_at = now() where id = p_report_id;
  insert into public.user_report_audit(report_id,changed_by,old_status,new_status,note)
  values (p_report_id,v_actor,v_old_status,p_new_status,nullif(left(btrim(coalesce(p_note,'')),1000),''));
end;
$$;

revoke all on function public.submit_safety_report(text,text,text,text) from public, anon;
grant execute on function public.submit_safety_report(text,text,text,text) to authenticated;
revoke all on function public.block_user(uuid) from public, anon;
grant execute on function public.block_user(uuid) to authenticated;
revoke all on function public.unblock_user(uuid) from public, anon;
grant execute on function public.unblock_user(uuid) to authenticated;
revoke all on function public.editor_update_report_status(uuid,text,text) from public, anon;
grant execute on function public.editor_update_report_status(uuid,text,text) to authenticated;
