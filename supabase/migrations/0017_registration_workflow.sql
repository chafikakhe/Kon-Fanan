-- Preserve legacy admissions and the existing one-group-per-year architecture.
-- Existing accounts retain their purchase rights. All newly created accounts
-- require actual class grants, including signups that omit curriculum metadata.
alter table public.account_access add column requires_class_assignment boolean not null default false;
alter table public.admission_requests alter column requested_class_id drop not null;
alter table public.admission_requests drop constraint admission_requests_status_check;
alter table public.admission_requests add constraint admission_requests_status_check
 check(status in ('pending','admitted','partially_assigned','assigned','rejected','accepted','withdrawn'));
alter table public.admission_requests
 add column level_id uuid references public.levels(id),
 add column track_id uuid,
 add column subject_ids uuid[] not null default '{}',
 add column personal_info jsonb not null default '{}',
 add column status_history jsonb not null default '[]',
 add constraint admission_track_level_fk foreign key(level_id,track_id) references public.curriculum_tracks(level_id,id),
 add constraint registration_subjects_required check(level_id is null or cardinality(subject_ids)>0);
create unique index one_open_registration on public.admission_requests(student_id)
 where level_id is not null and status in ('pending','admitted','partially_assigned');
alter table public.class_enrollments add column admission_request_id uuid references public.admission_requests(id);

create function public.registration_catalog() returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object(
 'levels',coalesce((select jsonb_agg(to_jsonb(l) order by l.sort_order) from public.levels l where l.is_active),'[]'::jsonb),
 'tracks',coalesce((select jsonb_agg(to_jsonb(t) order by t.label) from public.curriculum_tracks t join public.levels l on l.id=t.level_id where l.is_active),'[]'::jsonb),
 'subjects',coalesce((select jsonb_agg(to_jsonb(s) order by s.label) from public.subjects s where s.is_active),'[]'::jsonb),
 'links',coalesce((select jsonb_agg(to_jsonb(c)) from public.curriculum_subjects c join public.levels l on l.id=c.level_id join public.subjects s on s.id=c.subject_id where l.is_active and s.is_active),'[]'::jsonb));
$$;

create function private.validate_registration(p_level uuid,p_track uuid,p_subjects uuid[]) returns void
 language plpgsql security definer set search_path='' as $$
begin
 if not exists(select 1 from public.levels where id=p_level and is_active)
 or (exists(select 1 from public.curriculum_tracks where level_id=p_level) and p_track is null)
 or (p_track is not null and not exists(select 1 from public.curriculum_tracks where id=p_track and level_id=p_level))
 then raise exception 'INVALID_CURRICULUM'; end if;
 if coalesce(cardinality(p_subjects),0)=0 or cardinality(p_subjects)>50
 or cardinality(p_subjects)<>(select count(distinct s) from unnest(p_subjects) s)
 or exists(select 1 from unnest(p_subjects) s where not exists(
  select 1 from public.curriculum_subjects c join public.subjects sub on sub.id=c.subject_id
  where c.level_id=p_level and c.track_id is not distinct from p_track and c.subject_id=s and sub.is_active))
 then raise exception 'INVALID_SUBJECTS'; end if;
end $$;

create function private.record_registration(p_student uuid,p_level uuid,p_track uuid,p_subjects uuid[],p_personal jsonb)
 returns jsonb language plpgsql security definer set search_path='' as $$
declare r public.admission_requests; person jsonb; admin_row record;
begin
 perform 1 from public.account_access where user_id=p_student and role='student' and status in ('pending','active','rejected') for update;
 if not found then raise exception 'ACCESS_DENIED'; end if;
 perform private.validate_registration(p_level,p_track,p_subjects);
 person:=jsonb_build_object('name',trim(p_personal->>'name'),'email',lower(trim(p_personal->>'email')),
  'phone',p_personal->>'phone','guardian_name',trim(coalesce(p_personal->>'guardian_name','')),
  'guardian_phone',trim(coalesce(p_personal->>'guardian_phone','')));
 if coalesce(length(person->>'name'),0) not between 1 and 120
 or coalesce(person->>'email','') !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
 or length(person->>'email')>254
 or coalesce(person->>'phone','') !~ '^\+[1-9][0-9]{7,14}$'
 or length(person->>'guardian_name')>120
 or ((person->>'guardian_phone')<>'' and (person->>'guardian_phone') !~ '^\+[1-9][0-9]{7,14}$')
 then raise exception 'INVALID_PERSONAL_INFO'; end if;
 select * into r from public.admission_requests where student_id=p_student and level_id is not null
  and status in ('pending','admitted','partially_assigned','assigned') order by created_at desc limit 1;
 if r.id is not null then
  if r.level_id=p_level and r.track_id is not distinct from p_track and r.subject_ids @> p_subjects and r.subject_ids <@ p_subjects then return to_jsonb(r); end if;
  raise exception 'REGISTRATION_EXISTS';
 end if;
 if exists(select 1 from public.class_enrollments where student_id=p_student and status='active') then raise exception 'ALREADY_ENROLLED'; end if;
 update public.profiles set display_name=person->>'name',updated_at=now() where id=p_student;
 insert into public.student_contacts(student_id,whatsapp_number) values(p_student,person->>'phone')
 on conflict(student_id) do update set whatsapp_number=excluded.whatsapp_number;
 insert into public.admission_requests(student_id,level_id,track_id,subject_ids,personal_info)
 values(p_student,p_level,p_track,p_subjects,person) returning * into r;
 update public.account_access set status='pending' where user_id=p_student and status='rejected';
 for admin_row in select user_id from public.account_access where role='admin' and status='active' loop
  perform private.emit_notification(admin_row.user_id,'registration_pending','admission',r.id,'registration:'||r.id);
 end loop;
 return to_jsonb(r);
end $$;

create function public.submit_registration(p_level_id uuid,p_track_id uuid,p_subject_ids uuid[],p_personal_info jsonb)
 returns jsonb language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null then raise exception 'AUTH_REQUIRED'; end if;
 return private.record_registration(auth.uid(),p_level_id,p_track_id,p_subject_ids,p_personal_info);
end $$;

-- The Auth insert, contact and request either all commit or all roll back.
create or replace function private.capture_student_registration() returns trigger language plpgsql security definer set search_path='' as $$
declare info jsonb:=new.raw_user_meta_data->'registration'; phone text:=new.raw_user_meta_data->>'whatsapp_number';
begin
 update public.account_access set requires_class_assignment=true where user_id=new.id and role='student';
 if new.raw_user_meta_data ? 'requested_class_id' then raise exception 'WORKFLOW_CHANGED'; end if;
 if info is not null then
  perform private.record_registration(new.id,(info->>'level_id')::uuid,nullif(info->>'track_id','')::uuid,
   array(select jsonb_array_elements_text(info->'subject_ids'))::uuid[],
   coalesce(info->'personal_info','{}') || jsonb_build_object('email',new.email,'phone',phone,'name',new.raw_user_meta_data->>'display_name'));
 elsif phone is not null then
  if phone !~ '^\+[1-9][0-9]{7,14}$' then raise exception 'INVALID_WHATSAPP'; end if;
  insert into public.student_contacts(student_id,whatsapp_number) values(new.id,phone);
 end if;
 return new;
end $$;

create function private.registration_history() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.level_id is not null and (tg_op='INSERT' or old.status is distinct from new.status) then
  new.status_history:=coalesce(case when tg_op='INSERT' then '[]'::jsonb else old.status_history end,'[]'::jsonb)
   || jsonb_build_array(jsonb_build_object('status',new.status,'at',now(),'actor_id',auth.uid(),'message',new.public_message));
  perform private.audit('registration_'||new.status,'admission',new.id,jsonb_build_object('status',new.status));
  if tg_op='UPDATE' then perform private.emit_notification(new.student_id,'registration_'||new.status,'admission',new.id,'registration:'||new.id||':'||new.status||':'||txid_current()); end if;
 end if;
 return new;
end $$;
create trigger registration_history before insert or update on public.admission_requests for each row execute function private.registration_history();

create function public.review_registration(p_request_id uuid,p_decision text,p_message text default '') returns jsonb
 language plpgsql security definer set search_path='' as $$
declare r public.admission_requests;
begin
 perform private.assert_admin();
 select * into r from public.admission_requests where id=p_request_id and level_id is not null for update;
 if r.id is null then raise exception 'RESOURCE_NOT_FOUND'; end if;
 if p_decision not in ('admitted','rejected') or p_decision is null then raise exception 'INVALID_STATUS'; end if;
 if r.status=p_decision then return to_jsonb(r); end if;
 if r.status<>'pending' then raise exception 'INVALID_STATUS'; end if;
 if p_decision='rejected' and length(trim(coalesce(p_message,'')))=0 then raise exception 'REJECTION_REASON_REQUIRED'; end if;
 perform 1 from public.account_access where user_id=r.student_id and role='student' and status in ('pending','active','rejected') for update;
 if not found then raise exception 'ACCESS_DENIED'; end if;
 update public.admission_requests set status=p_decision,public_message=left(coalesce(p_message,''),2000),decided_by=auth.uid(),decided_at=now() where id=r.id returning * into r;
 -- Activation is deferred until the real class and subject grants exist.
 if p_decision='rejected' then update public.account_access set status='rejected' where user_id=r.student_id and status='pending'; end if;
 return to_jsonb(r);
end $$;

create function private.registration_class_matches(p_request uuid,p_class uuid) returns boolean
 language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.admission_requests r join public.classes c on c.level_id=r.level_id
 join public.academic_years y on y.id=c.academic_year_id
 where r.id=p_request and c.id=p_class and c.status='active' and y.status='active' and y.is_current
 and c.track_id is not distinct from r.track_id
 and not exists(select 1 from unnest(r.subject_ids) s where not exists(select 1 from public.class_subjects cs join public.subjects sub on sub.id=cs.subject_id where cs.class_id=c.id and cs.subject_id=s and cs.is_active and sub.is_active)));
$$;

create function public.assign_registration(p_request_id uuid,p_class_id uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare r public.admission_requests; c public.classes; e public.class_enrollments;
begin
 perform private.assert_admin();
 select * into r from public.admission_requests where id=p_request_id and level_id is not null for update;
 if r.id is null then raise exception 'RESOURCE_NOT_FOUND'; end if;
 if r.status='assigned' and exists(select 1 from public.class_enrollments where id=r.accepted_enrollment_id and class_id=p_class_id and status='active') then return to_jsonb(r); end if;
 if r.status not in ('admitted','partially_assigned') then raise exception 'INVALID_STATUS'; end if;
 perform 1 from public.account_access where user_id=r.student_id and role='student' and status in ('pending','active') for update;
 if not found then raise exception 'ACCESS_DENIED'; end if;
 select * into c from public.classes where id=p_class_id for update;
 if not private.registration_class_matches(r.id,p_class_id) then raise exception 'INCOMPATIBLE_CLASS'; end if;
 select * into e from public.class_enrollments where student_id=r.student_id and academic_year_id=c.academic_year_id and status='active' for update;
 if e.id is not null and (e.class_id<>c.id or e.admission_request_id is distinct from r.id) then raise exception 'ALREADY_ENROLLED'; end if;
 if e.id is null then
  if (select count(*) from public.class_enrollments where class_id=c.id and status='active')>=c.capacity then raise exception 'CLASS_FULL'; end if;
  insert into public.class_enrollments(student_id,class_id,academic_year_id,admission_request_id)
  values(r.student_id,c.id,c.academic_year_id,r.id) returning * into e;
 end if;
 insert into public.student_subject_access(enrollment_id,class_subject_id,class_id,granted_by)
 select e.id,cs.id,c.id,auth.uid() from public.class_subjects cs where cs.class_id=c.id and cs.is_active and cs.subject_id=any(r.subject_ids)
 on conflict(enrollment_id,class_subject_id) do update set status='active',revoked_at=null,granted_by=auth.uid(),granted_at=now();
 update public.admission_requests set status='assigned',accepted_enrollment_id=e.id where id=r.id returning * into r;
 update public.account_access set status='active',activated_at=coalesce(activated_at,now()) where user_id=r.student_id;
 return to_jsonb(r);
end $$;

-- Server-side inbox: counts and filtering cover the entire dataset, not a client page.
create function public.registration_inbox(p_query text default '',p_level_id uuid default null,p_track_id uuid default null,p_subject_id uuid default null,p_status text default '',p_offset int default 0)
 returns jsonb language plpgsql stable security definer set search_path='' as $$
declare result jsonb;
begin
 perform private.assert_admin();
 with filtered as (
 select r.*,l.label as level_label,t.label as track_label,
 (select jsonb_agg(jsonb_build_object('id',s.id,'label',s.label) order by s.label) from public.subjects s where s.id=any(r.subject_ids)) as selected_subjects
 from public.admission_requests r join public.levels l on l.id=r.level_id left join public.curriculum_tracks t on t.id=r.track_id
 where (p_level_id is null or r.level_id=p_level_id) and (p_track_id is null or r.track_id=p_track_id)
 and (p_subject_id is null or p_subject_id=any(r.subject_ids))
 and (coalesce(p_query,'')='' or strpos(lower(concat_ws(' ',r.personal_info->>'name',r.personal_info->>'email',r.personal_info->>'phone')),lower(left(p_query,200)))>0)
 ), matching as (select * from filtered where coalesce(p_status,'')='' or status=p_status or (p_status='awaiting_assignment' and status in ('admitted','partially_assigned')))
 select jsonb_build_object('rows',coalesce((select jsonb_agg(to_jsonb(page)) from (select * from matching order by created_at desc,id limit 20 offset greatest(0,p_offset)) page),'[]'::jsonb),
 'total',(select count(*) from matching),'counts',coalesce((select jsonb_object_agg(status,n) from (select status,count(*) n from filtered group by status) c),'{}'::jsonb)) into result;
 return result;
end $$;

create function public.registration_detail(p_request_id uuid) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare r public.admission_requests; result jsonb;
begin
 select * into r from public.admission_requests where id=p_request_id and level_id is not null;
 if r.id is null or (r.student_id is distinct from auth.uid() and not public.is_active_role('admin')) then raise exception 'ACCESS_DENIED'; end if;
 select to_jsonb(r)||jsonb_build_object('level_label',l.label,'track_label',t.label,
 'selected_subjects',(select jsonb_agg(jsonb_build_object('id',s.id,'label',s.label) order by s.label) from public.subjects s where s.id=any(r.subject_ids)),
 'classes',coalesce((select jsonb_agg(to_jsonb(cl)) from (
 select c.id,c.name,c.capacity,
 (select count(*) from public.class_enrollments e where e.class_id=c.id and e.status='active') as enrolled_count,
 (select jsonb_agg(jsonb_build_object('subject',s.label,'teacher',p.display_name)) from public.class_subjects cs join public.subjects s on s.id=cs.subject_id left join public.teaching_spaces ts on ts.class_subject_id=cs.id and ts.is_active left join public.profiles p on p.id=ts.teacher_id where cs.class_id=c.id and cs.is_active and cs.subject_id=any(r.subject_ids)) as teaching,
 coalesce((select jsonb_agg(distinct jsonb_build_object('id',m.id,'starts_at',m.starts_at,'ends_at',m.ends_at)) from public.meetings m join public.announcements a on a.id=m.announcement_id join public.teaching_spaces ts on (ts.id=a.teaching_space_id or ts.id=any(a.additional_space_ids)) join public.class_subjects cs on cs.id=ts.class_subject_id where cs.class_id=c.id and cs.subject_id=any(r.subject_ids) and a.status='published' and m.status='scheduled'),'[]'::jsonb) as schedule
 from public.classes c where
 (public.is_active_role('admin') and private.registration_class_matches(r.id,c.id) and ((select count(*) from public.class_enrollments e where e.class_id=c.id and e.status='active')<c.capacity or c.id=(select e.class_id from public.class_enrollments e where e.id=r.accepted_enrollment_id)))
 or exists(select 1 from public.class_enrollments e where e.id=r.accepted_enrollment_id and e.class_id=c.id and e.status='active')
 order by c.name) cl),'[]'::jsonb)) into result from public.levels l left join public.curriculum_tracks t on t.id=r.track_id where l.id=r.level_id;
 return result;
end $$;

-- Keep old administrative commands for existing records, but close the old student funnel.
create or replace function public.request_admission(p_class_id uuid) returns jsonb language plpgsql security definer set search_path='' as $$
begin raise exception 'WORKFLOW_CHANGED'; end $$;
alter function public.decide_admission(uuid,text,uuid,uuid[],text) rename to decide_legacy_admission;
revoke all on function public.decide_legacy_admission(uuid,text,uuid,uuid[],text) from public,anon,authenticated;
create function public.decide_admission(p_request_id uuid,p_decision text,p_class_id uuid default null,p_subject_ids uuid[] default '{}',p_message text default '') returns jsonb language plpgsql security definer set search_path='' as $$
begin
 perform private.assert_admin();
 if exists(select 1 from public.admission_requests where id=p_request_id and level_id is not null) then raise exception 'WORKFLOW_CHANGED'; end if;
 return public.decide_legacy_admission(p_request_id,p_decision,p_class_id,p_subject_ids,p_message);
end $$;

-- New registrations only use real assignments. Legacy purchases retain their rights.
create or replace function public.has_subject_access(p_class_subject_id uuid) returns boolean language sql stable security definer set search_path='' as $$
 select public.is_active_role('student') and exists(
 select 1 from public.class_subjects cs join public.classes c on c.id=cs.class_id
 join public.academic_years y on y.id=c.academic_year_id join public.subjects s on s.id=cs.subject_id
 where cs.id=p_class_subject_id and cs.is_active and s.is_active and c.status='active' and y.status='active' and (
 exists(select 1 from public.student_subject_access a join public.class_enrollments e on e.id=a.enrollment_id where a.class_subject_id=cs.id and a.status='active' and e.status='active' and e.student_id=auth.uid())
 or (exists(select 1 from public.account_access ac where ac.user_id=auth.uid() and not ac.requires_class_assignment)
 and not exists(select 1 from public.admission_requests r where r.student_id=auth.uid() and r.level_id is not null)
 and exists(select 1 from public.pack_orders o where o.student_id=auth.uid() and o.status='active' and o.level_id=c.level_id and cs.subject_id=any(o.subject_ids)))));
$$;

revoke all on function public.registration_catalog(),public.submit_registration(uuid,uuid,uuid[],jsonb),public.review_registration(uuid,text,text),public.assign_registration(uuid,uuid),public.registration_inbox(text,uuid,uuid,uuid,text,int),public.registration_detail(uuid),public.decide_admission(uuid,text,uuid,uuid[],text) from public,anon,authenticated;
grant execute on function public.registration_catalog() to anon,authenticated;
grant execute on function public.submit_registration(uuid,uuid,uuid[],jsonb),public.review_registration(uuid,text,text),public.assign_registration(uuid,uuid),public.registration_inbox(text,uuid,uuid,uuid,text,int),public.registration_detail(uuid),public.decide_admission(uuid,text,uuid,uuid[],text) to authenticated;
revoke all on function private.validate_registration(uuid,uuid,uuid[]),private.record_registration(uuid,uuid,uuid,uuid[],jsonb),private.registration_history(),private.registration_class_matches(uuid,uuid) from public,anon,authenticated;

-- Reuse the class editor command, adding track validation without changing its API.
alter function public.save_class(jsonb,uuid,int) rename to save_legacy_class;
revoke all on function public.save_legacy_class(jsonb,uuid,int) from public,anon,authenticated;
create function public.save_class(p_data jsonb,p_id uuid default null,p_expected_version int default null) returns jsonb language plpgsql security definer set search_path='' as $$
declare c public.classes; target_level uuid; target_track uuid; result jsonb;
begin
 perform private.assert_admin();
 if p_id is not null then select * into c from public.classes where id=p_id for update; end if;
 target_level:=coalesce((p_data->>'level_id')::uuid,c.level_id);
 target_track:=case when p_data ? 'track_id' then nullif(p_data->>'track_id','')::uuid else c.track_id end;
 if target_track is not null and not exists(select 1 from public.curriculum_tracks where id=target_track and level_id=target_level) then raise exception 'INVALID_CURRICULUM'; end if;
 if exists(select 1 from public.class_enrollments e where e.class_id=p_id and e.status='active' and e.admission_request_id is not null)
 and (target_level is distinct from c.level_id or target_track is distinct from c.track_id) then raise exception 'INCOMPATIBLE_CLASS'; end if;
 result:=public.save_legacy_class(p_data,p_id,p_expected_version);
 update public.classes set track_id=target_track where id=(result->>'id')::uuid returning to_jsonb(classes.*) into result;
 return result;
end $$;
revoke all on function public.save_class(jsonb,uuid,int) from public,anon;
grant execute on function public.save_class(jsonb,uuid,int) to authenticated;

-- Keep the workflow status consistent when existing administration tools revoke,
-- restore, end or transfer actual subject grants.
create function private.sync_registration_assignment(p_request uuid) returns void language plpgsql security definer set search_path='' as $$
declare r public.admission_requests; granted int; next_status text;
begin
 select * into r from public.admission_requests where id=p_request for update;
 if r.accepted_enrollment_id is null or r.status not in ('assigned','partially_assigned','admitted') then return; end if;
 select count(distinct cs.subject_id) into granted from public.student_subject_access a
 join public.class_enrollments e on e.id=a.enrollment_id join public.class_subjects cs on cs.id=a.class_subject_id
 join public.classes c on c.id=e.class_id join public.academic_years y on y.id=c.academic_year_id join public.subjects s on s.id=cs.subject_id
 where e.id=r.accepted_enrollment_id and e.status='active' and a.status='active' and cs.is_active and s.is_active and c.status='active' and y.status='active' and cs.subject_id=any(r.subject_ids);
 next_status:=case when granted=cardinality(r.subject_ids) then 'assigned' when granted>0 then 'partially_assigned' else 'admitted' end;
 if r.status<>next_status then update public.admission_requests set status=next_status where id=r.id; end if;
end $$;
create function private.guard_registration_grant() returns trigger language plpgsql security definer set search_path='' as $$
declare r public.admission_requests;
begin
 select ar.* into r from public.class_enrollments e join public.admission_requests ar on ar.id=e.admission_request_id where e.id=new.enrollment_id;
 if r.id is not null and new.status='active' and not exists(select 1 from public.class_subjects cs where cs.id=new.class_subject_id and cs.subject_id=any(r.subject_ids)) then raise exception 'INVALID_SUBJECTS'; end if;
 return new;
end $$;
create trigger guard_registration_grant before insert or update on public.student_subject_access for each row execute function private.guard_registration_grant();
create function private.sync_registration_grant() returns trigger language plpgsql security definer set search_path='' as $$
declare request_id uuid;
begin
 select admission_request_id into request_id from public.class_enrollments where id=case when tg_op='DELETE' then old.enrollment_id else new.enrollment_id end;
 if request_id is not null then perform private.sync_registration_assignment(request_id); end if;
 return null;
end $$;
create trigger sync_registration_grant after insert or update or delete on public.student_subject_access for each row execute function private.sync_registration_grant();
create function private.sync_registration_enrollment() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.admission_request_id is not null then perform private.sync_registration_assignment(new.admission_request_id); end if;
 return null;
end $$;
create trigger sync_registration_enrollment after update on public.class_enrollments for each row execute function private.sync_registration_enrollment();

alter function public.transfer_student(uuid,uuid,uuid[]) rename to transfer_legacy_student;
revoke all on function public.transfer_legacy_student(uuid,uuid,uuid[]) from public,anon,authenticated;
create function public.transfer_student(p_enrollment_id uuid,p_class_id uuid,p_subject_ids uuid[]) returns jsonb language plpgsql security definer set search_path='' as $$
declare e public.class_enrollments; r public.admission_requests; result jsonb;
begin
 perform private.assert_admin();
 select * into e from public.class_enrollments where id=p_enrollment_id;
 if e.admission_request_id is not null then
  select * into r from public.admission_requests where id=e.admission_request_id for update;
  if not private.registration_class_matches(r.id,p_class_id) then raise exception 'INCOMPATIBLE_CLASS'; end if;
  if exists(select 1 from unnest(p_subject_ids) sid where not exists(select 1 from public.class_subjects cs where cs.id=sid and cs.subject_id=any(r.subject_ids))) then raise exception 'INVALID_SUBJECTS'; end if;
 end if;
 result:=public.transfer_legacy_student(p_enrollment_id,p_class_id,p_subject_ids);
 if r.id is not null then
  update public.class_enrollments set admission_request_id=r.id where id=(result->>'id')::uuid;
  update public.admission_requests set accepted_enrollment_id=(result->>'id')::uuid where id=r.id;
  perform private.sync_registration_assignment(r.id);
 end if;
 return result;
end $$;
revoke all on function public.transfer_student(uuid,uuid,uuid[]) from public,anon;
grant execute on function public.transfer_student(uuid,uuid,uuid[]) to authenticated;
revoke all on function private.sync_registration_assignment(uuid),private.guard_registration_grant(),private.sync_registration_grant(),private.sync_registration_enrollment() from public,anon,authenticated;

create function private.sync_registration_catalog_change() returns trigger language plpgsql security definer set search_path='' as $$
declare item record;
begin
 for item in
  select distinct e.admission_request_id from public.class_enrollments e
  join public.classes c on c.id=e.class_id
  join public.student_subject_access a on a.enrollment_id=e.id
  join public.class_subjects cs on cs.id=a.class_subject_id
  where e.admission_request_id is not null and e.status='active' and (
   (tg_table_name='class_subjects' and cs.id=new.id) or
   (tg_table_name='classes' and c.id=new.id) or
   (tg_table_name='academic_years' and c.academic_year_id=new.id) or
   (tg_table_name='subjects' and cs.subject_id=new.id))
 loop perform private.sync_registration_assignment(item.admission_request_id); end loop;
 return null;
end $$;
create trigger sync_registration_class_subject after update of is_active on public.class_subjects for each row execute function private.sync_registration_catalog_change();
create trigger sync_registration_class after update of status on public.classes for each row execute function private.sync_registration_catalog_change();
create trigger sync_registration_year after update of status on public.academic_years for each row execute function private.sync_registration_catalog_change();
create trigger sync_registration_subject after update of is_active on public.subjects for each row execute function private.sync_registration_catalog_change();
revoke all on function private.sync_registration_catalog_change() from public,anon,authenticated;

create index registration_inbox_filters on public.admission_requests(level_id,track_id,status,created_at desc) where level_id is not null;
