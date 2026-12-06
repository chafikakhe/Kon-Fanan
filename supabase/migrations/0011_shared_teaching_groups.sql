-- A shared item keeps its original owner, files, versions and submissions.
alter table public.courses add column additional_space_ids uuid[] not null default '{}';
alter table public.announcements add column additional_space_ids uuid[] not null default '{}';
alter table public.competitions add column additional_space_ids uuid[] not null default '{}';

create function private.additional_spaces(p_data jsonb, p_owner uuid, p_existing uuid[])
returns uuid[] language plpgsql stable set search_path='' as $$
declare ids uuid[];
begin
  if not (p_data ? 'additional_space_ids') then return p_existing; end if;
  if jsonb_typeof(p_data->'additional_space_ids') <> 'array' then raise exception 'INVALID_REQUEST'; end if;
  select coalesce(array_agg(distinct id order by id), '{}'::uuid[]) into ids
  from (select value::uuid as id from jsonb_array_elements_text(p_data->'additional_space_ids')) requested
  where id is distinct from p_owner;
  if exists (
    select 1 from unnest(ids) requested(id)
    where not exists (
      select 1 from public.teaching_spaces t join public.teaching_spaces owner on owner.id=p_owner
      where t.id=requested.id and t.teacher_id=owner.teacher_id and t.is_active and public.can_manage_space(t.id)
    )
  ) then raise exception 'ACCESS_DENIED'; end if;
  return ids;
end $$;
revoke all on function private.additional_spaces(jsonb,uuid,uuid[]) from public,anon,authenticated;

create function private.student_in_additional_space(ids uuid[]) returns boolean
language sql stable set search_path='' as $$
  select public.is_active_role('student') and exists (
    select 1 from public.teaching_spaces t where t.id=any(ids) and t.is_active
    and public.has_subject_access(t.class_subject_id)
  );
$$;
revoke all on function private.student_in_additional_space(uuid[]) from public,anon,authenticated;

create or replace function public.can_read_course(p_course_id uuid) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.courses c where c.id=p_course_id and (public.can_manage_space(c.teaching_space_id) or (c.status='published' and (public.can_read_space(c.teaching_space_id) or private.student_in_additional_space(c.additional_space_ids)))));
$$;

create or replace function public.can_read_exercise(p_exercise_id uuid) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.exercises e join public.courses c on c.id=e.course_id where e.id=p_exercise_id
 and (public.can_manage_space(c.teaching_space_id) or (e.status='published' and c.status='published' and (public.can_read_space(c.teaching_space_id) or private.student_in_additional_space(c.additional_space_ids)))));
$$;

create or replace function public.can_read_competition(p_competition_id uuid) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.competitions c where c.id=p_competition_id and (public.can_manage_space(c.teaching_space_id) or (c.status in ('published','closed') and (public.can_read_space(c.teaching_space_id) or private.student_in_additional_space(c.additional_space_ids)))));
$$;

create or replace function public.can_read_announcement(p_announcement_id uuid) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.announcements a where a.id=p_announcement_id and (public.can_manage_space(a.teaching_space_id) or (a.status='published' and (public.can_read_space(a.teaching_space_id) or private.student_in_additional_space(a.additional_space_ids)))));
$$;

create or replace function public.save_course(p_data jsonb,p_id uuid default null,p_expected_version int default null) returns jsonb language plpgsql security definer set search_path='' as $$
declare c public.courses; sp uuid;
prior_groups uuid[];
begin
 if p_id is null then
  sp:=(p_data->>'teaching_space_id')::uuid;
  if not public.can_manage_space(sp) then raise exception 'ACCESS_DENIED'; end if;
  insert into public.courses(teaching_space_id,additional_space_ids,title,summary,chapter_label,body,content_language,video_provider,video_id,position,created_by)
  values(sp,private.additional_spaces(p_data,sp,'{}'),coalesce(p_data->>'title',''),coalesce(p_data->>'summary',''),coalesce(p_data->>'chapter_label',''),coalesce(p_data->>'body',''),coalesce(p_data->>'content_language','fr'),nullif(p_data->>'video_provider',''),nullif(p_data->>'video_id',''),coalesce((p_data->>'position')::int,0),auth.uid()) returning * into c;
 else
  select * into c from public.courses where id=p_id for update;
  if c.id is null or not public.can_manage_space(c.teaching_space_id) then raise exception 'ACCESS_DENIED'; end if;
  prior_groups:=c.additional_space_ids;
  perform private.assert_version(c.row_version,p_expected_version);
  if p_data ? 'teaching_space_id' and (p_data->>'teaching_space_id')::uuid<>c.teaching_space_id then raise exception 'SPACE_IMMUTABLE'; end if;
  update public.courses set additional_space_ids=private.additional_spaces(p_data,teaching_space_id,additional_space_ids),title=coalesce(p_data->>'title',title),summary=coalesce(p_data->>'summary',summary),chapter_label=coalesce(p_data->>'chapter_label',chapter_label),body=coalesce(p_data->>'body',body),content_language=coalesce(p_data->>'content_language',content_language),video_provider=case when p_data ? 'video_provider' then nullif(p_data->>'video_provider','') else video_provider end,video_id=case when p_data ? 'video_id' then nullif(p_data->>'video_id','') else video_id end,position=coalesce((p_data->>'position')::int,position),row_version=row_version+1,updated_at=now() where id=p_id returning * into c;
  if c.status='published' and (length(trim(c.title))=0 or length(trim(c.body))=0 or c.video_id is null or c.video_provider is null) then raise exception 'COURSE_INCOMPLETE'; end if;
 end if;
 if c.status='published' and not (c.additional_space_ids <@ prior_groups) then
    perform private.notify_space(c.teaching_space_id,'course_published','course',c.id,'course:'||c.id);
  end if;
  if public.is_active_role('admin') then perform private.audit('course_saved','course',c.id); end if;
 return to_jsonb(c);
end $$;

create or replace function public.save_competition(p_data jsonb,p_id uuid default null,p_expected_version int default null) returns jsonb language plpgsql security definer set search_path='' as $$
declare c public.competitions;
prior_groups uuid[];
begin
 if p_id is null then
  if not public.can_manage_space((p_data->>'teaching_space_id')::uuid) then raise exception 'ACCESS_DENIED'; end if;
  insert into public.competitions(teaching_space_id,additional_space_ids,kind,title,summary,instructions,rules,opens_at,closes_at,max_score,leaderboard_enabled)
  values((p_data->>'teaching_space_id')::uuid,private.additional_spaces(p_data,(p_data->>'teaching_space_id')::uuid,'{}'),coalesce(p_data->>'kind','challenge'),coalesce(p_data->>'title',''),coalesce(p_data->>'summary',''),coalesce(p_data->>'instructions',''),coalesce(p_data->>'rules',''),(p_data->>'opens_at')::timestamptz,(p_data->>'closes_at')::timestamptz,coalesce((p_data->>'max_score')::numeric,20),coalesce((p_data->>'leaderboard_enabled')::bool,false)) returning * into c;
 else
  select * into c from public.competitions where id=p_id for update;
  if c.id is null or not public.can_manage_space(c.teaching_space_id) then raise exception 'ACCESS_DENIED'; end if;
  prior_groups:=c.additional_space_ids;
  perform private.assert_version(c.row_version,p_expected_version);
  if p_data ? 'teaching_space_id' and (p_data->>'teaching_space_id')::uuid<>c.teaching_space_id then raise exception 'SPACE_IMMUTABLE'; end if;
  if exists(select 1 from public.submissions s join public.submission_versions v on v.submission_id=s.id where s.competition_id=c.id and v.submitted_at is not null)
  and ((p_data ? 'instructions' and p_data->>'instructions'<>c.instructions) or (p_data ? 'max_score' and (p_data->>'max_score')::numeric<>c.max_score)) then raise exception 'STATEMENT_LOCKED'; end if;
  update public.competitions set additional_space_ids=private.additional_spaces(p_data,teaching_space_id,additional_space_ids),title=coalesce(p_data->>'title',title),summary=coalesce(p_data->>'summary',summary),instructions=coalesce(p_data->>'instructions',instructions),rules=coalesce(p_data->>'rules',rules),opens_at=coalesce((p_data->>'opens_at')::timestamptz,opens_at),closes_at=coalesce((p_data->>'closes_at')::timestamptz,closes_at),max_score=coalesce((p_data->>'max_score')::numeric,max_score),leaderboard_enabled=coalesce((p_data->>'leaderboard_enabled')::bool,leaderboard_enabled),row_version=row_version+1,updated_at=now() where id=c.id returning * into c;
 end if;
 if c.status='published' and not (c.additional_space_ids <@ prior_groups) then
    perform private.notify_space(c.teaching_space_id,'competition_published','competition',c.id,'competition:'||c.id);
  end if;
  if (p_data->>'publish')::boolean then
    return public.publish_competition(c.id,c.row_version);
  end if;
  return to_jsonb(c);
end $$;

create or replace function public.save_announcement(p_data jsonb,p_id uuid default null,p_expected_version int default null) returns jsonb language plpgsql security definer set search_path='' as $$
declare a public.announcements;
prior_groups uuid[];
begin
 if p_id is null then
  if not public.can_manage_space((p_data->>'teaching_space_id')::uuid) then raise exception 'ACCESS_DENIED'; end if;
  insert into public.announcements(teaching_space_id,additional_space_ids,title,body,created_by) values((p_data->>'teaching_space_id')::uuid,private.additional_spaces(p_data,(p_data->>'teaching_space_id')::uuid,'{}'),coalesce(p_data->>'title',''),coalesce(p_data->>'body',''),auth.uid()) returning * into a;
 else
  select * into a from public.announcements where id=p_id for update;
  if a.id is null or not public.can_manage_space(a.teaching_space_id) then raise exception 'ACCESS_DENIED'; end if;
  prior_groups:=a.additional_space_ids;
  perform private.assert_version(a.row_version,p_expected_version);
  if a.type<>'notice' then raise exception 'MEETING_WORKFLOW_REQUIRED'; end if;
  if p_data ? 'teaching_space_id' and (p_data->>'teaching_space_id')::uuid<>a.teaching_space_id then raise exception 'SPACE_IMMUTABLE'; end if;
  update public.announcements set additional_space_ids=private.additional_spaces(p_data,teaching_space_id,additional_space_ids),title=coalesce(p_data->>'title',title),body=coalesce(p_data->>'body',body),row_version=row_version+1,updated_at=now() where id=a.id returning * into a;
 end if;
 if a.status='published' and not (a.additional_space_ids <@ prior_groups) then
    perform private.notify_space(a.teaching_space_id,'announcement_published','announcement',a.id,'announcement:'||a.id);
  end if;
  if a.status='published' and (trim(a.title)='' or trim(a.body)='') then raise exception 'ANNOUNCEMENT_INCOMPLETE'; end if;
 if (p_data->>'publish')::boolean then
    return public.publish_announcement(a.id,a.row_version);
  end if;
  return to_jsonb(a);
end $$;

create or replace function private.validate_meeting() returns trigger language plpgsql set search_path='' as $$
begin
 if not exists(select 1 from pg_timezone_names where name=new.timezone) then raise exception 'INVALID_TIMEZONE'; end if;
 if new.course_id is not null and not exists(select 1 from public.courses c join public.announcements a on a.teaching_space_id=any(array_prepend(c.teaching_space_id,c.additional_space_ids)) where c.id=new.course_id and a.id=new.announcement_id) then raise exception 'COURSE_SPACE_MISMATCH'; end if;
 return new;
end $$;

create or replace function public.save_meeting(p_data jsonb,p_id uuid default null,p_expected_version int default null) returns jsonb language plpgsql security definer set search_path='' as $$
declare m public.meetings; a public.announcements; sp uuid;
begin
 if not public.is_active_role('teacher') then raise exception 'ACCESS_DENIED'; end if;
 if p_id is null then
  sp:=(p_data->>'teaching_space_id')::uuid;
  if not public.can_manage_space(sp) then raise exception 'ACCESS_DENIED'; end if;
  insert into public.announcements(teaching_space_id,type,title,body,created_by) values(sp,'live_session',coalesce(p_data->>'title',''),coalesce(p_data->>'body',''),auth.uid()) returning * into a;
  insert into public.meetings(announcement_id,course_id,starts_at,ends_at,timezone) values(a.id,(p_data->>'course_id')::uuid,(p_data->>'starts_at')::timestamptz,(p_data->>'ends_at')::timestamptz,coalesce(p_data->>'timezone','Africa/Casablanca')) returning * into m;
 else
  select * into m from public.meetings where id=p_id for update;
  select * into a from public.announcements where id=m.announcement_id for update;
  if a.id is null or not public.can_manage_space(a.teaching_space_id) then raise exception 'ACCESS_DENIED'; end if;
  perform private.assert_version(m.row_version,p_expected_version);
  if m.status<>'draft' then raise exception 'MEETING_WORKFLOW_REQUIRED'; end if;
  if p_data ? 'teaching_space_id' and (p_data->>'teaching_space_id')::uuid<>a.teaching_space_id then raise exception 'SPACE_IMMUTABLE'; end if;
  update public.announcements set title=coalesce(p_data->>'title',title),body=coalesce(p_data->>'body',body),row_version=row_version+1,updated_at=now() where id=a.id;
  update public.meetings set course_id=case when p_data ? 'course_id' then (p_data->>'course_id')::uuid else course_id end,starts_at=coalesce((p_data->>'starts_at')::timestamptz,starts_at),ends_at=coalesce((p_data->>'ends_at')::timestamptz,ends_at),timezone=coalesce(p_data->>'timezone',timezone),row_version=row_version+1,revision=revision+1,updated_at=now() where id=m.id returning * into m;
 end if;
 if p_data ? 'additional_space_ids' then
    update public.announcements set additional_space_ids=private.additional_spaces(p_data,teaching_space_id,additional_space_ids)
    where id=a.id returning * into a;
  end if;
  if not exists(select 1 from pg_timezone_names where name=m.timezone) then raise exception 'INVALID_TIMEZONE'; end if;
 if m.course_id is not null and not exists(select 1 from public.courses where id=m.course_id and array_prepend(a.teaching_space_id,a.additional_space_ids) <@ array_prepend(teaching_space_id,additional_space_ids)) then raise exception 'COURSE_SPACE_MISMATCH'; end if;
 return to_jsonb(m);
end $$;

create or replace function public.save_manual_meeting(p_data jsonb,p_publish boolean default false,p_id uuid default null,p_expected_version int default null) returns jsonb
language plpgsql security definer set search_path='' as $$
declare m public.meetings; a public.announcements; sp uuid; v_url text; v_match text[]; v_published boolean;
begin
  if not public.is_active_role('teacher') then raise exception 'ACCESS_DENIED'; end if;
  if p_data is null or jsonb_typeof(p_data)<>'object' or p_publish is null then raise exception 'INVALID_REQUEST'; end if;
  if coalesce(length(trim(p_data->>'title')),0) not between 1 and 200 or coalesce(length(p_data->>'body'),0)>20000 then raise exception 'INVALID_REQUEST'; end if;
  if p_data->>'starts_at' is null or p_data->>'ends_at' is null or (p_data->>'ends_at')::timestamptz<=(p_data->>'starts_at')::timestamptz then raise exception 'INVALID_MEETING_TIME'; end if;
  v_url=nullif(trim(p_data->>'meet_url'),'');
  if v_url is not null then
    if length(v_url)>2048 then raise exception 'INVALID_MEET_URL'; end if;
    v_match=regexp_match(v_url,'^https://meet[.]google[.]com/([a-z]{3}-[a-z]{4}-[a-z]{3})/?([?#][^[:space:]]*)?$');
    if v_match is null then raise exception 'INVALID_MEET_URL'; end if;
    v_url='https://meet.google.com/'||v_match[1];
  end if;
  if (select count(*) from private.audit_events where actor_id=auth.uid() and action='manual_meeting_saved' and created_at>now()-interval '1 hour')>=60 then raise exception 'RATE_LIMITED'; end if;
  if p_id is null then
    sp=(p_data->>'teaching_space_id')::uuid;
    if sp is null or not public.can_manage_space(sp) then raise exception 'ACCESS_DENIED'; end if;
    v_published=false;
    insert into public.announcements(teaching_space_id,type,title,body,created_by)
      values(sp,'live_session',trim(p_data->>'title'),coalesce(p_data->>'body',''),auth.uid()) returning * into a;
    insert into public.meetings(announcement_id,course_id,starts_at,ends_at,timezone,link_source)
      values(a.id,nullif(p_data->>'course_id','')::uuid,(p_data->>'starts_at')::timestamptz,(p_data->>'ends_at')::timestamptz,coalesce(p_data->>'timezone','Africa/Casablanca'),'manual') returning * into m;
  else
    select * into m from public.meetings where id=p_id for update;
    select * into a from public.announcements where id=m.announcement_id for update;
    if a.id is null or not public.can_manage_space(a.teaching_space_id) then raise exception 'ACCESS_DENIED'; end if;
    perform private.assert_version(m.row_version,p_expected_version);
    if m.link_source<>'manual' or m.status not in ('draft','error','scheduled') or a.status='archived' then raise exception 'MEETING_WORKFLOW_REQUIRED'; end if;
    if p_data ? 'teaching_space_id' and (p_data->>'teaching_space_id')::uuid is distinct from a.teaching_space_id then raise exception 'SPACE_IMMUTABLE'; end if;
    v_published=m.status='scheduled';
    update public.announcements set title=trim(p_data->>'title'),body=coalesce(p_data->>'body',''),row_version=row_version+1,updated_at=now() where id=a.id;
    update public.meetings set course_id=nullif(p_data->>'course_id','')::uuid,
      starts_at=(p_data->>'starts_at')::timestamptz,ends_at=(p_data->>'ends_at')::timestamptz,
      timezone=coalesce(p_data->>'timezone','Africa/Casablanca'),row_version=row_version+1,revision=revision+1,updated_at=now() where id=m.id returning * into m;
  end if;
  if p_data ? 'additional_space_ids' then
    update public.announcements set additional_space_ids=private.additional_spaces(p_data,teaching_space_id,additional_space_ids)
    where id=a.id returning * into a;
  end if;
  if m.course_id is not null and not exists (select 1 from public.courses c where c.id=m.course_id and
    array_prepend(a.teaching_space_id,a.additional_space_ids) <@ array_prepend(c.teaching_space_id,c.additional_space_ids)) then
    raise exception 'COURSE_SPACE_MISMATCH';
  end if;
  if p_publish or v_published then
    if v_url is null then raise exception 'MEET_URL_REQUIRED'; end if;
    if m.ends_at<=now() then raise exception 'MEETING_ENDED'; end if;
    update public.meetings set status='scheduled',sync_status='synced',last_error_code=null where id=m.id returning * into m;
    update public.announcements set status='published',published_at=coalesce(published_at,now()),updated_at=now() where id=a.id;
    perform private.notify_space(a.teaching_space_id,case when v_published then 'meeting_updated' else 'meeting_created' end,'meeting',m.id,'meeting:'||m.id||':'||m.revision);
  else
    update public.meetings set status='draft',sync_status=case when v_url is null then 'pending' else 'synced' end,last_error_code=null where id=m.id returning * into m;
  end if;
  if v_url is null then delete from private.manual_meeting_links where meeting_id=m.id;
  else insert into private.manual_meeting_links(meeting_id,meet_url) values(m.id,v_url)
    on conflict(meeting_id) do update set meet_url=excluded.meet_url,updated_at=now();
  end if;
  perform private.audit('manual_meeting_saved','meeting',m.id,jsonb_build_object('published',m.status='scheduled'));
  return to_jsonb(m);
end $$;

create or replace function public.queue_meeting_operation(p_meeting_id uuid,p_operation text,p_expected_version int,p_idempotency_key text,p_changes jsonb default '{}') returns jsonb language plpgsql security definer set search_path='' as $$
declare m public.meetings; a public.announcements; s public.teaching_spaces; c private.google_connections; j private.integration_jobs; v_payload jsonb; v_minutes int;
begin
 if p_operation not in ('create','update','cancel','reconcile') or length(p_idempotency_key) not between 8 and 128 then raise exception 'INVALID_REQUEST'; end if;
 select * into m from public.meetings where id=p_meeting_id for update;
 if m.id is null then raise exception 'RESOURCE_NOT_FOUND'; end if;
 select * into a from public.announcements where id=m.announcement_id;
 select * into s from public.teaching_spaces where id=a.teaching_space_id;
 if not ((public.is_active_role('teacher') and s.teacher_id=auth.uid() and public.can_manage_space(s.id)) or (p_operation='cancel' and public.is_active_role('admin'))) then raise exception 'ACCESS_DENIED'; end if;
 v_payload=jsonb_build_object('changes',p_changes,'version',p_expected_version);
 select * into j from private.integration_jobs where requested_by=auth.uid() and operation=p_operation and meeting_id=m.id and idempotency_key=p_idempotency_key;
 if j.id is not null then
  if j.payload<>v_payload then raise exception 'IDEMPOTENCY_CONFLICT'; end if;
  return jsonb_build_object('meetingId',m.id,'operationId',j.id,'status',m.status);
 end if;
 if m.row_version<>p_expected_version then raise exception 'VERSION_CONFLICT'; end if;
 if p_operation='create' and m.status not in ('draft','error') then raise exception 'INVALID_REQUEST'; end if;
 if p_operation in ('update','reconcile') and m.status not in ('scheduled','error') then raise exception 'INVALID_REQUEST'; end if;
 if p_operation<>'cancel' and m.ends_at<=now() then raise exception 'DEADLINE_PASSED'; end if;
 if (select count(*) from private.integration_jobs where requested_by=auth.uid() and created_at>now()-interval '1 hour')>=30 then raise exception 'RATE_LIMITED'; end if;
 if p_operation<>'cancel' then
  select gc.* into c from private.google_connections gc left join private.meeting_integrations mi on mi.connection_id=gc.id and mi.meeting_id=m.id
  where gc.teacher_id=s.teacher_id and (mi.meeting_id is not null or (gc.is_current and not exists(select 1 from private.meeting_integrations where meeting_id=m.id))) limit 1;
  if c.id is null or c.state<>'connected' then raise exception 'GOOGLE_RECONNECT_REQUIRED'; end if;
 end if;
 if p_operation='update' then
  if p_changes ? 'title' and length(trim(p_changes->>'title')) not between 1 and 200 then raise exception 'INVALID_REQUEST'; end if;
  update public.announcements set additional_space_ids=private.additional_spaces(p_changes,teaching_space_id,additional_space_ids),title=coalesce(p_changes->>'title',title),body=coalesce(p_changes->>'body',body),row_version=row_version+1 where id=a.id;
  update public.meetings set starts_at=coalesce((p_changes->>'starts_at')::timestamptz,starts_at),ends_at=coalesce((p_changes->>'ends_at')::timestamptz,ends_at),timezone=coalesce(p_changes->>'timezone',timezone),
  course_id=case when p_changes ? 'course_id' then (p_changes->>'course_id')::uuid else course_id end where id=m.id;
  if exists (select 1 from public.meetings mt join public.courses course on course.id=mt.course_id
    join public.announcements ann on ann.id=mt.announcement_id where mt.id=m.id and
    not array_prepend(ann.teaching_space_id,ann.additional_space_ids) <@ array_prepend(course.teaching_space_id,course.additional_space_ids))
    then raise exception 'COURSE_SPACE_MISMATCH'; end if;
 end if;
 if p_operation in ('create','update') and not exists(select 1 from public.announcements where id=a.id and length(trim(title)) between 1 and 200) then raise exception 'INVALID_REQUEST'; end if;
 if p_operation='create' then
  insert into private.meeting_integrations(meeting_id,connection_id,google_event_id,conference_request_id)
  values(m.id,c.id,replace(m.id::text,'-',''),gen_random_uuid()::text) on conflict(meeting_id) do nothing;
 end if;
 update public.meetings set status=case when p_operation='cancel' then 'cancelled' when p_operation='create' then 'publishing' else status end,
 sync_status='pending',revision=revision+1,row_version=row_version+1,last_error_code=null where id=m.id returning * into m;
 if p_operation='cancel' then
  perform private.notify_space(a.teaching_space_id,'meeting_cancelled','meeting',m.id,'meeting-cancelled:'||m.id||':'||m.revision);
 end if;
 insert into private.integration_jobs(meeting_id,requested_by,operation,requested_revision,idempotency_key,payload) values(m.id,auth.uid(),p_operation,m.revision,p_idempotency_key,v_payload) returning * into j;
 perform private.audit('meeting_'||p_operation,'meeting',m.id);
 return jsonb_build_object('meetingId',m.id,'operationId',j.id,'status',m.status);
end $$;

create or replace function private.notify_space(p_space_id uuid,p_type text,p_target_type text,p_target_id uuid,p_key text) returns void language plpgsql security definer set search_path='' as $$
declare r record; extra uuid[]; targets uuid[];
begin
 case p_target_type
 when 'course' then select additional_space_ids into extra from public.courses where id=p_target_id;
 when 'competition' then select additional_space_ids into extra from public.competitions where id=p_target_id;
 when 'announcement' then select additional_space_ids into extra from public.announcements where id=p_target_id;
 when 'meeting' then select a.additional_space_ids into extra from public.announcements a join public.meetings m on m.announcement_id=a.id where m.id=p_target_id;
 else extra:='{}';
 end case;
 targets:=array_prepend(p_space_id,extra);
 for r in
  select distinct e.student_id from public.teaching_spaces t join public.student_subject_access a on a.class_subject_id=t.class_subject_id
  join public.class_enrollments e on e.id=a.enrollment_id join public.account_access ac on ac.user_id=e.student_id
  join public.class_subjects cs on cs.id=t.class_subject_id join public.classes c on c.id=cs.class_id join public.academic_years y on y.id=c.academic_year_id
  where t.id=any(targets) and (t.id=p_space_id or t.is_active) and a.status='active' and e.status='active' and ac.status='active' and ac.role='student' and cs.is_active and c.status='active' and y.status='active'
  union
  select distinct o.student_id from public.teaching_spaces t join public.class_subjects cs on cs.id=t.class_subject_id
  join public.classes c on c.id=cs.class_id join public.academic_years y on y.id=c.academic_year_id
  join public.subjects s on s.id=cs.subject_id
  join public.pack_orders o on o.level_id=c.level_id and cs.subject_id=any(o.subject_ids)
  join public.account_access ac on ac.user_id=o.student_id
  where t.id=any(targets) and (t.id=p_space_id or t.is_active) and t.is_active and cs.is_active and s.is_active and c.status='active' and y.status='active'
  and o.status='active' and ac.status='active' and ac.role='student'
 loop perform private.emit_notification(r.student_id,p_type,p_target_type,p_target_id,p_key); end loop;
end $$;

create or replace function public.transfer_course(p_course_id uuid,p_teaching_space_id uuid,p_expected_version int,p_reason text default '') returns jsonb language plpgsql security definer set search_path='' as $$
declare c public.courses; old_space public.teaching_spaces; target public.teaching_spaces;
begin
 perform private.assert_admin(); select * into c from public.courses where id=p_course_id for update;
 if c.id is null then raise exception 'RESOURCE_NOT_FOUND'; end if;
 perform private.assert_version(c.row_version,p_expected_version);
 select * into old_space from public.teaching_spaces where id=c.teaching_space_id;
 select * into target from public.teaching_spaces where id=p_teaching_space_id;
 if target.id is null or not target.is_active or target.class_subject_id<>old_space.class_subject_id or not exists(select 1 from public.account_access where user_id=target.teacher_id and role='teacher' and status='active') then raise exception 'INVALID_TARGET_SPACE'; end if;
 update public.courses set additional_space_ids=case when target.id=old_space.id then additional_space_ids else '{}'::uuid[] end,teaching_space_id=target.id,row_version=row_version+1,updated_at=now() where id=c.id returning * into c;
 perform private.audit('course_transferred','course',c.id,jsonb_build_object('from_space',old_space.id,'to_space',target.id,'reason',left(p_reason,1000))); return to_jsonb(c);
end $$;

create or replace view private.catalog_courses as
 select distinct c.id,c.title,c.summary,c.chapter_label,c.body,c.content_language,c.video_provider,c.video_id,c.position,
 cl.level_id,cs.subject_id,p.display_name as teacher_name
 from public.courses c join public.teaching_spaces t on (t.id=c.teaching_space_id or t.id=any(c.additional_space_ids))
 join public.class_subjects cs on cs.id=t.class_subject_id join public.classes cl on cl.id=cs.class_id
 join public.academic_years y on y.id=cl.academic_year_id join public.levels l on l.id=cl.level_id
 join public.subjects s on s.id=cs.subject_id join public.profiles p on p.id=t.teacher_id
 join public.account_access a on a.user_id=t.teacher_id
 where c.status='published' and t.is_active and cs.is_active and cl.status='active'
 and y.status='active' and l.is_active and s.is_active and a.role='teacher' and a.status='active';

create or replace function public.discovery_catalog(p_level_id uuid default null,p_subject_id uuid default null,p_course_id uuid default null,p_exercise_id uuid default null,p_offset int default 0)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare v_level uuid:=p_level_id; v_subject uuid:=p_subject_id; v_course uuid:=p_course_id; result jsonb;
begin
 if p_exercise_id is not null then
  select c.id,c.level_id,c.subject_id into v_course,v_level,v_subject
  from private.catalog_courses c join public.exercises e on e.course_id=c.id
  where e.id=p_exercise_id and e.status='published' order by (c.level_id=p_level_id) desc nulls last,(c.subject_id=p_subject_id) desc nulls last,c.level_id,c.subject_id limit 1;
 elsif p_course_id is not null then
  select c.id,c.level_id,c.subject_id into v_course,v_level,v_subject from private.catalog_courses c where c.id=p_course_id order by (c.level_id=p_level_id) desc nulls last,(c.subject_id=p_subject_id) desc nulls last,c.level_id,c.subject_id limit 1;
 end if;
 select jsonb_build_object(
  'levels',coalesce((select jsonb_agg(to_jsonb(l) order by l.sort_order,l.id) from public.levels l where l.is_active),'[]'::jsonb),
  'subjects',coalesce((select jsonb_agg(to_jsonb(s) order by s.label,s.id) from private.catalog_subjects s where s.level_id=v_level),'[]'::jsonb),
  'courses',coalesce((select jsonb_agg(to_jsonb(page) order by page.position,page.id) from (
    select c.* from private.catalog_courses c where
    (v_course is not null and c.id=v_course and c.level_id=v_level and c.subject_id=v_subject) or
    (p_course_id is null and p_exercise_id is null and v_level is not null and v_subject is not null and c.level_id=v_level and c.subject_id=v_subject)
    order by c.position,c.id limit 24 offset greatest(0,least(coalesce(p_offset,0),100000))
  ) page),'[]'::jsonb),
  'has_more',p_course_id is null and p_exercise_id is null and (select count(*) from private.catalog_courses c where c.level_id=v_level and c.subject_id=v_subject)>greatest(0,least(coalesce(p_offset,0),100000))+24,
  'exercises',coalesce((select jsonb_agg(jsonb_build_object('id',e.id,'course_id',e.course_id,'title',e.title,'difficulty',e.difficulty,'position',e.position) order by e.position,e.id)
     from public.exercises e where e.course_id=v_course and e.status='published'),'[]'::jsonb),
  'packs',coalesce((select jsonb_agg(to_jsonb(p) order by p.subject_count) from public.pack_offers p),'[]'::jsonb),
  'level_id',v_level,'subject_id',v_subject,'course_id',v_course,
  'exercise_id',case when v_course is not null then p_exercise_id end,
  'checkout_mode','administrative_review'
 ) into result;
 return result;
end $$;

create or replace function public.discovery_course_documents(p_course_id uuid)
returns table(id uuid,label text,original_name text,mime_type text,size_bytes bigint)
language sql stable security definer set search_path='' as $$
 select f.id,coalesce(nullif(r.label,''),f.original_name),f.original_name,f.mime_type,f.size_bytes
 from public.course_resources r join public.files f on f.id=r.file_id

 where r.course_id=p_course_id and exists(select 1 from private.catalog_courses c where c.id=r.course_id) and f.status='ready' and f.mime_type='application/pdf'
 and f.target_type='course' and f.target_id=r.course_id and f.bucket='course-materials'
 order by r.position,r.id;
$$;
