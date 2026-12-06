-- Curriculum definitions are independent of yearly classes and enrolments.
create table if not exists public.curriculum_tracks (
 id uuid primary key default gen_random_uuid(),
 level_id uuid not null references public.levels(id),
 label text not null, unique(level_id,label), unique(level_id,id)
);
create table if not exists public.curriculum_subjects (
 id uuid primary key default gen_random_uuid(),
 level_id uuid not null references public.levels(id),
 track_id uuid, subject_id uuid not null references public.subjects(id),
 foreign key(level_id,track_id) references public.curriculum_tracks(level_id,id),
 unique nulls not distinct(level_id,track_id,subject_id)
);
alter table public.curriculum_tracks enable row level security;
alter table public.curriculum_subjects enable row level security;
revoke all on public.curriculum_tracks,public.curriculum_subjects from public, anon, authenticated;
grant select on public.curriculum_tracks,public.curriculum_subjects to anon,authenticated;
drop policy if exists catalog_read on public.curriculum_tracks;
create policy catalog_read on public.curriculum_tracks for select using(true);
drop policy if exists catalog_read on public.curriculum_subjects;
create policy catalog_read on public.curriculum_subjects for select using(true);

insert into public.levels(code,label,cycle,sort_order) values
 ('1AC','1re année collège','college',1),('2AC','2e année collège','college',2),('3AC','3e année collège','college',3),
 ('1AL','Tronc commun','lycee',4),('2AL','1re année bac','lycee',5),('3AL','2e année bac','lycee',6)
on conflict(code) do nothing;

-- Keep the temporary data and lock in one transaction under the migration runner.
do $$
begin
 create temporary table import_subjects(code text primary key,label text not null,subject_id uuid) on commit drop;
 insert into import_subjects(code,label) values
  ('MATH','Mathématiques'),
  ('PHY','Physique et chimie'),
  ('SVT','Sciences de la vie et de la Terre (SVT)'),
  ('AR','Arabe'),
  ('FR','Français'),
  ('ENGLISH','Anglais'),
  ('HG','Histoire-Géographie'),
  ('EI','Éducation islamique'),
  ('PHILO','Philosophie'),
  ('ECO_ORG','Économie et organisation administrative des entreprises'),
  ('COMPTA','Comptabilité et mathématiques financières'),
  ('ECO_STAT','Économie générale et statistiques'),
  ('MATH_BIOF','Mathématiques (BIOF)'),
  ('PHY_BIOF','Physique et chimie (BIOF)'),
  ('SVT_BIOF','Sciences de la vie et de la Terre (SVT) (BIOF)');
 lock table public.subjects in share row exclusive mode;
 update import_subjects i set subject_id=(
  select s.id from public.subjects s where s.label=i.label or s.code=i.code
  or (i.code='HG' and s.label in ('Études sociales','Études sociales (الاجتماعيات)'))
  order by (s.label=i.label) desc,(s.code=i.code) desc,s.id limit 1
 );
 update public.subjects s set label=i.label from import_subjects i where s.id=i.subject_id and s.label<>i.label;
 insert into public.subjects(code,label) select code,label from import_subjects where subject_id is null;
 update import_subjects i set subject_id=s.id from public.subjects s where i.subject_id is null and i.code=s.code;

 create temporary table requested(level_code text,track text,subjects text[]) on commit drop;
 insert into requested values
  ('1AC',null,array['MATH','PHY','SVT','AR','FR','ENGLISH','HG','EI']),
  ('2AC',null,array['MATH','PHY','SVT','AR','FR','ENGLISH','HG']),
  ('3AC',null,array['MATH','PHY','SVT','AR','FR','ENGLISH','HG','EI']),
  ('1AL','Sciences',array['MATH_BIOF','PHY_BIOF','SVT','AR','FR']),
  ('1AL','Lettres et sciences humaines',array['FR']),
  ('2AL','Sciences mathématiques',array['MATH_BIOF','PHY_BIOF','SVT_BIOF','AR','FR','HG','EI']),
  ('2AL','Sciences expérimentales',array['AR','FR','HG','EI','MATH_BIOF','PHY_BIOF','SVT']),
  ('2AL','Sciences et technologies électriques',array['AR','FR','HG','EI','MATH_BIOF','PHY_BIOF']),
  ('2AL','Sciences économiques et gestion',array['AR','FR','HG','EI','ECO_ORG','COMPTA','ECO_STAT']),
  ('2AL','Lettres et sciences humaines',array['MATH','FR','EI']),
  ('3AL','Sciences mathématiques A',array['MATH_BIOF','PHY_BIOF','SVT_BIOF','ENGLISH','PHILO']),
  ('3AL','Sciences mathématiques B',array['MATH_BIOF','PHY_BIOF','ENGLISH','PHILO']),
  ('3AL','Sciences physiques',array['ENGLISH','PHILO','MATH_BIOF','PHY_BIOF','SVT_BIOF']),
  ('3AL','Sciences de la vie et de la Terre (SVT)',array['ENGLISH','PHILO','MATH_BIOF','PHY_BIOF','SVT_BIOF']),
  ('3AL','Sciences et technologies électriques',array['ENGLISH','PHILO','MATH_BIOF','PHY_BIOF']),
  ('3AL','Sciences et technologies mécaniques',array['ENGLISH','PHILO','MATH_BIOF','PHY_BIOF']),
  ('3AL','Sciences économiques',array['ENGLISH','PHILO','MATH','HG','ECO_ORG','COMPTA','ECO_STAT']),
  ('3AL','Sciences de gestion comptable (SGC)',array['ENGLISH','PHILO','MATH','HG','ECO_ORG','COMPTA','ECO_STAT']),
  ('3AL','Lettres',array['AR','ENGLISH','HG','PHILO']),
  ('3AL','Sciences humaines',array['AR','ENGLISH','HG','PHILO']);
 insert into public.curriculum_tracks(level_id,label)
 select l.id,r.track from requested r join public.levels l on l.code=r.level_code where r.track is not null
 on conflict(level_id,label) do nothing;

 create temporary view expected_links as
 select l.id as level_id,t.id as track_id,i.subject_id from requested r
 join public.levels l on l.code=r.level_code
 left join public.curriculum_tracks t on t.level_id=l.id and t.label=r.track
 cross join lateral unnest(r.subjects) subject(code)
 join import_subjects i on i.code=subject.code;

 insert into public.curriculum_subjects(level_id,track_id,subject_id)
 select level_id,track_id,subject_id from expected_links on conflict do nothing;

 if (select count(*) from expected_links) <> (select sum(cardinality(subjects)) from requested)
  or exists(select * from expected_links except select level_id,track_id,subject_id from public.curriculum_subjects)
 then
  raise exception 'Catalogue incomplet';
 end if;
 drop view expected_links;
end $$;

create or replace view private.catalog_subjects as
 select distinct c.level_id,s.id,s.code,s.label
 from public.class_subjects cs join public.classes c on c.id=cs.class_id
 join public.academic_years y on y.id=c.academic_year_id
 join public.levels l on l.id=c.level_id join public.subjects s on s.id=cs.subject_id
 where cs.is_active and c.status='active' and y.status='active' and l.is_active and s.is_active
 union
 select a.level_id,s.id,s.code,s.label from public.curriculum_subjects a
 join public.levels l on l.id=a.level_id join public.subjects s on s.id=a.subject_id
 where l.is_active and s.is_active;
