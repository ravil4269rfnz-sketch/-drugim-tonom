create or replace function public.editor_update_submission_status_with_message(
 p_submission_id uuid,p_new_status text,p_note text default null,p_author_message text default null
)
returns void language plpgsql security definer set search_path = ''
as $$
declare v_actor uuid:=auth.uid();v_old_status text;
begin
 if v_actor is null or not coalesce(auth.jwt() -> 'app_metadata' ->> 'role' in('editor','admin'),false) then raise exception 'Editorial access required'; end if;
 if p_new_status not in('reviewing','approved','rejected') then raise exception 'Invalid editorial status'; end if;
 select status into v_old_status from public.submissions where id=p_submission_id for update;
 if not found then raise exception 'Submission not found'; end if;
 if v_old_status='withdrawn' then raise exception 'Withdrawn submissions cannot be reviewed'; end if;
 if p_new_status='approved' and not exists(select 1 from public.submission_consents c where c.submission_id=p_submission_id and c.consent_type='text_publication' and c.granted=true) then raise exception 'Publication consent is required before editorial approval'; end if;
 update public.submissions set status=p_new_status,updated_at=now() where id=p_submission_id;
 insert into public.submission_status_audit(submission_id,changed_by,old_status,new_status,note) values(p_submission_id,v_actor,v_old_status,p_new_status,nullif(left(btrim(coalesce(p_note,'')),1000),''));
 if nullif(btrim(coalesce(p_author_message,'')),'') is not null then
  update public.notifications set message=left(btrim(p_author_message),2000)
  where id=(select n.id from public.notifications n where n.submission_id=p_submission_id and n.notification_type='submission_status' order by n.created_at desc,n.id desc limit 1);
 end if;
end;
$$;
revoke all on function public.editor_update_submission_status_with_message(uuid,text,text,text) from public,anon;
grant execute on function public.editor_update_submission_status_with_message(uuid,text,text,text) to authenticated;

create or replace function public.editor_update_report_status_with_message(
 p_report_id uuid,p_new_status text,p_note text default null,p_reporter_message text default null
)
returns void language plpgsql security definer set search_path = ''
as $$
declare v_actor uuid:=auth.uid();v_old_status text;
begin
 if v_actor is null or not coalesce(auth.jwt() -> 'app_metadata' ->> 'role' in('editor','admin'),false) then raise exception 'Editorial access required'; end if;
 if p_new_status not in('reviewing','resolved','dismissed') then raise exception 'Invalid report status'; end if;
 select status into v_old_status from public.user_reports where id=p_report_id for update;
 if not found then raise exception 'Report not found'; end if;
 update public.user_reports set status=p_new_status,updated_at=now() where id=p_report_id;
 insert into public.user_report_audit(report_id,changed_by,old_status,new_status,note) values(p_report_id,v_actor,v_old_status,p_new_status,nullif(left(btrim(coalesce(p_note,'')),1000),''));
 if nullif(btrim(coalesce(p_reporter_message,'')),'') is not null then
  update public.notifications set message=left(btrim(p_reporter_message),2000)
  where id=(select n.id from public.notifications n where n.report_id=p_report_id and n.notification_type='report_status' order by n.created_at desc,n.id desc limit 1);
 end if;
end;
$$;
revoke all on function public.editor_update_report_status_with_message(uuid,text,text,text) from public,anon;
grant execute on function public.editor_update_report_status_with_message(uuid,text,text,text) to authenticated;
