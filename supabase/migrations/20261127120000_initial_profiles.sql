begin;

create table public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default ''
    check (char_length(display_name) <= 50),
  age smallint
    check (age is null or age between 18 and 120),
  city text not null default ''
    check (char_length(city) <= 100),
  bio text not null default ''
    check (char_length(bio) <= 500),
  occupation text not null default ''
    check (char_length(occupation) <= 100),
  education text not null default ''
    check (char_length(education) <= 120),
  height text not null default ''
    check (char_length(height) <= 20),
  languages text[] not null default '{}'::text[],
  interests text[] not null default '{}'::text[],
  lifestyle text[] not null default '{}'::text[],
  looking_for text not null default ''
    check (char_length(looking_for) <= 300),
  is_discoverable boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

revoke all on table public.profiles from public, anon, authenticated;
grant select on table public.profiles to authenticated;
grant update (
  display_name,
  age,
  city,
  bio,
  occupation,
  education,
  height,
  languages,
  interests,
  lifestyle,
  looking_for,
  is_discoverable
) on table public.profiles to authenticated;

create policy "Authenticated users can view their own or discoverable profiles"
  on public.profiles
  for select
  to authenticated
  using (
    user_id = (select auth.uid())
    or (
      is_discoverable
      and (select auth.uid()) is not null
    )
  );

create policy "Users can update their own profile"
  on public.profiles
  for update
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row
  execute function public.set_updated_at();

revoke all on function public.set_updated_at() from public, anon, authenticated;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (user_id, display_name)
  values (
    new.id,
    left(coalesce(new.raw_user_meta_data ->> 'display_name', ''), 50)
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

revoke all on function public.handle_new_user() from public, anon, authenticated;

commit;
