-- Legacy overloaded RPCs are no longer used by the application.
-- The uniquely named *_with_message endpoints enforce the same trusted-role
-- checks and remain the only editor status mutation endpoints granted to authenticated.
revoke all on function public.editor_update_submission_status(uuid,text,text) from public,anon,authenticated;
revoke all on function public.editor_update_submission_status(uuid,text,text,text) from public,anon,authenticated;
revoke all on function public.editor_update_report_status(uuid,text,text) from public,anon,authenticated;
revoke all on function public.editor_update_report_status(uuid,text,text,text) from public,anon,authenticated;
