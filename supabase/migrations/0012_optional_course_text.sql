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
  if c.status='published' and (length(trim(c.title))=0 or c.video_id is null or c.video_provider is null) then raise exception 'COURSE_INCOMPLETE'; end if;
 end if;
 if c.status='published' and not (c.additional_space_ids <@ prior_groups) then
    perform private.notify_space(c.teaching_space_id,'course_published','course',c.id,'course:'||c.id);
  end if;
  if public.is_active_role('admin') then perform private.audit('course_saved','course',c.id); end if;
 return to_jsonb(c);
end $$;

create or replace function public.publish_course(p_course_id uuid,p_expected_version int) returns jsonb language plpgsql security definer set search_path='' as $$
declare c public.courses;
begin
 select * into c from public.courses where id=p_course_id for update;
 if c.id is null or not public.can_manage_space(c.teaching_space_id) then raise exception 'ACCESS_DENIED'; end if;
 perform private.assert_version(c.row_version,p_expected_version);
 if c.status='archived' then raise exception 'INVALID_TRANSITION'; end if;
 if trim(c.title)='' or c.video_provider is null or c.video_id is null then raise exception 'COURSE_INCOMPLETE'; end if;
 if not exists(select 1 from public.exercises where course_id=c.id and status in ('draft','published') and trim(title)<>'' and trim(instructions)<>'') then raise exception 'EXERCISE_REQUIRED'; end if;
 if exists(select 1 from public.files f where f.target_type='course' and f.target_id=c.id and f.status='pending') then raise exception 'FILES_NOT_READY'; end if;
 update public.exercises set status='published',published_at=coalesce(published_at,now()),row_version=row_version+1 where course_id=c.id and status='draft' and trim(title)<>'' and trim(instructions)<>'';
 update public.courses set status='published',published_at=coalesce(published_at,now()),row_version=row_version+1,updated_at=now() where id=c.id returning * into c;
 perform private.notify_space(c.teaching_space_id,'course_published','course',c.id,'course:'||c.id);
 if public.is_active_role('admin') then perform private.audit('course_published','course',c.id); end if;
 return to_jsonb(c);
end $$;
