create or replace function public.assign_teacher_groups(p_teacher_id uuid, p_class_subject_ids uuid[])
returns integer language plpgsql security definer set search_path='' as $$
declare selected_group_id uuid; added integer := 0;
begin
  perform private.assert_admin();
  for selected_group_id in select distinct id from unnest(p_class_subject_ids) as selected(id) order by id loop
    if not exists (select 1 from public.class_subjects cs join public.classes c on c.id=cs.class_id
      where cs.id=selected_group_id and cs.is_active and c.status='active') then
      raise exception 'INVALID_SUBJECTS';
    end if;
    if not exists (select 1 from public.teaching_spaces
      where teacher_id=p_teacher_id and class_subject_id=selected_group_id and is_active) then
      perform public.assign_teacher(p_teacher_id,selected_group_id,true);
      added := added+1;
    end if;
  end loop;
  return added;
end $$;
revoke all on function public.assign_teacher_groups(uuid,uuid[]) from public,anon;
grant execute on function public.assign_teacher_groups(uuid,uuid[]) to authenticated;
