begin;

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
  has_premium boolean := false;
  pending_proposal_id uuid;
  proposal_id uuid;
begin
  if actor_id is null then
    raise exception 'Authentication required';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtext(target_match_id::text),
    pg_catalog.hashtext(actor_id::text)
  );

  if not exists (
    select 1
    from public.matches m
    where m.id = target_match_id
      and (m.user_low_id = actor_id or m.user_high_id = actor_id)
      and not exists (
        select 1
        from public.user_blocks b
        where (b.blocker_id = actor_id and b.blocked_id in (m.user_low_id, m.user_high_id))
           or (b.blocked_id = actor_id and b.blocker_id in (m.user_low_id, m.user_high_id))
      )
  ) then
    raise exception 'Match not found';
  end if;

  if selected_activities is null
     or jsonb_typeof(selected_activities) <> 'array'
     or jsonb_array_length(selected_activities) < 1
     or jsonb_array_length(selected_activities) > 10
     or exists (
       select 1
       from jsonb_array_elements(selected_activities) as items(item)
       where jsonb_typeof(item) <> 'object'
          or btrim(coalesce(item ->> 'activity', '')) = ''
          or btrim(coalesce(item ->> 'day', '')) = ''
          or btrim(coalesce(item ->> 'time', '')) = ''
     ) then
    raise exception 'Invalid activity selections';
  end if;

  select exists (
    select 1
    from public.subscriptions s
    where s.user_id = actor_id
      and (
        (s.status = 'active' and (s.current_period_end is null or s.current_period_end > now()))
        or (s.status = 'cancelled' and s.current_period_end > now())
      )
  )
  into has_premium;

  if not has_premium and jsonb_array_length(selected_activities) > 1 then
    raise exception 'Multiple activity selections require an active subscription';
  end if;

  if not has_premium and exists (
    select 1
    from public.activity_proposals ap
    where ap.match_id = target_match_id
      and ap.proposer_id = actor_id
  ) then
    raise exception 'Free users can only propose once per match';
  end if;

  if has_premium then
    select ap.id
    into pending_proposal_id
    from public.activity_proposals ap
    where ap.match_id = target_match_id
      and ap.proposer_id = actor_id
      and ap.status = 'pending'
    order by ap.created_at desc
    limit 1
    for update;
  end if;

  if pending_proposal_id is not null then
    update public.activity_proposals
    set selections = selected_activities
    where id = pending_proposal_id;
    return pending_proposal_id;
  end if;

  insert into public.activity_proposals (match_id, proposer_id, selections)
  values (target_match_id, actor_id, selected_activities)
  returning id into proposal_id;

  return proposal_id;
end;
$$;

revoke all on function public.propose_match_activities(uuid, jsonb) from public, anon;
grant execute on function public.propose_match_activities(uuid, jsonb) to authenticated;

do $$
begin
  if exists (
    select 1 from pg_publication where pubname = 'supabase_realtime'
  ) and not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'activity_proposals'
  ) then
    alter publication supabase_realtime add table public.activity_proposals;
  end if;
end;
$$;

commit;
