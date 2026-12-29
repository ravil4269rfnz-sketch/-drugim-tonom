-- Private story submission RPC. Apply after migrations 001 and 002.
-- Inserts the story and its separate consent records in one database transaction.
-- Intake is hard-disabled by default and can only be enabled by a trusted database operator.

create table if not exists public.platform_settings (
  setting_key text primary key,
  enabled boolean not null default false,
  updated_at timestamptz not null default now()
);

insert into public.platform_settings (setting_key, enabled)
values ('story_intake_enabled', false)
on conflict (setting_key) do nothing;

alter table public.platform_settings enable row level security;

create or replace function public.submit_private_story(
  p_category text,
  p_title text,
  p_body text,
  p_data_processing_consent boolean,
  p_text_publication_consent boolean
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_submission_id uuid;
  v_intake_enabled boolean := false;
begin
  select enabled into v_intake_enabled
  from public.platform_settings
  where setting_key = 'story_intake_enabled';

  if coalesce(v_intake_enabled, false) is not true then
    raise exception 'Story intake is currently closed';
  end if;
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  if p_data_processing_consent is distinct from true then
    raise exception 'Data processing consent is required';
  end if;

  if p_category not in ('apology','gratitude','reconciliation','life_story','other') then
    raise exception 'Invalid category';
  end if;

  if p_title is null or char_length(btrim(p_title)) not between 1 and 180 then
    raise exception 'Title must contain 1 to 180 characters';
  end if;

  if p_body is null or char_length(btrim(p_body)) not between 1 and 20000 then
    raise exception 'Story must contain 1 to 20000 characters';
  end if;

  insert into public.submissions (author_id, category, title, body, status)
  values (v_user_id, p_category, btrim(p_title), btrim(p_body), 'pending')
  returning id into v_submission_id;

  insert into public.submission_consents
    (submission_id, user_id, consent_type, policy_version, granted)
  values
    (v_submission_id, v_user_id, 'data_processing', 'draft-2026-12-29', true),
    (v_submission_id, v_user_id, 'text_publication', 'draft-2026-12-29', coalesce(p_text_publication_consent, false));

  return v_submission_id;
end;
$$;

revoke all on function public.submit_private_story(text,text,text,boolean,boolean) from public;
grant execute on function public.submit_private_story(text,text,text,boolean,boolean) to authenticated;
