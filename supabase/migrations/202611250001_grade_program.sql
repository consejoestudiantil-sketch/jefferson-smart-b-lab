begin;
alter table public.bootcamps add column required_grade text;

-- Una inscripción reserva toda la jornada del grado, incluidos sus bloques.
insert into public.bootcamps
  (id, required_grade, title, description, location, starts_at, published, registration_enabled, closes_at)
select id::uuid, grade, title, partner, room, timestamptz '2026-11-30 13:20 America/Bogota',
  true, true, timestamptz '2026-11-30 14:45 America/Bogota'
from (values
  ('20261130-0000-4000-8000-000000000009','9°','Bootcamp de 9.º','For Beyond y Concept Academy',null),
  ('20261130-0000-4000-8000-000000000010','10°','Bootcamp de 10.º','Pontificia Universidad Javeriana','Salones 10A y 10B'),
  ('20261130-0000-4000-8000-000000000011','11°','Bootcamp de 11.º','Universidad Autónoma de Occidente (UAO)','Teatro'),
  ('20261130-0000-4000-8000-000000000012','12°','Bootcamp de 12.º','Universidad ICESI','Salones 12A y 12B')
) as program(id,grade,title,partner,room);

-- Serializado con el bloqueo del perfil en change_enrollment.
create function public.protect_enrolled_grade() returns trigger
language plpgsql set search_path = '' as $$
begin
  if exists (
    select 1 from public.enrollments e join public.bootcamps c on c.id = e.bootcamp_id
    where e.profile_id = old.id and c.required_grade is not null
      and c.required_grade is distinct from new.grade and public.registration_open(c)
  ) then
    raise exception 'enrolled_grade_conflict' using errcode = 'P0001';
  end if;
  return new;
end;
$$;
create trigger protect_enrolled_grade before update of grade on public.profiles
for each row when (old.grade is distinct from new.grade) execute function public.protect_enrolled_grade();

create or replace function public.change_enrollment(person uuid, target uuid, previous uuid default null, include_examples boolean default false)
returns text language plpgsql set search_path = '' as $$
declare
  config public.settings;
  profile public.profiles;
  workshop public.bootcamps;
begin
  select * into config from public.settings where id for share;
  select * into profile from public.profiles where id = person for update;
  if not found or profile.consent_at is null or profile.grade is null
    or not (split_part(profile.email,'@',2) = any(config.allowed_domains)) then
    return 'profile_required';
  end if;
  if target is null and previous is null then return 'unavailable'; end if;
  -- Acquire both workshop locks in a consistent order, including during swaps.
  perform id from public.bootcamps where id in (target, previous) order by id for update;

  if target is not null and exists (
    select 1 from public.enrollments where profile_id = person and bootcamp_id = target
  ) then return 'enrolled'; end if;

  if previous is not null then
    select * into workshop from public.bootcamps where id = previous;
    if not found or not public.registration_open(workshop)
      or (workshop.is_example and not include_examples) then return 'unavailable'; end if;
    if not exists (
      select 1 from public.enrollments where profile_id = person and bootcamp_id = previous
    ) then return 'unavailable'; end if;
  end if;

  if target is not null then
    select * into workshop from public.bootcamps where id = target;
    if not found or not public.registration_open(workshop)
      or (workshop.is_example and not include_examples) then return 'unavailable'; end if;
    if workshop.required_grade is not null and workshop.required_grade <> profile.grade then
      return 'wrong_grade';
    end if;
    if workshop.capacity is not null and workshop.capacity <= (
      select count(*) from public.enrollments where bootcamp_id = target
    ) then return 'full'; end if;
    if config.max_enrollments <= (
      select count(*) from public.enrollments where profile_id = person
      and bootcamp_id is distinct from previous
    ) then return 'limit'; end if;
  end if;

  if previous is not null then
    delete from public.enrollments where profile_id = person and bootcamp_id = previous;
  end if;
  if target is null then return 'cancelled'; end if;
  insert into public.enrollments (profile_id, bootcamp_id) values (person, target);
  return 'enrolled';
end;
$$;

commit;
