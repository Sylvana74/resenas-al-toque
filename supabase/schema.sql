create extension if not exists pgcrypto;

create table if not exists public.businesses (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 2 and 80),
  slug text not null unique check (slug ~ '^[a-z0-9-]{3,40}$'),
  google_review_url text not null check (google_review_url ~ '^https://'),
  whatsapp text,
  phone text,
  email text,
  instagram text,
  address text,
  wa_message text not null default 'Hola, quiero hacerte una consulta',
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.feedbacks (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  rating smallint not null check (rating in (1, 3)),
  comment text check (char_length(comment) <= 1000),
  contact text check (char_length(contact) <= 120),
  created_at timestamptz not null default now()
);

create index if not exists feedbacks_business_created_idx
  on public.feedbacks (business_id, created_at desc);

create table if not exists public.events (
  id bigint generated always as identity primary key,
  business_id uuid not null references public.businesses(id) on delete cascade,
  type text not null check (type in ('view', 'tap', 'redirect')),
  rating smallint check (rating in (1, 3, 5)),
  created_at timestamptz not null default now()
);

create index if not exists events_business_created_idx
  on public.events (business_id, created_at desc);

alter table public.businesses enable row level security;
alter table public.feedbacks enable row level security;
alter table public.events enable row level security;

drop policy if exists biz_all_own on public.businesses;
create policy biz_all_own on public.businesses
  for all to authenticated
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

drop policy if exists fb_select_own on public.feedbacks;
create policy fb_select_own on public.feedbacks
  for select to authenticated
  using (exists (
    select 1
    from public.businesses b
    where b.id = business_id and b.owner_id = auth.uid()
  ));

drop policy if exists fb_delete_own on public.feedbacks;
create policy fb_delete_own on public.feedbacks
  for delete to authenticated
  using (exists (
    select 1
    from public.businesses b
    where b.id = business_id and b.owner_id = auth.uid()
  ));

drop policy if exists ev_select_own on public.events;
create policy ev_select_own on public.events
  for select to authenticated
  using (exists (
    select 1
    from public.businesses b
    where b.id = business_id and b.owner_id = auth.uid()
  ));

revoke all on table public.businesses, public.feedbacks, public.events from anon;

create or replace function public.get_public_business(p_slug text)
returns table (name text, google_review_url text)
language sql
security definer
stable
set search_path = public
as $$
  select b.name, b.google_review_url
  from public.businesses b
  where b.slug = p_slug and b.active = true;
$$;

create or replace function public.track_event(
  p_slug text,
  p_type text,
  p_rating smallint default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_business_id uuid;
begin
  if p_type is null or p_type not in ('view', 'tap', 'redirect') then
    raise exception 'invalid type';
  end if;
  if p_rating is not null and p_rating not in (1, 3, 5) then
    raise exception 'invalid rating';
  end if;
  select b.id into v_business_id
  from public.businesses b
  where b.slug = p_slug and b.active = true;
  if v_business_id is null then
    raise exception 'business not found';
  end if;
  insert into public.events (business_id, type, rating)
  values (v_business_id, p_type, p_rating);
end;
$$;

create or replace function public.submit_feedback(
  p_slug text,
  p_rating smallint,
  p_comment text default null,
  p_contact text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_business_id uuid;
begin
  if p_rating is null or p_rating not in (1, 3) then
    raise exception 'invalid rating';
  end if;
  if char_length(coalesce(p_comment, '')) > 1000
     or char_length(coalesce(p_contact, '')) > 120 then
    raise exception 'too long';
  end if;
  select b.id into v_business_id
  from public.businesses b
  where b.slug = p_slug and b.active = true;
  if v_business_id is null then
    raise exception 'business not found';
  end if;
  insert into public.feedbacks (business_id, rating, comment, contact)
  values (
    v_business_id,
    p_rating,
    nullif(trim(p_comment), ''),
    nullif(trim(p_contact), '')
  );
end;
$$;

revoke all on function public.get_public_business(text) from public;
revoke all on function public.track_event(text, text, smallint) from public;
revoke all on function public.submit_feedback(text, smallint, text, text) from public;

grant execute on function public.get_public_business(text) to anon, authenticated;
grant execute on function public.track_event(text, text, smallint) to anon, authenticated;
grant execute on function public.submit_feedback(text, smallint, text, text) to anon, authenticated;

grant usage on schema public to authenticated;
grant select, insert, update, delete on table public.businesses to authenticated;
grant select, delete on table public.events to authenticated;
grant select, delete on table public.feedbacks to authenticated;
