-- Private in-app notifications. Apply after migration 007.
-- Notifications are created by trusted database triggers; members can only read their own
-- notifications and mark them as read through scoped RPCs.

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references auth.users(id) on delete cascade,
  notification_type text not null check (notification_type in ('submission_received','submission_status','report_received','report_status')),
  title text not null check (char_length(title) between 1 and 160),
  message text not null check (char_length(message) between 1 and 2000),
  submission_id uuid references public.submissions(id) on delete set null,
  report_id uuid references public.user_reports(id) on delete set null,
  created_at timestamptz not null default now(),
  read_at timestamptz,
  check (submission_id is null or report_id is null)
);

create index if not exists notifications_recipient_created_idx
  on public.notifications(recipient_id, created_at desc);
create index if not exists notifications_unread_idx
  on public.notifications(recipient_id, created_at desc) where read_at is null;

alter table public.notifications enable row level security;
drop policy if exists "members read own notifications" on public.notifications;
create policy "members read own notifications"
  on public.notifications for select to authenticated
  using (recipient_id = auth.uid());

revoke all on table public.notifications from anon, authenticated;
grant select on table public.notifications to authenticated;

create or replace function public.create_submission_notification()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_title text;
  v_message text;
begin
  if tg_op = 'INSERT' then
    insert into public.notifications(recipient_id,notification_type,title,message,submission_id)
    values (new.author_id,'submission_received','Обращение принято','Твоё обращение сохранено и ожидает рассмотрения редакцией.',new.id);
    return new;
  end if;

  if new.status is distinct from old.status then
    v_title := case new.status
      when 'reviewing' then 'Редакция начала рассмотрение'
      when 'approved' then 'Обращение одобрено редакцией'
      when 'rejected' then 'Редакция завершила рассмотрение'
      when 'withdrawn' then 'Обращение отозвано'
      else 'Статус обращения изменён'
    end;
    v_message := case new.status
      when 'reviewing' then 'Редакция взяла твоё обращение в работу.'
      when 'approved' then 'Редакция одобрила обращение для следующего этапа. Это не означает, что история уже опубликована.'
      when 'rejected' then 'Редакция не сможет продолжить работу с этим обращением.'
      when 'withdrawn' then 'Обращение отозвано и больше не должно рассматриваться редакцией.'
      else 'Статус твоего обращения был обновлён.'
    end;
    insert into public.notifications(recipient_id,notification_type,title,message,submission_id)
    values (new.author_id,'submission_status',v_title,v_message,new.id);
  end if;
  return new;
end;
$$;

drop trigger if exists notify_submission_insert on public.submissions;
drop trigger if exists notify_submission_status on public.submissions;
create trigger notify_submission_insert
  after insert on public.submissions
  for each row execute function public.create_submission_notification();
create trigger notify_submission_status
  after update of status on public.submissions
  for each row execute function public.create_submission_notification();

create or replace function public.create_report_notification()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_title text;
  v_message text;
begin
  if tg_op = 'INSERT' then
    insert into public.notifications(recipient_id,notification_type,title,message,report_id)
    values (new.reporter_id,'report_received','Жалоба получена','Спасибо. Жалоба передана в закрытую очередь для проверки.',new.id);
    return new;
  end if;

  if new.status is distinct from old.status then
    v_title := case new.status
      when 'reviewing' then 'Жалоба рассматривается'
      when 'resolved' then 'Рассмотрение жалобы завершено'
      when 'dismissed' then 'По жалобе принято решение'
      else 'Статус жалобы изменён'
    end;
    v_message := case new.status
      when 'reviewing' then 'Команда безопасности начала проверку твоего сообщения.'
      when 'resolved' then 'Проверка завершена. Спасибо, что помог(ла) сделать платформу безопаснее.'
      when 'dismissed' then 'Проверка завершена. По результатам рассмотрения меры не приняты.'
      else 'Статус твоей жалобы был обновлён.'
    end;
    insert into public.notifications(recipient_id,notification_type,title,message,report_id)
    values (new.reporter_id,'report_status',v_title,v_message,new.id);
  end if;
  return new;
end;
$$;

drop trigger if exists notify_report_insert on public.user_reports;
drop trigger if exists notify_report_status on public.user_reports;
create trigger notify_report_insert
  after insert on public.user_reports
  for each row execute function public.create_report_notification();
create trigger notify_report_status
  after update of status on public.user_reports
  for each row execute function public.create_report_notification();

create or replace function public.mark_notification_read(p_notification_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare v_user uuid := auth.uid();
begin
  if v_user is null then raise exception 'Authentication required'; end if;
  update public.notifications set read_at = coalesce(read_at,now())
  where id = p_notification_id and recipient_id = v_user;
end;
$$;

create or replace function public.mark_all_notifications_read()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare v_user uuid := auth.uid();
begin
  if v_user is null then raise exception 'Authentication required'; end if;
  update public.notifications set read_at = now()
  where recipient_id = v_user and read_at is null;
end;
$$;

revoke all on function public.mark_notification_read(uuid) from public, anon;
grant execute on function public.mark_notification_read(uuid) to authenticated;
revoke all on function public.mark_all_notifications_read() from public, anon;
grant execute on function public.mark_all_notifications_read() to authenticated;

-- Public-facing editorial response is deliberately separate from the internal audit note.
create or replace function public.editor_update_submission_status(
  p_submission_id uuid,
  p_new_status text,
  p_note text,
  p_author_message text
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
  if p_new_status not in ('reviewing','approved','rejected') then raise exception 'Invalid editorial status'; end if;

  select status into v_old_status from public.submissions where id = p_submission_id for update;
  if not found then raise exception 'Submission not found'; end if;
  if v_old_status = 'withdrawn' then raise exception 'Withdrawn submissions cannot be reviewed'; end if;
  if p_new_status = 'approved' and not exists (
    select 1 from public.submission_consents c
    where c.submission_id = p_submission_id and c.consent_type = 'text_publication' and c.granted = true
  ) then raise exception 'Publication consent is required before editorial approval'; end if;

  update public.submissions set status = p_new_status, updated_at = now() where id = p_submission_id;
  insert into public.submission_status_audit(submission_id,changed_by,old_status,new_status,note)
  values (p_submission_id,v_actor,v_old_status,p_new_status,nullif(left(btrim(coalesce(p_note,'')),1000),''));

  if nullif(btrim(coalesce(p_author_message,'')),'') is not null then
    update public.notifications set message = left(btrim(p_author_message),2000)
    where id = (
      select n.id from public.notifications n
      where n.submission_id = p_submission_id and n.notification_type = 'submission_status'
      order by n.created_at desc,n.id desc limit 1
    );
  end if;
end;
$$;

revoke all on function public.editor_update_submission_status(uuid,text,text,text) from public, anon;
grant execute on function public.editor_update_submission_status(uuid,text,text,text) to authenticated;

create or replace function public.editor_update_report_status(
  p_report_id uuid,
  p_new_status text,
  p_note text,
  p_reporter_message text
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

  if nullif(btrim(coalesce(p_reporter_message,'')),'') is not null then
    update public.notifications set message = left(btrim(p_reporter_message),2000)
    where id = (
      select n.id from public.notifications n
      where n.report_id = p_report_id and n.notification_type = 'report_status'
      order by n.created_at desc,n.id desc limit 1
    );
  end if;
end;
$$;

revoke all on function public.editor_update_report_status(uuid,text,text,text) from public, anon;
grant execute on function public.editor_update_report_status(uuid,text,text,text) to authenticated;
