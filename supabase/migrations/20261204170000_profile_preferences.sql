begin;

alter table public.profiles
  add column if not exists gender text not null default '',
  add column if not exists sexual_orientation text not null default '',
  add column if not exists preferred_orientations text[] not null default '{}'::text[],
  add column if not exists search_radius_km smallint not null default 50;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.profiles'::regclass
      and conname = 'profiles_gender_length_check'
  ) then
    alter table public.profiles
      add constraint profiles_gender_length_check check (char_length(gender) <= 30);
  end if;
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.profiles'::regclass
      and conname = 'profiles_sexual_orientation_length_check'
  ) then
    alter table public.profiles
      add constraint profiles_sexual_orientation_length_check
      check (char_length(sexual_orientation) <= 50);
  end if;
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.profiles'::regclass
      and conname = 'profiles_search_radius_km_range_check'
  ) then
    alter table public.profiles
      add constraint profiles_search_radius_km_range_check
      check (search_radius_km between 1 and 500);
  end if;
end;
$$;

alter table public.demo_profiles
  add column if not exists gender text not null default '',
  add column if not exists sexual_orientation text not null default '';

update public.demo_profiles
set gender = 'Femme',
    sexual_orientation = case id
      when 'maya' then 'Bisexuel(le)'
      else 'Hétérosexuel(le)'
    end
where id in ('aicha', 'maya', 'ines');

grant update (
  gender,
  sexual_orientation,
  preferred_orientations,
  search_radius_km
) on table public.profiles to authenticated;

commit;
