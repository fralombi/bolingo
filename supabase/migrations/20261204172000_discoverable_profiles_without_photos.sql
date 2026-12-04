begin;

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
  ) then
    raise exception 'Add a valid age, name, and city before publishing';
  end if;
  return new;
end;
$$;

drop trigger if exists profile_photos_require_cover_when_discoverable
  on public.profile_photos;
drop function if exists public.prevent_removing_last_discoverable_photo();

commit;
