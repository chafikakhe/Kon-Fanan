-- Keep existing level IDs and update only the former default labels.
update public.levels as level
set label = renamed.label
from (values
  ('1AL', '1ère année lycée', 'Tronc commun'),
  ('2AL', '2ème année lycée', '1ère année bac'),
  ('3AL', '3ème année lycée', '2ème année bac')
) as renamed(code, previous_label, label)
where level.code = renamed.code
  and level.label = renamed.previous_label;
