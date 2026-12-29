-- Security hardening and foreign-key indexes.
-- Trigger-only SECURITY DEFINER functions are not exposed as callable RPC endpoints.
revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.create_submission_notification() from public, anon, authenticated;
revoke all on function public.create_report_notification() from public, anon, authenticated;

create index if not exists submissions_author_created_idx on public.submissions(author_id, created_at desc);
create index if not exists submission_consents_submission_idx on public.submission_consents(submission_id);
create index if not exists submission_consents_user_idx on public.submission_consents(user_id);
create index if not exists submission_status_audit_submission_idx on public.submission_status_audit(submission_id);
create index if not exists submission_status_audit_actor_idx on public.submission_status_audit(changed_by);
create index if not exists submission_withdrawal_audit_submission_idx on public.submission_withdrawal_audit(submission_id);
create index if not exists submission_withdrawal_audit_author_idx on public.submission_withdrawal_audit(author_id);
create index if not exists user_reports_reporter_created_idx on public.user_reports(reporter_id, created_at desc);
create index if not exists user_blocks_blocked_user_idx on public.user_blocks(blocked_user_id);
create index if not exists user_report_audit_report_idx on public.user_report_audit(report_id);
create index if not exists user_report_audit_actor_idx on public.user_report_audit(changed_by);
create index if not exists notifications_submission_idx on public.notifications(submission_id);
create index if not exists notifications_report_idx on public.notifications(report_id);

drop policy if exists "profile owner can read own profile" on public.profiles;
create policy "profile owner can read own profile" on public.profiles for select to authenticated using (id = (select auth.uid()));
drop policy if exists "profile owner can create own profile" on public.profiles;
create policy "profile owner can create own profile" on public.profiles for insert to authenticated with check (id = (select auth.uid()));
drop policy if exists "profile owner can update own profile" on public.profiles;
create policy "profile owner can update own profile" on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
drop policy if exists "authors can read own submissions" on public.submissions;
create policy "authors can read own submissions" on public.submissions for select to authenticated using (author_id = (select auth.uid()));
drop policy if exists "authors can read own consent records" on public.submission_consents;
create policy "authors can read own consent records" on public.submission_consents for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "authors can read own reports" on public.user_reports;
create policy "authors can read own reports" on public.user_reports for select to authenticated using (reporter_id = (select auth.uid()));
drop policy if exists "users can read own blocks" on public.user_blocks;
create policy "users can read own blocks" on public.user_blocks for select to authenticated using (blocker_id = (select auth.uid()));
drop policy if exists "members read own notifications" on public.notifications;
create policy "members read own notifications" on public.notifications for select to authenticated using (recipient_id = (select auth.uid()));
