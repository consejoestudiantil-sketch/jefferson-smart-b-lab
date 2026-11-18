create table public.settings (
  id boolean primary key default true check (id),
  allowed_domains text[] not null default array['jefferson.edu.co'],
  grades text[] not null default array['1°','2°','3°','4°','5°','6°','7°','8°','9°','10°','11°','12°','Docente o personal del colegio'],
  max_enrollments integer not null default 1 check (max_enrollments > 0)
);
insert into public.settings default values;

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  google_sub text not null unique,
  email text not null unique,
  name text not null,
  grade text,
  consent_at timestamptz,
  role text not null default 'participant' check (role in ('participant','editor','admin'))
);
create table public.site_sessions (
  token_hash text primary key,
  profile_id uuid not null references public.profiles on delete cascade,
  expires_at timestamptz not null
);
create index on public.site_sessions (profile_id);

create table public.bootcamps (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  starts_at timestamptz,
  location text,
  capacity integer check (capacity > 0),
  opens_at timestamptz,
  closes_at timestamptz,
  registration_enabled boolean not null default false,
  published boolean not null default false,
  is_example boolean not null default false,
  check (opens_at is null or closes_at is null or opens_at < closes_at)
);
create table public.enrollments (
  profile_id uuid not null references public.profiles on delete cascade,
  bootcamp_id uuid not null references public.bootcamps on delete cascade,
  created_at timestamptz not null default now(),
  primary key (profile_id, bootcamp_id)
);
create index on public.enrollments (bootcamp_id);
alter table public.settings enable row level security;
alter table public.profiles enable row level security;
alter table public.site_sessions enable row level security;
alter table public.bootcamps enable row level security;
alter table public.enrollments enable row level security;
revoke all on public.settings, public.profiles, public.site_sessions, public.bootcamps, public.enrollments from anon, authenticated;
grant select, insert, update, delete on public.settings, public.profiles, public.site_sessions, public.bootcamps, public.enrollments to service_role;

create function public.registration_open(c public.bootcamps) returns boolean
language sql stable set search_path = '' as $$
  select c.published and c.registration_enabled
    and (c.opens_at is null or c.opens_at <= statement_timestamp())
    and (c.closes_at is null or c.closes_at > statement_timestamp());
$$;

create function public.change_enrollment(person uuid, target uuid, previous uuid default null, include_examples boolean default false)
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

create function public.list_bootcamps(include_examples boolean default false)
returns table (
  id uuid, title text, description text, starts_at timestamptz, location text,
  registration_enabled boolean, registration_open boolean, spots bigint
)
language sql stable set search_path = '' as $$
  select c.id, c.title, c.description, c.starts_at, c.location, c.registration_enabled,
    public.registration_open(c), case when c.capacity is not null then greatest(0, c.capacity - count(e.profile_id)) end
  from public.bootcamps c left join public.enrollments e on e.bootcamp_id = c.id
  where c.published and (not c.is_example or include_examples)
  group by c.id order by c.starts_at nulls last, c.title;
$$;
revoke execute on function public.registration_open(public.bootcamps),
  public.change_enrollment(uuid,uuid,uuid,boolean), public.list_bootcamps(boolean) from public, anon, authenticated;
grant execute on function public.registration_open(public.bootcamps),
  public.change_enrollment(uuid,uuid,uuid,boolean), public.list_bootcamps(boolean) to service_role;
