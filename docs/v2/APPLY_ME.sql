-- ============================================================================
-- APPLY ME — v2 database changes for reagan.nngtw.com
--
-- HOW: Supabase dashboard → your project → SQL Editor → New query →
--      paste this whole file → Run. Then run the CHECKS block at the bottom.
--
-- Additive and idempotent: running it twice is fine. It never drops a table
-- or deletes data. It does remove the `reviews_public_all` policy, which
-- today lets ANY visitor read every private review note and edit or delete
-- every review (verified 2026-12-05 with the public anon key).
-- ============================================================================

-- ============================================================================
-- Guest-pass comments + editable reviews + the reviews privacy fix
--
-- Additive and idempotent: safe to run more than once, never drops a table or
-- deletes data. Visitors have no accounts: a browser-held "guest pass"
-- (guest id + 32-byte secret) proves authorship. Only sha256(secret) is stored.
-- Every write goes through a SECURITY DEFINER function that checks that hash;
-- anon has no direct INSERT/UPDATE/DELETE on any table here, and reads only
-- through views that leave out secrets and private rows.
--
-- The admin app (nngtw-admin) uses the service-role key and keeps full access.
-- ============================================================================

-- pgcrypto lives in the `extensions` schema on Supabase.
create extension if not exists pgcrypto with schema extensions;

-- ---------------------------------------------------------------------------
-- 1. Tables
-- ---------------------------------------------------------------------------

create table if not exists public.guests (
  id uuid primary key,
  secret_hash text not null,
  display_name text not null check (char_length(display_name) between 1 and 60),
  avatar text check (avatar is null or char_length(avatar) <= 2000),
  relationship text check (relationship is null or char_length(relationship) <= 60),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  guest_id uuid references public.guests(id) on delete set null,
  target_type text not null check (target_type in ('project', 'site')),
  target_id text not null check (char_length(target_id) between 1 and 120),
  anchor text check (anchor is null or anchor ~ '^[a-z0-9-]{1,40}$'),
  parent_id uuid references public.comments(id) on delete set null,
  body text not null check (char_length(body) between 1 and 2000),
  visibility text not null default 'public' check (visibility in ('public', 'private')),
  status text not null default 'approved' check (status in ('approved', 'pending', 'hidden')),
  is_owner boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  edited_at timestamptz,
  deleted_at timestamptz
);

create index if not exists comments_target_idx on public.comments (target_type, target_id, created_at desc);
create index if not exists comments_guest_idx on public.comments (guest_id, created_at desc);
create index if not exists comments_parent_idx on public.comments (parent_id);

create table if not exists public.comment_reactions (
  comment_id uuid not null references public.comments(id) on delete cascade,
  guest_id uuid not null references public.guests(id) on delete cascade,
  emoji text not null check (emoji in ('👍', '❤️', '🔥', '👏')),
  created_at timestamptz not null default now(),
  primary key (comment_id, guest_id, emoji)
);

-- Reviews: owned by a guest pass from now on (older rows keep guest_id null).
alter table public.reviews add column if not exists guest_id uuid references public.guests(id) on delete set null;
alter table public.reviews add column if not exists edited_at timestamptz;
alter table public.reviews add column if not exists deleted_at timestamptz;
create index if not exists reviews_guest_idx on public.reviews (guest_id);

-- updated_at bookkeeping
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists guests_touch on public.guests;
create trigger guests_touch before update on public.guests
  for each row execute function public.touch_updated_at();

drop trigger if exists comments_touch on public.comments;
create trigger comments_touch before update on public.comments
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- 2. Lock the tables down
-- ---------------------------------------------------------------------------

alter table public.guests enable row level security;
alter table public.comments enable row level security;
alter table public.comment_reactions enable row level security;
alter table public.reviews enable row level security;

-- No policies on the new tables = no direct access for anon/authenticated.
revoke all on public.guests, public.comments, public.comment_reactions from anon, authenticated;

-- THE REVIEWS HOLE: this policy let any visitor read, edit or delete every
-- review, including the private note. Gone; reads go through public_reviews.
drop policy if exists "reviews_public_all" on public.reviews;
revoke all on public.reviews from anon, authenticated;

-- ---------------------------------------------------------------------------
-- 3. Read-only views (anon reads only these)
-- ---------------------------------------------------------------------------

-- Approved, live, public comments with the author's CURRENT name/avatar and
-- reaction counts. No secret_hash, no private rows.
create or replace view public.public_comments as
select
  c.id,
  c.target_type,
  c.target_id,
  c.anchor,
  c.parent_id,
  c.body,
  c.is_owner,
  c.created_at,
  c.edited_at,
  c.guest_id,
  coalesce(g.display_name, 'Guest') as display_name,
  g.avatar,
  g.relationship,
  coalesce(
    (select jsonb_object_agg(x.emoji, x.n)
       from (select r.emoji, count(*) as n
               from public.comment_reactions r
              where r.comment_id = c.id
              group by r.emoji) x),
    '{}'::jsonb
  ) as reactions
from public.comments c
left join public.guests g on g.id = c.guest_id
where c.status = 'approved'
  and c.deleted_at is null
  and c.visibility = 'public';

-- Approved, live reviews. Leaves out private_suggestion. Guest-owned rows show
-- the guest's current name/avatar; legacy rows keep what they stored.
create or replace view public.public_reviews as
select
  r.id,
  coalesce(g.display_name, r.display_name) as display_name,
  coalesce(g.avatar, r.avatar) as avatar,
  r.rating,
  r.public_review,
  r.recommendation,
  coalesce(nullif(g.relationship, ''), r.relationship) as relationship,
  r.status,
  r.featured,
  r.created_at,
  r.updated_at,
  r.edited_at,
  r.guest_id
from public.reviews r
left join public.guests g on g.id = r.guest_id
where r.status = 'approved'
  and r.deleted_at is null;

grant select on public.public_comments, public.public_reviews to anon, authenticated;

-- Everything, for the admin app (service role only).
create or replace view public.admin_comments as
select c.*, g.display_name, g.avatar, g.relationship
from public.comments c
left join public.guests g on g.id = c.guest_id;

revoke all on public.admin_comments from anon, authenticated;

-- ---------------------------------------------------------------------------
-- 4. Write functions (SECURITY DEFINER, hash-checked)
-- ---------------------------------------------------------------------------

-- Internal: does this secret open this guest?
create or replace function public._guest_ok(p_guest_id uuid, p_secret text)
returns boolean
language sql
stable
security definer
set search_path = public, extensions
as $$
  select exists (
    select 1 from public.guests g
     where g.id = p_guest_id
       and p_secret is not null
       and char_length(p_secret) >= 32
       and g.secret_hash = encode(extensions.digest(p_secret, 'sha256'), 'hex')
  );
$$;

-- Internal: reject spam-shaped bodies; returns the trimmed body.
create or replace function public._clean_body(p_body text, p_max int)
returns text
language plpgsql
immutable
set search_path = public
as $$
declare
  b text := btrim(coalesce(p_body, ''), E' \t\r\n');
begin
  if char_length(b) = 0 then raise exception 'empty' using errcode = '22023'; end if;
  if char_length(b) > p_max then raise exception 'too_long' using errcode = '22023'; end if;
  if b ~ '^(.)\1*$' then raise exception 'repeated' using errcode = '22023'; end if;
  if (select count(*) from regexp_matches(b, '(https?://|www\.)', 'gi')) > 2 then
    raise exception 'too_many_links' using errcode = '22023';
  end if;
  return b;
end;
$$;

revoke all on function public._guest_ok(uuid, text) from public, anon, authenticated;
revoke all on function public._clean_body(text, int) from public, anon, authenticated;

-- Create the guest on first use, or update its profile (secret must match).
create or replace function public.upsert_guest(
  p_guest_id uuid,
  p_secret text,
  p_display_name text,
  p_avatar text default null,
  p_relationship text default null
) returns uuid
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_name text := left(btrim(coalesce(p_display_name, '')), 60);
begin
  if p_secret is null or char_length(p_secret) < 32 then
    raise exception 'bad_secret' using errcode = '28000';
  end if;
  if char_length(v_name) = 0 then v_name := 'Guest'; end if;

  if exists (select 1 from public.guests where id = p_guest_id) then
    if not public._guest_ok(p_guest_id, p_secret) then
      raise exception 'forbidden' using errcode = '42501';
    end if;
    update public.guests
       set display_name = v_name,
           avatar = left(p_avatar, 2000),
           relationship = left(btrim(coalesce(p_relationship, '')), 60)
     where id = p_guest_id;
  else
    insert into public.guests (id, secret_hash, display_name, avatar, relationship)
    values (p_guest_id, encode(extensions.digest(p_secret, 'sha256'), 'hex'), v_name,
            left(p_avatar, 2000), left(btrim(coalesce(p_relationship, '')), 60));
  end if;
  return p_guest_id;
end;
$$;

create or replace function public.update_guest(
  p_guest_id uuid,
  p_secret text,
  p_display_name text,
  p_avatar text default null,
  p_relationship text default null
) returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if not public._guest_ok(p_guest_id, p_secret) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  update public.guests
     set display_name = coalesce(nullif(left(btrim(coalesce(p_display_name, '')), 60), ''), display_name),
         avatar = left(p_avatar, 2000),
         relationship = left(btrim(coalesce(p_relationship, '')), 60)
   where id = p_guest_id;
end;
$$;

-- The guest's own profile (for "I have a code" on a new device).
create or replace function public.get_guest_profile(p_guest_id uuid, p_secret text)
returns table (display_name text, avatar text, relationship text)
language plpgsql
stable
security definer
set search_path = public, extensions
as $$
begin
  if not public._guest_ok(p_guest_id, p_secret) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  return query select g.display_name, g.avatar, g.relationship from public.guests g where g.id = p_guest_id;
end;
$$;

create or replace function public.create_comment(
  p_guest_id uuid,
  p_secret text,
  p_target_type text,
  p_target_id text,
  p_body text,
  p_anchor text default null,
  p_parent_id uuid default null,
  p_visibility text default 'public',
  p_honeypot text default ''
) returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_body text;
  v_parent public.comments%rowtype;
  v_row public.comments%rowtype;
begin
  if coalesce(p_honeypot, '') <> '' then raise exception 'rejected' using errcode = '22023'; end if;
  if not public._guest_ok(p_guest_id, p_secret) then
    raise exception 'forbidden' using errcode = '42501';
  end if;

  if (select count(*) from public.comments
       where guest_id = p_guest_id and created_at > now() - interval '1 minute') >= 5
     or (select count(*) from public.comments
          where guest_id = p_guest_id and created_at > now() - interval '1 day') >= 40 then
    raise exception 'rate_limited' using errcode = '54000';
  end if;

  v_body := public._clean_body(p_body, 2000);

  if p_parent_id is not null then
    select * into v_parent from public.comments where id = p_parent_id;
    if not found or v_parent.deleted_at is not null
       or v_parent.target_type <> p_target_type or v_parent.target_id <> p_target_id then
      raise exception 'bad_parent' using errcode = '22023';
    end if;
    if v_parent.parent_id is not null then
      -- one level of replies: answer the thread's root instead
      p_parent_id := v_parent.parent_id;
    end if;
  end if;

  insert into public.comments (guest_id, target_type, target_id, anchor, parent_id, body, visibility)
  values (
    p_guest_id,
    p_target_type,
    left(btrim(p_target_id), 120),
    nullif(lower(btrim(coalesce(p_anchor, ''))), ''),
    p_parent_id,
    v_body,
    case when p_visibility = 'private' then 'private' else 'public' end
  )
  returning * into v_row;

  return jsonb_build_object('id', v_row.id, 'created_at', v_row.created_at,
                            'parent_id', v_row.parent_id, 'visibility', v_row.visibility);
end;
$$;

create or replace function public.edit_comment(
  p_guest_id uuid,
  p_secret text,
  p_comment_id uuid,
  p_body text
) returns timestamptz
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_body text;
  v_at timestamptz := now();
begin
  if not public._guest_ok(p_guest_id, p_secret) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  v_body := public._clean_body(p_body, 2000);
  update public.comments
     set body = v_body, edited_at = v_at
   where id = p_comment_id and guest_id = p_guest_id and deleted_at is null;
  if not found then raise exception 'not_found' using errcode = 'P0002'; end if;
  return v_at;
end;
$$;

create or replace function public.delete_comment(p_guest_id uuid, p_secret text, p_comment_id uuid)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if not public._guest_ok(p_guest_id, p_secret) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  update public.comments set deleted_at = now()
   where id = p_comment_id and guest_id = p_guest_id and deleted_at is null;
  if not found then raise exception 'not_found' using errcode = 'P0002'; end if;
end;
$$;

create or replace function public.restore_comment(p_guest_id uuid, p_secret text, p_comment_id uuid)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if not public._guest_ok(p_guest_id, p_secret) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  update public.comments set deleted_at = null
   where id = p_comment_id and guest_id = p_guest_id and deleted_at is not null;
  if not found then raise exception 'not_found' using errcode = 'P0002'; end if;
end;
$$;

-- Adds the reaction, or removes it if this guest already gave it. Returns
-- true when the reaction is now on.
create or replace function public.toggle_reaction(
  p_guest_id uuid,
  p_secret text,
  p_comment_id uuid,
  p_emoji text
) returns boolean
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if not public._guest_ok(p_guest_id, p_secret) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if p_emoji not in ('👍', '❤️', '🔥', '👏') then raise exception 'bad_emoji' using errcode = '22023'; end if;
  if not exists (select 1 from public.comments
                  where id = p_comment_id and deleted_at is null and status = 'approved') then
    raise exception 'not_found' using errcode = 'P0002';
  end if;
  delete from public.comment_reactions
   where comment_id = p_comment_id and guest_id = p_guest_id and emoji = p_emoji;
  if found then return false; end if;
  insert into public.comment_reactions (comment_id, guest_id, emoji) values (p_comment_id, p_guest_id, p_emoji);
  return true;
end;
$$;

-- The author's own private comments on a target ("only you and Reagan").
create or replace function public.get_my_private_comments(p_guest_id uuid, p_secret text, p_target_id text)
returns table (
  id uuid, target_type text, target_id text, anchor text, parent_id uuid, body text,
  created_at timestamptz, edited_at timestamptz
)
language plpgsql
stable
security definer
set search_path = public, extensions
as $$
begin
  if not public._guest_ok(p_guest_id, p_secret) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  return query
    select c.id, c.target_type, c.target_id, c.anchor, c.parent_id, c.body, c.created_at, c.edited_at
      from public.comments c
     where c.guest_id = p_guest_id and c.target_id = p_target_id
       and c.visibility = 'private' and c.deleted_at is null
     order by c.created_at desc;
end;
$$;

create or replace function public.create_review(
  p_guest_id uuid,
  p_secret text,
  p_rating int,
  p_public_review text,
  p_private_suggestion text default null,
  p_recommendation text default 'maybe',
  p_relationship text default null,
  p_honeypot text default ''
) returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_guest public.guests%rowtype;
  v_row public.reviews%rowtype;
  v_note text := nullif(btrim(coalesce(p_private_suggestion, '')), '');
begin
  if coalesce(p_honeypot, '') <> '' then raise exception 'rejected' using errcode = '22023'; end if;
  if not public._guest_ok(p_guest_id, p_secret) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if p_rating is null or p_rating < 1 or p_rating > 5 then raise exception 'bad_rating' using errcode = '22023'; end if;
  if (select count(*) from public.reviews
       where guest_id = p_guest_id and created_at > now() - interval '1 day') >= 3 then
    raise exception 'rate_limited' using errcode = '54000';
  end if;
  if v_note is not null and char_length(v_note) > 2000 then raise exception 'too_long' using errcode = '22023'; end if;

  select * into v_guest from public.guests where id = p_guest_id;
  insert into public.reviews (display_name, avatar, rating, public_review, private_suggestion,
                              recommendation, relationship, status, featured, guest_id)
  values (v_guest.display_name, coalesce(v_guest.avatar, ''), p_rating,
          public._clean_body(p_public_review, 1000), v_note,
          case when p_recommendation in ('yes', 'maybe', 'no') then p_recommendation else 'maybe' end,
          coalesce(nullif(left(btrim(coalesce(p_relationship, '')), 60), ''), v_guest.relationship),
          'approved', false, p_guest_id)
  returning * into v_row;

  return jsonb_build_object('id', v_row.id, 'created_at', v_row.created_at);
end;
$$;

-- Edit your own review. A null private note leaves the existing one alone
-- (the author can't read it back through the public view).
create or replace function public.edit_review(
  p_guest_id uuid,
  p_secret text,
  p_review_id uuid,
  p_rating int,
  p_public_review text,
  p_private_suggestion text default null,
  p_recommendation text default null
) returns timestamptz
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_at timestamptz := now();
begin
  if not public._guest_ok(p_guest_id, p_secret) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if p_rating is null or p_rating < 1 or p_rating > 5 then raise exception 'bad_rating' using errcode = '22023'; end if;
  update public.reviews
     set rating = p_rating,
         public_review = public._clean_body(p_public_review, 1000),
         private_suggestion = coalesce(nullif(btrim(coalesce(p_private_suggestion, '')), ''), private_suggestion),
         recommendation = case when p_recommendation in ('yes', 'maybe', 'no') then p_recommendation else recommendation end,
         edited_at = v_at
   where id = p_review_id and guest_id = p_guest_id and deleted_at is null;
  if not found then raise exception 'not_found' using errcode = 'P0002'; end if;
  return v_at;
end;
$$;

create or replace function public.delete_review(p_guest_id uuid, p_secret text, p_review_id uuid)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if not public._guest_ok(p_guest_id, p_secret) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  update public.reviews set deleted_at = now()
   where id = p_review_id and guest_id = p_guest_id and deleted_at is null;
  if not found then raise exception 'not_found' using errcode = 'P0002'; end if;
end;
$$;

create or replace function public.restore_review(p_guest_id uuid, p_secret text, p_review_id uuid)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if not public._guest_ok(p_guest_id, p_secret) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  update public.reviews set deleted_at = null
   where id = p_review_id and guest_id = p_guest_id and deleted_at is not null;
  if not found then raise exception 'not_found' using errcode = 'P0002'; end if;
end;
$$;

-- Functions are executable by PUBLIC by default; make the grant explicit.
grant execute on function
  public.upsert_guest(uuid, text, text, text, text),
  public.update_guest(uuid, text, text, text, text),
  public.get_guest_profile(uuid, text),
  public.create_comment(uuid, text, text, text, text, text, uuid, text, text),
  public.edit_comment(uuid, text, uuid, text),
  public.delete_comment(uuid, text, uuid),
  public.restore_comment(uuid, text, uuid),
  public.toggle_reaction(uuid, text, uuid, text),
  public.get_my_private_comments(uuid, text, text),
  public.create_review(uuid, text, int, text, text, text, text, text),
  public.edit_review(uuid, text, uuid, int, text, text, text),
  public.delete_review(uuid, text, uuid),
  public.restore_review(uuid, text, uuid)
to anon, authenticated;

-- ---------------------------------------------------------------------------
-- 5. Realtime: broadcast ids only
--
-- postgres_changes would push whole rows (private comments, private review
-- notes) to every subscriber. Instead a trigger broadcasts {id, target_id} on a
-- public topic; clients re-read the views. Guarded: if realtime.send isn't
-- available on this project the trigger silently does nothing.
-- ---------------------------------------------------------------------------

create or replace function public.broadcast_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row jsonb := to_jsonb(case when tg_op = 'DELETE' then old else new end);
  v_id text;
  v_target text;
  v_topic text;
begin
  begin
    if tg_table_name = 'comments' then
      v_id := v_row ->> 'id';
      v_target := v_row ->> 'target_id';
      v_topic := 'comments:' || v_target;
    elsif tg_table_name = 'comment_reactions' then
      v_id := v_row ->> 'comment_id';
      select c.target_id into v_target from public.comments c where c.id = (v_row ->> 'comment_id')::uuid;
      v_topic := 'comments:' || coalesce(v_target, 'unknown');
    else
      v_id := v_row ->> 'id';
      v_topic := 'reviews';
    end if;
    perform realtime.send(jsonb_build_object('id', v_id, 'target_id', v_target), 'changed', v_topic, false);
  exception when others then
    null; -- realtime not available: writes must never fail because of it
  end;
  return null;
end;
$$;

drop trigger if exists comments_broadcast on public.comments;
create trigger comments_broadcast after insert or update or delete on public.comments
  for each row execute function public.broadcast_change();

drop trigger if exists comment_reactions_broadcast on public.comment_reactions;
create trigger comment_reactions_broadcast after insert or delete on public.comment_reactions
  for each row execute function public.broadcast_change();

drop trigger if exists reviews_broadcast on public.reviews;
create trigger reviews_broadcast after insert or update or delete on public.reviews
  for each row execute function public.broadcast_change();

-- Let PostgREST see the new objects immediately.
notify pgrst, 'reload schema';


-- ############################################################################
-- PART 2 — contact form hardening (supabase/migrations/20261205_contact_hardening.sql)
-- ############################################################################

-- ============================================================================
-- Contact submissions: insert-only for visitors, with length checks.
-- Additive and idempotent. Existing rows are kept; the checks are added
-- NOT VALID so old rows are never rejected, only new writes are checked.
-- ============================================================================

-- Visitors may only INSERT. No reading, editing or deleting messages.
revoke select, update, delete on public.contact_submissions from anon, authenticated;
grant insert on public.contact_submissions to anon, authenticated;

-- Same limits as the form (name 120, email 254, project 160, message 4000).
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'contact_submissions_name_len') then
    alter table public.contact_submissions
      add constraint contact_submissions_name_len check (char_length(btrim(name)) between 1 and 120) not valid;
  end if;
  if not exists (select 1 from pg_constraint where conname = 'contact_submissions_email_len') then
    alter table public.contact_submissions
      add constraint contact_submissions_email_len check (char_length(btrim(email)) between 3 and 254 and email like '%_@_%') not valid;
  end if;
  if not exists (select 1 from pg_constraint where conname = 'contact_submissions_project_len') then
    alter table public.contact_submissions
      add constraint contact_submissions_project_len check (project is null or char_length(project) <= 160) not valid;
  end if;
  if not exists (select 1 from pg_constraint where conname = 'contact_submissions_message_len') then
    alter table public.contact_submissions
      add constraint contact_submissions_message_len check (char_length(btrim(message)) between 1 and 4000) not valid;
  end if;
end
$$;

-- The insert policy stays permissive on purpose (anyone may write to Reagan);
-- the column checks above bound what they can write.
drop policy if exists "contact_submissions_public_insert" on public.contact_submissions;
create policy "contact_submissions_public_insert" on public.contact_submissions
  for insert to anon, authenticated with check (true);

notify pgrst, 'reload schema';


-- ############################################################################
-- CHECKS — run after the above. Each should return what the comment says.
-- (For the anon-key checks, run on your machine:
--    node --env-file=.env.local scripts/verify-guest-comments.mjs )
-- ############################################################################

-- 1. No policy left that lets anon touch reviews directly → 0 rows
select policyname from pg_policies where tablename = 'reviews' and policyname = 'reviews_public_all';

-- 2. anon has no table privileges on reviews / comments / guests → 0 rows
select table_name, privilege_type from information_schema.role_table_grants
 where grantee = 'anon' and table_name in ('reviews', 'comments', 'guests', 'comment_reactions');

-- 3. anon may only INSERT contact submissions → one row: INSERT
select privilege_type from information_schema.role_table_grants
 where grantee = 'anon' and table_name = 'contact_submissions';

-- 4. the public views exist and hide the private note → no 'private_suggestion' row
select column_name from information_schema.columns where table_name = 'public_reviews';
