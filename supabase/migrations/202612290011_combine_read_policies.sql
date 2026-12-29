-- Consolidate owner and editorial SELECT policies to avoid duplicate
-- permissive policy evaluation while preserving the same access rules.
drop policy if exists "authors can read own submissions" on public.submissions;
drop policy if exists "editorial team can read submissions" on public.submissions;
create policy "authors and editorial team can read submissions"
on public.submissions for select to authenticated
using ((author_id = (select auth.uid())) or public.is_editor_or_admin());

drop policy if exists "authors can read own consent records" on public.submission_consents;
drop policy if exists "editorial team can read submission consents" on public.submission_consents;
create policy "authors and editorial team can read submission consents"
on public.submission_consents for select to authenticated
using ((user_id = (select auth.uid())) or public.is_editor_or_admin());

drop policy if exists "authors can read own reports" on public.user_reports;
drop policy if exists "editors can read reports" on public.user_reports;
create policy "reporters and editorial team can read reports"
on public.user_reports for select to authenticated
using ((reporter_id = (select auth.uid())) or public.is_editor_or_admin());
