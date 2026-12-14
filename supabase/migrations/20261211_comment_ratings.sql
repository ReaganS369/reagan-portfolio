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
