-- Author-controlled withdrawal with a dedicated audit trail.
-- Apply after migrations 001-005. No direct table update permission is restored.

create table if not exists public.submission_withdrawal_audit (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null references public.submissions(id) on delete cascade,
  author_id uuid not null references auth.users(id),
  previous_status text not null check (previous_status in ('pending','reviewing','approved','rejected')),
  new_status text not null default 'withdrawn' check (new_status = 'withdrawn'),
  created_at timestamptz not null default now()
);

alter table public.submission_withdrawal_audit enable row level security;

drop policy if exists "editorial team can read withdrawal audit" on public.submission_withdrawal_audit;
create policy "editorial team can read withdrawal audit"
  on public.submission_withdrawal_audit for select to authenticated
  using (public.is_editor_or_admin());

revoke all on table public.submission_withdrawal_audit from anon, authenticated;
grant select on table public.submission_withdrawal_audit to authenticated;

create or replace function public.author_withdraw_submission(p_submission_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_author_id uuid := auth.uid();
  v_old_status text;
begin
  if v_author_id is null then
    raise exception 'Authentication required';
  end if;

  select status into v_old_status
  from public.submissions
  where id = p_submission_id
    and author_id = v_author_id
  for update;

  if not found then
    raise exception 'Submission not found';
  end if;

  if v_old_status = 'withdrawn' then
    raise exception 'Submission is already withdrawn';
  end if;

  update public.submissions
  set status = 'withdrawn', updated_at = now()
  where id = p_submission_id
    and author_id = v_author_id;

  insert into public.submission_withdrawal_audit
    (submission_id, author_id, previous_status, new_status)
  values
    (p_submission_id, v_author_id, v_old_status, 'withdrawn');
end;
$$;

revoke all on function public.author_withdraw_submission(uuid) from public;
revoke all on function public.author_withdraw_submission(uuid) from anon;
grant execute on function public.author_withdraw_submission(uuid) to authenticated;
