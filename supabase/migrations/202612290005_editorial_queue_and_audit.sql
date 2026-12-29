-- Editorial access is based only on trusted Supabase Auth app_metadata claims.
-- Never assign these claims from a client-editable profile field.
-- This migration adds a private editorial queue and an auditable status-change RPC.

create table if not exists public.submission_status_audit (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null references public.submissions(id) on delete cascade,
  changed_by uuid not null references auth.users(id),
  old_status text not null,
  new_status text not null check (new_status in ('reviewing','approved','rejected')),
  note text,
  created_at timestamptz not null default now()
);

alter table public.submission_status_audit enable row level security;

create or replace function public.is_editor_or_admin()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce(auth.jwt() -> 'app_metadata' ->> 'role' in ('editor','admin'), false);
$$;

drop policy if exists "editorial team can read submissions" on public.submissions;
create policy "editorial team can read submissions"
  on public.submissions for select to authenticated
  using (public.is_editor_or_admin());

drop policy if exists "editorial team can read submission consents" on public.submission_consents;
create policy "editorial team can read submission consents"
  on public.submission_consents for select to authenticated
  using (public.is_editor_or_admin());

drop policy if exists "editorial team can read status audit" on public.submission_status_audit;
create policy "editorial team can read status audit"
  on public.submission_status_audit for select to authenticated
  using (public.is_editor_or_admin());

create or replace function public.editor_update_submission_status(
  p_submission_id uuid,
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

  if p_new_status not in ('reviewing','approved','rejected') then
    raise exception 'Invalid editorial status';
  end if;

  select status into v_old_status
  from public.submissions
  where id = p_submission_id
  for update;

  if not found then
    raise exception 'Submission not found';
  end if;

  if v_old_status = 'withdrawn' then
    raise exception 'Withdrawn submissions cannot be reviewed';
  end if;

  if p_new_status = 'approved' and not exists (
    select 1
    from public.submission_consents c
    where c.submission_id = p_submission_id
      and c.consent_type = 'text_publication'
      and c.granted = true
  ) then
    raise exception 'Publication consent is required before editorial approval';
  end if;

  update public.submissions
  set status = p_new_status, updated_at = now()
  where id = p_submission_id;

  insert into public.submission_status_audit
    (submission_id, changed_by, old_status, new_status, note)
  values
    (p_submission_id, v_actor, v_old_status, p_new_status, nullif(left(btrim(coalesce(p_note,'')), 1000), ''));
end;
$$;

revoke all on function public.is_editor_or_admin() from public;
grant execute on function public.is_editor_or_admin() to authenticated;
revoke all on function public.editor_update_submission_status(uuid,text,text) from public;
revoke all on function public.editor_update_submission_status(uuid,text,text) from anon;
grant execute on function public.editor_update_submission_status(uuid,text,text) to authenticated;

-- Audit records are intentionally read-only for members; no direct client writes are granted.
revoke all on table public.submission_status_audit from anon, authenticated;
grant select on table public.submission_status_audit to authenticated;
