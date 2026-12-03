begin;

alter table public.profiles
  add column proposed_activities jsonb not null default '[]'::jsonb
    check (
      jsonb_typeof(proposed_activities) = 'array'
      and jsonb_array_length(proposed_activities) <= 10
    ),
  add column likes_used smallint not null default 0
    check (likes_used between 0 and 50),
  add column last_like_at timestamptz;

grant update (proposed_activities) on table public.profiles to authenticated;

create table public.demo_profiles (
  id text primary key,
  display_name text not null,
  age smallint not null check (age between 18 and 120),
  city text not null,
  bio text not null,
  occupation text not null,
  education text not null,
  height text not null,
  languages text[] not null default '{}'::text[],
  interests text[] not null default '{}'::text[],
  lifestyle text[] not null default '{}'::text[],
  looking_for text not null,
  proposed_activities jsonb not null default '[]'::jsonb
    check (jsonb_typeof(proposed_activities) = 'array'),
  photo_urls text[] not null default '{}'::text[],
  is_demo boolean not null default true check (is_demo),
  created_at timestamptz not null default now()
);

alter table public.demo_profiles enable row level security;
revoke all on table public.demo_profiles from public, anon, authenticated;
grant select on table public.demo_profiles to authenticated;
create policy "Authenticated users can view example profiles"
  on public.demo_profiles
  for select
  to authenticated
  using (is_demo);

insert into public.demo_profiles (
  id, display_name, age, city, bio, occupation, education, height,
  languages, interests, lifestyle, looking_for, proposed_activities, photo_urls
) values
  (
    'aicha', 'Aïcha', 27, 'Paris',
    'Toujours partante pour un brunch, une expo ou une escapade improvisée.',
    'Architecte d’intérieur', 'Master en design', '1,68 m',
    array['Français', 'Lingala', 'Anglais'],
    array['Voyages', 'Cuisine', 'Afrobeat'],
    array['Ne fume pas', 'Sport le week-end'],
    'Une relation sérieuse, en prenant le temps de se connaître.',
    '[{"activity":"Brunch","days":["Samedi","Dimanche"],"times":["11:00","13:00"]},{"activity":"Expo et café","days":["Mercredi","Samedi"],"times":["15:00","17:00"]},{"activity":"Balade au parc","days":["Samedi","Dimanche"],"times":["10:00","16:00"]}]'::jsonb,
    array['https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1200&q=85']
  ),
  (
    'maya', 'Maya', 29, 'Lyon',
    'Je collectionne les beaux livres et les bonnes adresses.',
    'Photographe', 'École de photographie', '1,70 m',
    array['Français', 'Anglais'],
    array['Lecture', 'Photo', 'Nature'],
    array['Ne fume pas', 'Aime les balades'],
    'Une belle complicité et des projets à partager.',
    '[{"activity":"Promenade photo","days":["Samedi","Dimanche"],"times":["10:00","14:00"]},{"activity":"Café-librairie","days":["Mercredi","Samedi"],"times":["16:00","18:00"]}]'::jsonb,
    array['https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=1200&q=85']
  ),
  (
    'ines', 'Inès', 26, 'Paris',
    'Danser, rire et découvrir de nouveaux endroits : mon trio gagnant.',
    'Cheffe de projet', 'Master en communication', '1,65 m',
    array['Français', 'Espagnol'],
    array['Danse', 'Musique', 'Voyages'],
    array['Ne fume pas', 'Danseuse passionnée'],
    'Une rencontre sincère, sans se mettre la pression.',
    '[{"activity":"Cours de danse","days":["Vendredi","Samedi"],"times":["19:00","20:30"]},{"activity":"Café en terrasse","days":["Samedi","Dimanche"],"times":["11:00","15:00"]}]'::jsonb,
    array['https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=1200&q=85']
  )
on conflict (id) do update set
  display_name = excluded.display_name,
  age = excluded.age,
  city = excluded.city,
  bio = excluded.bio,
  occupation = excluded.occupation,
  education = excluded.education,
  height = excluded.height,
  languages = excluded.languages,
  interests = excluded.interests,
  lifestyle = excluded.lifestyle,
  looking_for = excluded.looking_for,
  proposed_activities = excluded.proposed_activities,
  photo_urls = excluded.photo_urls,
  is_demo = true;

create table public.profile_photos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (user_id) on delete cascade,
  storage_path text not null unique,
  position smallint not null check (position between 0 and 5),
  created_at timestamptz not null default now(),
  constraint profile_photos_user_id_position_key unique (user_id, position)
    deferrable initially immediate,
  unique (user_id, storage_path)
);

create index profile_photos_user_position_idx
  on public.profile_photos (user_id, position);

alter table public.profile_photos enable row level security;
revoke all on table public.profile_photos from public, anon, authenticated;
grant select, insert, delete on table public.profile_photos to authenticated;
grant update (position) on table public.profile_photos to authenticated;

create policy "Users can view photos of their own or discoverable profiles"
  on public.profile_photos
  for select
  to authenticated
  using (
    user_id = (select auth.uid())
    or exists (
      select 1
      from public.profiles p
      where p.user_id = profile_photos.user_id
        and p.is_discoverable
    )
  );

create policy "Users can add photos to their own profile"
  on public.profile_photos
  for insert
  to authenticated
  with check (
    user_id = (select auth.uid())
    and (storage_path like (select auth.uid()::text) || '/%')
  );

create policy "Users can reorder their own photos"
  on public.profile_photos
  for update
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create or replace function public.validate_discoverable_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.is_discoverable and (
    new.age is null
    or new.age < 18
    or btrim(new.display_name) = ''
    or btrim(new.city) = ''
    or not exists (
      select 1
      from public.profile_photos p
      where p.user_id = new.user_id
    )
  ) then
    raise exception 'Add a valid age, name, city, and at least one photo before publishing';
  end if;
  return new;
end;
$$;

create trigger profiles_validate_discoverability
  before insert or update of is_discoverable, age, display_name, city
  on public.profiles
  for each row
  execute function public.validate_discoverable_profile();

revoke all on function public.validate_discoverable_profile() from public, anon, authenticated;

create or replace function public.prevent_removing_last_discoverable_photo()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if exists (
    select 1 from public.profiles p
    where p.user_id = old.user_id
      and p.is_discoverable
  ) and (
    select count(*) from public.profile_photos p
    where p.user_id = old.user_id
  ) <= 1 then
    raise exception 'Hide your profile before removing its last photo';
  end if;
  return old;
end;
$$;

create trigger profile_photos_require_cover_when_discoverable
  before delete on public.profile_photos
  for each row
  execute function public.prevent_removing_last_discoverable_photo();

revoke all on function public.prevent_removing_last_discoverable_photo()
  from public, anon, authenticated;

create policy "Users can remove their own photos"
  on public.profile_photos
  for delete
  to authenticated
  using (user_id = (select auth.uid()));

create or replace function public.reorder_profile_photos(photo_ids uuid[])
returns void
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
declare
  actor_id uuid := auth.uid();
  owned_photo_count integer;
begin
  if actor_id is null then
    raise exception 'Authentication required';
  end if;
  if photo_ids is null then
    raise exception 'Invalid photo order';
  end if;
  if cardinality(photo_ids) > 6
     or cardinality(photo_ids) <> (
       select count(distinct photo_id)
       from unnest(photo_ids) as requested(photo_id)
     ) then
    raise exception 'Invalid photo order';
  end if;

  select count(*) into owned_photo_count
  from public.profile_photos p
  where p.user_id = actor_id;
  if owned_photo_count <> cardinality(photo_ids)
     or exists (
       select 1
       from unnest(photo_ids) as requested(photo_id)
       where not exists (
         select 1 from public.profile_photos p
         where p.id = requested.photo_id and p.user_id = actor_id
       )
     ) then
    raise exception 'Photo list does not match your profile';
  end if;

  set constraints profile_photos_user_id_position_key deferred;
  update public.profile_photos p
  set position = (requested.ordinality - 1)::smallint
  from unnest(photo_ids) with ordinality as requested(photo_id, ordinality)
  where p.id = requested.photo_id
    and p.user_id = actor_id;
end;
$$;

revoke all on function public.reorder_profile_photos(uuid[]) from public, anon;
grant execute on function public.reorder_profile_photos(uuid[]) to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'profile-photos',
  'profile-photos',
  false,
  8388608,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "Users can view photos for discoverable profiles"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'profile-photos'
    and (
      (storage.foldername(name))[1] = (select auth.uid()::text)
      or exists (
        select 1 from public.profiles p
        where p.user_id::text = (storage.foldername(name))[1]
          and p.is_discoverable
      )
    )
  );

create policy "Users can upload photos to their own folder"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'profile-photos'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
    and exists (
      select 1 from public.profile_photos p
      where p.user_id = (select auth.uid())
        and p.storage_path = name
    )
  );

create policy "Users can update photos in their own folder"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'profile-photos'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  )
  with check (
    bucket_id = 'profile-photos'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  );

create policy "Users can delete photos in their own folder"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'profile-photos'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  );

create table public.user_blocks (
  blocker_id uuid not null references auth.users (id) on delete cascade,
  blocked_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);

create index user_blocks_blocked_id_idx on public.user_blocks (blocked_id);

alter table public.user_blocks enable row level security;
revoke all on table public.user_blocks from public, anon, authenticated;
grant select, insert, delete on table public.user_blocks to authenticated;

create policy "Users can view blocks involving their account"
  on public.user_blocks
  for select
  to authenticated
  using (
    blocker_id = (select auth.uid())
    or blocked_id = (select auth.uid())
  );

create policy "Users can block other accounts"
  on public.user_blocks
  for insert
  to authenticated
  with check (
    blocker_id = (select auth.uid())
    and blocked_id <> (select auth.uid())
  );

create policy "Users can remove blocks they created"
  on public.user_blocks
  for delete
  to authenticated
  using (blocker_id = (select auth.uid()));

create table public.user_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references auth.users (id) on delete cascade,
  reported_id uuid not null references auth.users (id) on delete cascade,
  reason text not null check (
    reason in (
      'Faux profil ou usurpation',
      'Comportement inapproprié',
      'Photo ou contenu inapproprié',
      'Autre motif'
    )
  ),
  created_at timestamptz not null default now(),
  check (reporter_id <> reported_id)
);

alter table public.user_reports enable row level security;
revoke all on table public.user_reports from public, anon, authenticated;
grant insert on table public.user_reports to authenticated;

create policy "Users can submit reports about other accounts"
  on public.user_reports
  for insert
  to authenticated
  with check (
    reporter_id = (select auth.uid())
    and reported_id <> (select auth.uid())
  );

drop policy "Authenticated users can view their own or discoverable profiles"
  on public.profiles;
create policy "Users can view their own or available profiles"
  on public.profiles
  for select
  to authenticated
  using (
    user_id = (select auth.uid())
    or (
      is_discoverable
      and (select auth.uid()) is not null
      and not exists (
        select 1
        from public.user_blocks b
        where (b.blocker_id = (select auth.uid()) and b.blocked_id = profiles.user_id)
           or (b.blocker_id = profiles.user_id and b.blocked_id = (select auth.uid()))
      )
    )
  );

create table public.likes (
  sender_id uuid not null references auth.users (id) on delete cascade,
  recipient_id uuid not null references auth.users (id) on delete cascade,
  like_type text not null check (like_type in ('like', 'super_like')),
  created_at timestamptz not null default now(),
  primary key (sender_id, recipient_id),
  check (sender_id <> recipient_id)
);

create index likes_recipient_created_idx
  on public.likes (recipient_id, created_at desc);

alter table public.likes enable row level security;
revoke all on table public.likes from public, anon, authenticated;
grant select on table public.likes to authenticated;

create table public.matches (
  id uuid primary key default gen_random_uuid(),
  user_low_id uuid not null references auth.users (id) on delete cascade,
  user_high_id uuid not null references auth.users (id) on delete cascade,
  matched_at timestamptz not null default now(),
  unique (user_low_id, user_high_id),
  check (user_low_id < user_high_id)
);

create index matches_user_high_id_idx on public.matches (user_high_id);

alter table public.matches enable row level security;
revoke all on table public.matches from public, anon, authenticated;
grant select on table public.matches to authenticated;

create policy "Match participants can view their matches"
  on public.matches
  for select
  to authenticated
  using (
    (
      user_low_id = (select auth.uid())
      or user_high_id = (select auth.uid())
    )
    and not exists (
      select 1 from public.user_blocks b
      where (b.blocker_id = (select auth.uid()) and b.blocked_id in (user_low_id, user_high_id))
         or (b.blocked_id = (select auth.uid()) and b.blocker_id in (user_low_id, user_high_id))
    )
  );

drop policy "Users can view photos of their own or discoverable profiles"
  on public.profile_photos;
create policy "Users can view photos of their own, discoverable, or matched profiles"
  on public.profile_photos
  for select
  to authenticated
  using (
    user_id = (select auth.uid())
    or (
      not exists (
        select 1 from public.user_blocks b
        where (b.blocker_id = (select auth.uid()) and b.blocked_id = profile_photos.user_id)
           or (b.blocker_id = profile_photos.user_id and b.blocked_id = (select auth.uid()))
      )
      and (
        exists (
          select 1 from public.profiles p
          where p.user_id = profile_photos.user_id and p.is_discoverable
        )
        or exists (
          select 1 from public.matches m
          where (m.user_low_id = (select auth.uid()) and m.user_high_id = profile_photos.user_id)
             or (m.user_high_id = (select auth.uid()) and m.user_low_id = profile_photos.user_id)
        )
      )
    )
  );

drop policy "Users can view photos for discoverable profiles"
  on storage.objects;
create policy "Users can view photos for available profiles"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'profile-photos'
    and (
      (storage.foldername(name))[1] = (select auth.uid()::text)
      or (
        not exists (
          select 1 from public.user_blocks b
          where (b.blocker_id = (select auth.uid())
                 and b.blocked_id::text = (storage.foldername(name))[1])
             or (b.blocked_id = (select auth.uid())
                 and b.blocker_id::text = (storage.foldername(name))[1])
        )
        and (
          exists (
            select 1 from public.profiles p
            where p.user_id::text = (storage.foldername(name))[1]
              and p.is_discoverable
          )
          or exists (
            select 1 from public.matches m
            where (m.user_low_id = (select auth.uid())
                   and m.user_high_id::text = (storage.foldername(name))[1])
               or (m.user_high_id = (select auth.uid())
                   and m.user_low_id::text = (storage.foldername(name))[1])
          )
        )
      )
    )
  );

drop policy "Users can view their own or available profiles"
  on public.profiles;
create policy "Users can view their own, discoverable, or matched profiles"
  on public.profiles
  for select
  to authenticated
  using (
    user_id = (select auth.uid())
    or (
      not exists (
        select 1
        from public.user_blocks b
        where (b.blocker_id = (select auth.uid()) and b.blocked_id = profiles.user_id)
           or (b.blocker_id = profiles.user_id and b.blocked_id = (select auth.uid()))
      )
      and (
        is_discoverable
        or exists (
          select 1 from public.matches m
          where (m.user_low_id = (select auth.uid()) and m.user_high_id = profiles.user_id)
             or (m.user_high_id = (select auth.uid()) and m.user_low_id = profiles.user_id)
        )
      )
    )
  );

create table public.activity_proposals (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references public.matches (id) on delete cascade,
  proposer_id uuid not null references auth.users (id) on delete cascade,
  selections jsonb not null
    check (
      jsonb_typeof(selections) = 'array'
      and jsonb_array_length(selections) between 1 and 10
    ),
  status text not null default 'pending'
    check (status in ('pending', 'accepted', 'declined')),
  responded_at timestamptz,
  priority_boosted_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.activity_proposals enable row level security;
revoke all on table public.activity_proposals from public, anon, authenticated;
grant select on table public.activity_proposals to authenticated;
grant update (status, responded_at) on table public.activity_proposals to authenticated;

create policy "Match participants can view activity proposals"
  on public.activity_proposals
  for select
  to authenticated
  using (
    exists (
      select 1 from public.matches m
      where m.id = activity_proposals.match_id
        and (
          m.user_low_id = (select auth.uid())
          or m.user_high_id = (select auth.uid())
        )
        and not exists (
          select 1 from public.user_blocks b
          where (b.blocker_id = (select auth.uid()) and b.blocked_id in (m.user_low_id, m.user_high_id))
             or (b.blocked_id = (select auth.uid()) and b.blocker_id in (m.user_low_id, m.user_high_id))
        )
    )
  );

create policy "Recipients can respond to activity proposals"
  on public.activity_proposals
  for update
  to authenticated
  using (
    proposer_id <> (select auth.uid())
    and status = 'pending'
    and exists (
      select 1 from public.matches m
      where m.id = activity_proposals.match_id
        and (
          m.user_low_id = (select auth.uid())
          or m.user_high_id = (select auth.uid())
        )
        and not exists (
          select 1 from public.user_blocks b
          where (b.blocker_id = (select auth.uid()) and b.blocked_id in (m.user_low_id, m.user_high_id))
             or (b.blocked_id = (select auth.uid()) and b.blocker_id in (m.user_low_id, m.user_high_id))
        )
    )
  )
  with check (
    proposer_id <> (select auth.uid())
    and status in ('accepted', 'declined')
    and responded_at is not null
  );

create or replace function public.propose_match_activities(
  target_match_id uuid,
  selected_activities jsonb
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor_id uuid := auth.uid();
  activity_limit integer := 1;
  proposal_id uuid;
begin
  if actor_id is null then
    raise exception 'Authentication required';
  end if;

  if not exists (
    select 1 from public.matches m
    where m.id = target_match_id
      and (m.user_low_id = actor_id or m.user_high_id = actor_id)
      and not exists (
        select 1 from public.user_blocks b
        where (b.blocker_id = actor_id and b.blocked_id in (m.user_low_id, m.user_high_id))
           or (b.blocked_id = actor_id and b.blocker_id in (m.user_low_id, m.user_high_id))
      )
  ) then
    raise exception 'Match not found';
  end if;

  if jsonb_typeof(selected_activities) <> 'array'
     or jsonb_array_length(selected_activities) < 1
     or jsonb_array_length(selected_activities) > 10
     or exists (
       select 1 from jsonb_array_elements(selected_activities) as items(item)
       where jsonb_typeof(item) <> 'object'
          or coalesce(item ->> 'activity', '') = ''
          or coalesce(item ->> 'day', '') = ''
          or coalesce(item ->> 'time', '') = ''
     ) then
    raise exception 'Invalid activity selections';
  end if;

  if exists (
    select 1 from public.subscriptions s
    where s.user_id = actor_id
      and (
        (s.status = 'active'
          and (s.current_period_end is null or s.current_period_end > now()))
        or (s.status = 'cancelled' and s.current_period_end > now())
      )
  ) then
    activity_limit := 10;
  end if;

  if jsonb_array_length(selected_activities) > activity_limit then
    raise exception 'Activity selection limit exceeded';
  end if;

  insert into public.activity_proposals (match_id, proposer_id, selections)
  values (target_match_id, actor_id, selected_activities)
  returning id into proposal_id;

  return proposal_id;
end;
$$;

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references public.matches (id) on delete cascade,
  sender_id uuid not null references auth.users (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now(),
  read_at timestamptz
);

create index messages_match_created_idx
  on public.messages (match_id, created_at desc);

alter table public.messages enable row level security;
revoke all on table public.messages from public, anon, authenticated;
grant select, insert on table public.messages to authenticated;
grant update (read_at) on table public.messages to authenticated;

create policy "Match participants can read messages"
  on public.messages
  for select
  to authenticated
  using (
    exists (
      select 1 from public.matches m
      where m.id = messages.match_id
        and (
          m.user_low_id = (select auth.uid())
          or m.user_high_id = (select auth.uid())
        )
        and not exists (
          select 1 from public.user_blocks b
          where (b.blocker_id = (select auth.uid()) and b.blocked_id in (m.user_low_id, m.user_high_id))
             or (b.blocked_id = (select auth.uid()) and b.blocker_id in (m.user_low_id, m.user_high_id))
        )
    )
  );

create policy "Match participants can send their own messages"
  on public.messages
  for insert
  to authenticated
  with check (
    sender_id = (select auth.uid())
    and exists (
      select 1 from public.matches m
      where m.id = messages.match_id
        and (
          m.user_low_id = (select auth.uid())
          or m.user_high_id = (select auth.uid())
        )
        and not exists (
          select 1 from public.user_blocks b
          where (b.blocker_id = (select auth.uid()) and b.blocked_id in (m.user_low_id, m.user_high_id))
             or (b.blocked_id = (select auth.uid()) and b.blocker_id in (m.user_low_id, m.user_high_id))
        )
    )
  );

create policy "Message recipients can mark messages read"
  on public.messages
  for update
  to authenticated
  using (
    sender_id <> (select auth.uid())
    and read_at is null
    and exists (
      select 1 from public.matches m
      where m.id = messages.match_id
        and (
          m.user_low_id = (select auth.uid())
          or m.user_high_id = (select auth.uid())
        )
        and not exists (
          select 1 from public.user_blocks b
          where (b.blocker_id = (select auth.uid()) and b.blocked_id in (m.user_low_id, m.user_high_id))
             or (b.blocked_id = (select auth.uid()) and b.blocker_id in (m.user_low_id, m.user_high_id))
        )
    )
  )
  with check (sender_id <> (select auth.uid()) and read_at is not null);

create table public.subscriptions (
  user_id uuid primary key references auth.users (id) on delete cascade,
  provider text not null check (provider in ('paypal', 'app_store', 'google_play')),
  provider_subscription_id text unique,
  status text not null check (status in ('active', 'cancelled', 'past_due', 'expired')),
  current_period_end timestamptz,
  updated_at timestamptz not null default now()
);

alter table public.subscriptions enable row level security;
revoke all on table public.subscriptions from public, anon, authenticated;
grant select on table public.subscriptions to authenticated;

create policy "Users can view their own subscription status"
  on public.subscriptions
  for select
  to authenticated
  using (user_id = (select auth.uid()));

create policy "Users can view sent and entitled received likes"
  on public.likes
  for select
  to authenticated
  using (
    sender_id = (select auth.uid())
    or (
      recipient_id = (select auth.uid())
      and exists (
        select 1 from public.subscriptions s
        where s.user_id = (select auth.uid())
          and (
            (s.status = 'active'
              and (s.current_period_end is null or s.current_period_end > now()))
            or (s.status = 'cancelled' and s.current_period_end > now())
          )
      )
      and not exists (
        select 1 from public.user_blocks b
        where (b.blocker_id = (select auth.uid()) and b.blocked_id = likes.sender_id)
           or (b.blocked_id = (select auth.uid()) and b.blocker_id = likes.sender_id)
      )
    )
  );

create or replace function public.get_incoming_like_count()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor_id uuid := auth.uid();
  incoming_count integer;
begin
  if actor_id is null then
    raise exception 'Authentication required';
  end if;

  select count(*) into incoming_count
  from public.likes l
  where l.recipient_id = actor_id
    and not exists (
      select 1 from public.matches m
      where m.user_low_id = least(actor_id, l.sender_id)
        and m.user_high_id = greatest(actor_id, l.sender_id)
    )
    and not exists (
      select 1 from public.user_blocks b
      where (b.blocker_id = actor_id and b.blocked_id = l.sender_id)
         or (b.blocker_id = l.sender_id and b.blocked_id = actor_id)
    );
  return incoming_count;
end;
$$;

revoke all on function public.get_incoming_like_count() from public, anon;
grant execute on function public.get_incoming_like_count() to authenticated;

create or replace function public.validate_profile_activities()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  activity_limit integer := 3;
begin
  if exists (
    select 1 from public.subscriptions s
    where s.user_id = new.user_id
      and (
        (s.status = 'active'
          and (s.current_period_end is null or s.current_period_end > now()))
        or (s.status = 'cancelled' and s.current_period_end > now())
      )
  ) then
    activity_limit := 10;
  end if;

  if jsonb_array_length(new.proposed_activities) > activity_limit then
    raise exception 'Profile activity limit exceeded';
  end if;
  return new;
end;
$$;

create trigger profiles_validate_activities
  before insert or update of proposed_activities
  on public.profiles
  for each row
  execute function public.validate_profile_activities();

revoke all on function public.validate_profile_activities()
  from public, anon, authenticated;

create or replace function public.send_like(
  target_user uuid,
  like_type text default 'like'
)
returns table (new_match_id uuid, used_likes integer, limit_likes integer)
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor_id uuid := auth.uid();
  current_used integer;
  last_like timestamptz;
  quota_limit integer := 25;
  created_match_id uuid;
begin
  if actor_id is null then
    raise exception 'Authentication required';
  end if;
  if target_user = actor_id then
    raise exception 'Cannot like your own profile';
  end if;
  if like_type not in ('like', 'super_like') then
    raise exception 'Invalid like type';
  end if;
  perform p.user_id
  from public.profiles p
  where p.user_id in (actor_id, target_user)
  order by p.user_id
  for update;
  if not exists (
    select 1 from public.profiles p where p.user_id = actor_id
  ) then
    raise exception 'Profile is not initialized';
  end if;
  if not exists (
    select 1 from public.profiles p
    where p.user_id = target_user and p.is_discoverable
  ) or exists (
    select 1 from public.user_blocks b
    where (b.blocker_id = actor_id and b.blocked_id = target_user)
       or (b.blocker_id = target_user and b.blocked_id = actor_id)
  ) then
    raise exception 'Profile is unavailable';
  end if;

  if exists (
    select 1 from public.subscriptions s
    where s.user_id = actor_id
      and (
        (s.status = 'active'
          and (s.current_period_end is null or s.current_period_end > now()))
        or (s.status = 'cancelled' and s.current_period_end > now())
      )
  ) then
    quota_limit := 50;
  end if;
  if like_type = 'super_like' and quota_limit = 25 then
    raise exception 'Super likes require an active subscription';
  end if;

  select p.likes_used, p.last_like_at
    into current_used, last_like
  from public.profiles p
  where p.user_id = actor_id;

  if exists (
    select 1 from public.likes l
    where l.sender_id = actor_id and l.recipient_id = target_user
  ) then
    select m.id into created_match_id
    from public.matches m
    where (m.user_low_id = least(actor_id, target_user)
       and m.user_high_id = greatest(actor_id, target_user));
    return query select created_match_id,
      case when last_like is null or last_like <= now() - interval '24 hours'
        then 0 else current_used end,
      quota_limit;
    return;
  end if;

  if last_like is null or last_like <= now() - interval '24 hours' then
    current_used := 0;
  end if;
  if current_used >= quota_limit then
    raise exception 'Like quota exceeded';
  end if;

  insert into public.likes (sender_id, recipient_id, like_type)
  values (actor_id, target_user, like_type);

  current_used := current_used + 1;
  update public.profiles
  set likes_used = current_used,
      last_like_at = now()
  where user_id = actor_id;

  if exists (
    select 1 from public.likes l
    where l.sender_id = target_user and l.recipient_id = actor_id
  ) then
    insert into public.matches (user_low_id, user_high_id)
    values (least(actor_id, target_user), greatest(actor_id, target_user))
    on conflict (user_low_id, user_high_id) do nothing
    returning id into created_match_id;

    if created_match_id is null then
      select m.id into created_match_id
      from public.matches m
      where m.user_low_id = least(actor_id, target_user)
        and m.user_high_id = greatest(actor_id, target_user);
    end if;
  end if;

  return query select created_match_id, current_used, quota_limit;
end;
$$;

revoke all on function public.propose_match_activities(uuid, jsonb) from public, anon;
grant execute on function public.propose_match_activities(uuid, jsonb) to authenticated;
revoke all on function public.send_like(uuid, text) from public, anon;
grant execute on function public.send_like(uuid, text) to authenticated;

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'messages'
  ) then
    alter publication supabase_realtime add table public.messages;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'matches'
  ) then
    alter publication supabase_realtime add table public.matches;
  end if;
end;
$$;

commit;
