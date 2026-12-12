-- Keep historical assignments, including existing co-teachers. Each newly
-- occupied or reactivated space must claim a currently free class subject.
create function private.check_teacher_assignment() returns trigger
language plpgsql set search_path = '' as $$
begin
  if tg_op = 'UPDATE' then
    if old.is_active and old.class_subject_id = new.class_subject_id
                     and old.teacher_id = new.teacher_id then
      return null;
    end if;
  end if;

  -- Serialize competing claims, including requests from different admins.
  perform 1 from public.class_subjects
    where id = new.class_subject_id for no key update;
  if exists (
    select 1 from public.teaching_spaces
    where class_subject_id = new.class_subject_id and is_active and id <> new.id
  ) then
    raise exception 'CLASS_SUBJECT_ALREADY_ASSIGNED';
  end if;
  return null;
end;
$$;

revoke all on function private.check_teacher_assignment() from public, anon, authenticated;

create trigger check_teacher_assignment
after insert or update of is_active, class_subject_id, teacher_id on public.teaching_spaces
for each row when (new.is_active) execute function private.check_teacher_assignment();
