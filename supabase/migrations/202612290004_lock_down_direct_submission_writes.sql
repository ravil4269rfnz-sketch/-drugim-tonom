-- Tighten private submission writes.
-- All new submissions and consent records must pass through the validated RPC.
-- This closes direct-table-write paths that could bypass consent and the intake switch.

drop policy if exists "authors can create submissions" on public.submissions;
drop policy if exists "authors can edit own pending submissions" on public.submissions;
drop policy if exists "authors can record consent for own submissions" on public.submission_consents;

revoke insert, update on table public.submissions from anon, authenticated;
revoke insert, update on table public.submission_consents from anon, authenticated;

-- Authenticated members can still inspect only their own records via existing SELECT RLS policies.
grant select on table public.submissions to authenticated;
grant select on table public.submission_consents to authenticated;

-- The SECURITY DEFINER RPC remains the only client-facing write path.
revoke all on function public.submit_private_story(text,text,text,boolean,boolean) from public;
revoke all on function public.submit_private_story(text,text,text,boolean,boolean) from anon;
grant execute on function public.submit_private_story(text,text,text,boolean,boolean) to authenticated;
