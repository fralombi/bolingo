begin;

create table public.profile_private (
  user_id uuid primary key references public.profiles (user_id) on delete cascade,
  birth_date date
);

alter table public.profile_private enable row level security;
revoke all on table public.profile_private from public, anon, authenticated;
grant select, insert, update on table public.profile_private to authenticated;

create policy "Users can manage their own private profile"
  on public.profile_private
  for all
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

commit;
