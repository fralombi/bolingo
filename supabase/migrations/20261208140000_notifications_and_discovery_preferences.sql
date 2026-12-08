begin;

alter table public.profiles
  add column if not exists preferred_genders text[] not null default '{}'::text[],
  add column if not exists country text not null default '',
  add column if not exists search_scope text not null default 'radius',
  add column if not exists search_country text not null default '';

alter table public.profiles
  add constraint profiles_country_length_check
    check (char_length(country) <= 100),
  add constraint profiles_search_scope_check
    check (search_scope in ('radius', 'country', 'all')),
  add constraint profiles_search_country_length_check
    check (char_length(search_country) <= 100);

update public.profiles
set country = case
  when lower(city) in ('paris', 'lyon', 'lille', 'marseille', 'nantes', 'nice', 'toulouse')
    then 'France'
  when lower(city) = 'bruxelles' then 'Belgique'
  when lower(city) in (
    'agadir',
    'beni mellal',
    'casablanca',
    'dakhla',
    'el jadida',
    'essaouira',
    'fès',
    'kenitra',
    'laâyoune',
    'marrakech',
    'meknès',
    'mohammedia',
    'nador',
    'oujda',
    'rabat',
    'safi',
    'salé',
    'tanger',
    'tétouan'
  ) then 'Maroc'
  else ''
end
where country = '';

alter table public.demo_profiles
  add column if not exists country text not null default '';

update public.demo_profiles
set country = case
  when lower(city) in ('paris', 'lyon') then 'France'
  when lower(city) = 'bruxelles' then 'Belgique'
  else 'Maroc'
end;

grant update (
  preferred_genders,
  country,
  search_scope,
  search_country
) on table public.profiles to authenticated;

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references auth.users (id) on delete cascade,
  actor_id uuid not null references auth.users (id) on delete cascade,
  event_type text not null check (
    event_type in (
      'like',
      'match',
      'message',
      'activity_proposal',
      'proposal_accepted',
      'proposal_declined'
    )
  ),
  match_id uuid references public.matches (id) on delete cascade,
  created_at timestamptz not null default now(),
  read_at timestamptz,
  check (recipient_id <> actor_id)
);

create index notifications_recipient_unread_idx
  on public.notifications (recipient_id, created_at desc)
  where read_at is null;

alter table public.notifications enable row level security;
revoke all on table public.notifications from public, anon, authenticated;
grant select on table public.notifications to authenticated;
grant update (read_at) on table public.notifications to authenticated;

create policy "Users can view their own notifications"
  on public.notifications
  for select
  to authenticated
  using (recipient_id = (select auth.uid()));

create policy "Users can mark their own notifications read"
  on public.notifications
  for update
  to authenticated
  using (recipient_id = (select auth.uid()) and read_at is null)
  with check (recipient_id = (select auth.uid()) and read_at is not null);

create or replace function public.notify_like_received()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.notifications (recipient_id, actor_id, event_type)
  values (new.recipient_id, new.sender_id, 'like');
  return new;
end;
$$;

create trigger likes_create_notification
  after insert on public.likes
  for each row
  execute function public.notify_like_received();

create or replace function public.notify_match_created()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.notifications (recipient_id, actor_id, event_type, match_id)
  values
    (new.user_low_id, new.user_high_id, 'match', new.id),
    (new.user_high_id, new.user_low_id, 'match', new.id);
  return new;
end;
$$;

create trigger matches_create_notifications
  after insert on public.matches
  for each row
  execute function public.notify_match_created();

create or replace function public.notify_message_received()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.notifications (recipient_id, actor_id, event_type, match_id)
  select case
      when m.user_low_id = new.sender_id then m.user_high_id
      else m.user_low_id
    end,
    new.sender_id,
    'message',
    new.match_id
  from public.matches m
  where m.id = new.match_id;
  return new;
end;
$$;

create trigger messages_create_notifications
  after insert on public.messages
  for each row
  execute function public.notify_message_received();

create or replace function public.notify_activity_proposal()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  recipient uuid;
begin
  select case
      when m.user_low_id = new.proposer_id then m.user_high_id
      else m.user_low_id
    end
  into recipient
  from public.matches m
  where m.id = new.match_id;

  if recipient is not null then
    insert into public.notifications (recipient_id, actor_id, event_type, match_id)
    values (recipient, new.proposer_id, 'activity_proposal', new.match_id);
  end if;
  return new;
end;
$$;

create trigger activity_proposals_create_notifications
  after insert on public.activity_proposals
  for each row
  execute function public.notify_activity_proposal();

create or replace function public.notify_activity_proposal_response()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  responder uuid;
  response_type text;
begin
  if old.status = 'pending' and new.status in ('accepted', 'declined') then
    select case
        when m.user_low_id = new.proposer_id then m.user_high_id
        else m.user_low_id
      end
    into responder
    from public.matches m
    where m.id = new.match_id;

    response_type := case
      when new.status = 'accepted' then 'proposal_accepted'
      else 'proposal_declined'
    end;

    if responder is not null then
      insert into public.notifications (
        recipient_id,
        actor_id,
        event_type,
        match_id
      )
      values (new.proposer_id, responder, response_type, new.match_id);
    end if;
  end if;
  return new;
end;
$$;

create trigger activity_proposals_response_notifications
  after update of status on public.activity_proposals
  for each row
  execute function public.notify_activity_proposal_response();

create or replace function public.remove_like(target_user uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid := auth.uid();
begin
  if current_user_id is null then
    raise exception 'Authentication required';
  end if;
  if target_user = current_user_id then
    raise exception 'Cannot remove a like from your own profile';
  end if;
  if exists (
    select 1
    from public.matches m
    where m.user_low_id = least(current_user_id, target_user)
      and m.user_high_id = greatest(current_user_id, target_user)
  ) then
    raise exception 'A like cannot be removed after a match';
  end if;

  delete from public.likes
  where sender_id = current_user_id
    and recipient_id = target_user;

  if not found then
    raise exception 'Like not found';
  end if;

  update public.notifications as n
  set read_at = coalesce(n.read_at, now())
  where n.recipient_id = target_user
    and n.actor_id = current_user_id
    and n.event_type = 'like';
end;
$$;

revoke all on function public.notify_like_received() from public, anon, authenticated;
revoke all on function public.notify_match_created() from public, anon, authenticated;
revoke all on function public.notify_message_received() from public, anon, authenticated;
revoke all on function public.notify_activity_proposal() from public, anon, authenticated;
revoke all on function public.notify_activity_proposal_response()
  from public, anon, authenticated;
revoke all on function public.remove_like(uuid) from public, anon;
grant execute on function public.remove_like(uuid) to authenticated;

do $$
begin
  if exists (
    select 1 from pg_publication where pubname = 'supabase_realtime'
  ) and not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'notifications'
  ) then
    alter publication supabase_realtime add table public.notifications;
  end if;
end;
$$;

commit;
