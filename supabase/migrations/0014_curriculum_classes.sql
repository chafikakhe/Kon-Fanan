-- Provision the 2026–2027 teaching groups from the imported curriculum.
alter table public.classes add column track_id uuid;
alter table public.classes add constraint classes_track_level_fk
  foreign key(level_id, track_id) references public.curriculum_tracks(level_id, id);

insert into public.academic_years(label,starts_on,ends_on,is_current)
values ('2026–2027','2026-09-01','2027-07-31',not exists(select 1 from public.academic_years where is_current))
on conflict(label) do nothing;

do $$
declare
  y uuid;
  group_row record;
  class_key uuid;
begin
  lock table public.classes in share row exclusive mode;
  select id into strict y from public.academic_years where label='2026–2027' and status='active';
  if exists(select 1 from public.class_enrollments where academic_year_id=y and status='active'
            group by class_id having count(*)>20) then
    raise exception 'Capacity below existing enrolment';
  end if;
  for group_row in
    select distinct l.id as level_id, r.track_id,
      concat_ws(' · ',l.label,t.label) as class_name, l.code, t.label as track_label
    from public.curriculum_subjects r join public.levels l on l.id=r.level_id
    left join public.curriculum_tracks t on t.id=r.track_id
  loop
    select id into class_key from public.classes c where c.academic_year_id=y and c.level_id=group_row.level_id
      and (c.name=group_row.class_name or
        (group_row.code='2AL' and group_row.track_label='Sciences expérimentales' and trim(lower(c.name))='1er annee bac sc ex'));
    if class_key is null then
      insert into public.classes(academic_year_id,level_id,track_id,name,capacity)
      values(y,group_row.level_id,group_row.track_id,group_row.class_name,20) returning id into class_key;
    else
      update public.classes set name=group_row.class_name,track_id=group_row.track_id,capacity=20,
        row_version=row_version+1,updated_at=now() where id=class_key;
    end if;
    insert into public.class_subjects(class_id,subject_id)
    select class_key,subject_id from public.curriculum_subjects
    where level_id=group_row.level_id and track_id is not distinct from group_row.track_id
    on conflict(class_id,subject_id) do update set is_active=true;
  end loop;
  update public.classes set capacity=20,row_version=row_version+1,updated_at=now()
  where academic_year_id=y and status='active' and capacity<>20;
end $$;
