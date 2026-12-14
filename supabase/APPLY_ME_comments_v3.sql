-- ============================================================================
-- APPLY ME: comments v3 (Dec 2026)
--
-- Paste this whole file into Supabase -> SQL Editor -> New query -> Run.
-- It is the two migrations below, in order, and is safe to run more than once
-- (additive, deletes nothing):
--   1. supabase/migrations/20261211_comment_ratings.sql  (page star ratings)
--   2. supabase/migrations/20261212_comments_v3.sql      (one per guest, full
--      edit, shared profile)
-- Until it runs the site keeps working: ratings and the full edit are skipped,
-- and "one per person" is enforced in the browser only.
-- ============================================================================

-- ============================================================================
-- Comment ratings: a per-page 1–5 star rating on top-level comments
--
-- NOT APPLIED YET. Applying it needs Reagan's separate OK.
--
-- The comment pop-up (src/features/comments, CommentModal) lets a visitor rate
-- the page they comment on. The rating belongs to that comment and that page
-- (target_id); it is kept apart from the homepage's overall review rating
-- (public.reviews.rating), which this file does not touch.
--
-- Until this runs, the site degrades on its own: create_comment has no
-- p_rating, PostgREST answers PGRST202, and api.ts posts again without it, so
-- the comment goes up and the rating is simply not saved or shown.
--
-- Additive and idempotent like 20261205_guest_comments.sql: safe to run more
-- than once, never drops a table or deletes data. Replies never carry a rating.
-- ============================================================================

-- 1. The column: nullable, 1–5.
alter table public.comments
  add column if not exists rating smallint
  check (rating is null or rating between 1 and 5);

-- 2. Public view: the rating goes last (create or replace can only append).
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
  ) as reactions,
  c.rating
from public.comments c
left join public.guests g on g.id = c.guest_id
where c.status = 'approved'
  and c.deleted_at is null
  and c.visibility = 'public';

grant select on public.public_comments to anon, authenticated;

-- 3. create_comment gains p_rating. The old 9-argument version is dropped
--    first: two overloads would make PostgREST's named-argument call
--    ambiguous. p_rating defaults to null, so callers that leave it out
--    (replies, older clients) keep working.
drop function if exists public.create_comment(uuid, text, text, text, text, text, uuid, text, text);

create or replace function public.create_comment(
  p_guest_id uuid,
  p_secret text,
  p_target_type text,
  p_target_id text,
  p_body text,
  p_anchor text default null,
  p_parent_id uuid default null,
  p_visibility text default 'public',
  p_honeypot text default '',
  p_rating int default null
) returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_body text;
  v_parent public.comments%rowtype;
  v_row public.comments%rowtype;
  v_rating smallint;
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

  -- Only top-level comments rate the page; out-of-range values are dropped.
  v_rating := case
    when p_parent_id is null and p_rating between 1 and 5 then p_rating::smallint
    else null
  end;

  insert into public.comments (guest_id, target_type, target_id, anchor, parent_id, body, visibility, rating)
  values (
    p_guest_id,
    p_target_type,
    left(btrim(p_target_id), 120),
    nullif(lower(btrim(coalesce(p_anchor, ''))), ''),
    p_parent_id,
    v_body,
    case when p_visibility = 'private' then 'private' else 'public' end,
    v_rating
  )
  returning * into v_row;

  return jsonb_build_object('id', v_row.id, 'created_at', v_row.created_at,
                            'parent_id', v_row.parent_id, 'visibility', v_row.visibility,
                            'rating', v_row.rating);
end;
$$;

-- 4. The author's own private comments carry their rating too. The return
--    type changes, so the function is dropped and made again.
drop function if exists public.get_my_private_comments(uuid, text, text);

create or replace function public.get_my_private_comments(p_guest_id uuid, p_secret text, p_target_id text)
returns table (
  id uuid, target_type text, target_id text, anchor text, parent_id uuid, body text,
  created_at timestamptz, edited_at timestamptz, rating smallint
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
    select c.id, c.target_type, c.target_id, c.anchor, c.parent_id, c.body, c.created_at, c.edited_at, c.rating
      from public.comments c
     where c.guest_id = p_guest_id and c.target_id = p_target_id
       and c.visibility = 'private' and c.deleted_at is null
     order by c.created_at desc;
end;
$$;

grant execute on function
  public.create_comment(uuid, text, text, text, text, text, uuid, text, text, int),
  public.get_my_private_comments(uuid, text, text)
to anon, authenticated;

-- Let PostgREST see the new objects immediately.
notify pgrst, 'reload schema';


-- ============================================================================
-- Comments v3: one post per guest per page, full edit, shared profile
--
-- Runs AFTER 20261211_comment_ratings.sql (it relies on comments.rating and
-- the 10-argument create_comment). supabase/APPLY_ME_comments_v3.sql is both
-- files in one, for pasting into the SQL editor.
--
-- What it adds:
--   1. One top-level comment per guest per page, and one homepage review per
--      guest: checked inside create_comment / create_review ('already_posted'),
--      plus partial unique indexes as a backstop. Replies and comments pinned
--      to one image or video (anchor) are not limited.
--   2. edit_comment_full: the author edits text, rating and Public / Private
--      of their own comment (guest id + secret hash, like every other write).
--   3. update_guest_profile: name, character and "how you know me" for the
--      guest AND the copies stored on their reviews, so a change shows on every
--      comment (the views already read the guest row) and on their review.
--
-- Additive and idempotent: safe to run more than once, deletes nothing. If a
-- guest already has two live comments on one page (or two live reviews), the
-- unique index for that table is skipped with a NOTICE instead of failing; the
-- functions still stop anyone posting another one.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 1. One per guest per target
-- ---------------------------------------------------------------------------

do $$
begin
  if exists (
    select 1 from public.comments
     where parent_id is null and anchor is null and deleted_at is null and guest_id is not null
     group by guest_id, target_type, target_id
    having count(*) > 1
  ) then
    raise notice 'comments_one_per_guest_target skipped: a guest has more than one live comment on a page';
  else
    create unique index if not exists comments_one_per_guest_target
      on public.comments (guest_id, target_type, target_id)
      where parent_id is null and anchor is null and deleted_at is null and guest_id is not null;
  end if;

  if exists (
    select 1 from public.reviews
     where deleted_at is null and guest_id is not null
     group by guest_id
    having count(*) > 1
  ) then
    raise notice 'reviews_one_per_guest skipped: a guest has more than one live review';
  else
    create unique index if not exists reviews_one_per_guest
      on public.reviews (guest_id)
      where deleted_at is null and guest_id is not null;
  end if;
end $$;

-- create_comment: same signature as 20261211 (p_rating last), plus the check.
create or replace function public.create_comment(
  p_guest_id uuid,
  p_secret text,
  p_target_type text,
  p_target_id text,
  p_body text,
  p_anchor text default null,
  p_parent_id uuid default null,
  p_visibility text default 'public',
  p_honeypot text default '',
  p_rating int default null
) returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_body text;
  v_parent public.comments%rowtype;
  v_row public.comments%rowtype;
  v_rating smallint;
  v_target text := left(btrim(p_target_id), 120);
  v_anchor text := nullif(lower(btrim(coalesce(p_anchor, ''))), '');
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

  -- one top-level comment per page: the author edits that one instead
  if p_parent_id is null and v_anchor is null and exists (
    select 1 from public.comments
     where guest_id = p_guest_id and target_type = p_target_type and target_id = v_target
       and parent_id is null and anchor is null and deleted_at is null
  ) then
    raise exception 'already_posted' using errcode = '23505';
  end if;

  v_body := public._clean_body(p_body, 2000);

  if p_parent_id is not null then
    select * into v_parent from public.comments where id = p_parent_id;
    if not found or v_parent.deleted_at is not null
       or v_parent.target_type <> p_target_type or v_parent.target_id <> p_target_id then
      raise exception 'bad_parent' using errcode = '22023';
    end if;
    if v_parent.parent_id is not null then
      p_parent_id := v_parent.parent_id;
    end if;
  end if;

  v_rating := case
    when p_parent_id is null and p_rating between 1 and 5 then p_rating::smallint
    else null
  end;

  insert into public.comments (guest_id, target_type, target_id, anchor, parent_id, body, visibility, rating)
  values (
    p_guest_id, p_target_type, v_target, v_anchor, p_parent_id, v_body,
    case when p_visibility = 'private' then 'private' else 'public' end,
    v_rating
  )
  returning * into v_row;

  return jsonb_build_object('id', v_row.id, 'created_at', v_row.created_at,
                            'parent_id', v_row.parent_id, 'visibility', v_row.visibility,
                            'rating', v_row.rating);
end;
$$;

-- create_review: same signature as before, plus the one-per-guest check.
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
  if exists (select 1 from public.reviews where guest_id = p_guest_id and deleted_at is null) then
    raise exception 'already_posted' using errcode = '23505';
  end if;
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

-- ---------------------------------------------------------------------------
-- 2. Full edit of your own comment: text, rating (top-level only), visibility
-- ---------------------------------------------------------------------------

create or replace function public.edit_comment_full(
  p_guest_id uuid,
  p_secret text,
  p_comment_id uuid,
  p_body text,
  p_rating int default null,
  p_visibility text default null
) returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_body text;
  v_row public.comments%rowtype;
begin
  if not public._guest_ok(p_guest_id, p_secret) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  v_body := public._clean_body(p_body, 2000);
  update public.comments
     set body = v_body,
         rating = case
           when parent_id is null and p_rating between 1 and 5 then p_rating::smallint
           else null
         end,
         visibility = case
           when p_visibility in ('public', 'private') then p_visibility
           else visibility
         end,
         edited_at = now()
   where id = p_comment_id and guest_id = p_guest_id and deleted_at is null
  returning * into v_row;
  if not found then raise exception 'not_found' using errcode = 'P0002'; end if;
  return jsonb_build_object('edited_at', v_row.edited_at, 'rating', v_row.rating, 'visibility', v_row.visibility);
end;
$$;

-- ---------------------------------------------------------------------------
-- 3. One profile per guest, everywhere
-- ---------------------------------------------------------------------------

create or replace function public.update_guest_profile(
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
declare
  v_name text := left(btrim(coalesce(p_display_name, '')), 60);
  v_avatar text := left(p_avatar, 2000);
  v_rel text := left(btrim(coalesce(p_relationship, '')), 60);
begin
  if not public._guest_ok(p_guest_id, p_secret) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  update public.guests
     set display_name = coalesce(nullif(v_name, ''), display_name),
         avatar = v_avatar,
         relationship = v_rel
   where id = p_guest_id;
  -- the review keeps its own copy (the admin app reads the table): keep it in step
  update public.reviews
     set display_name = coalesce(nullif(v_name, ''), display_name),
         avatar = coalesce(v_avatar, avatar),
         relationship = coalesce(nullif(v_rel, ''), relationship)
   where guest_id = p_guest_id;
end;
$$;

grant execute on function
  public.create_comment(uuid, text, text, text, text, text, uuid, text, text, int),
  public.create_review(uuid, text, int, text, text, text, text, text),
  public.edit_comment_full(uuid, text, uuid, text, int, text),
  public.update_guest_profile(uuid, text, text, text, text)
to anon, authenticated;

notify pgrst, 'reload schema';
