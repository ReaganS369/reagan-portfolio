/** @format */

/**
 * Comments data layer. Reads go through the `public_comments` view, writes
 * through hash-checked RPCs (supabase/migrations/20261205_guest_comments.sql).
 *
 * Until that migration is applied, every call reports `live: false` and the
 * composer keeps working in local-only mode: comments are saved on this
 * device, shown only to their author, and pushed to the server automatically
 * on a later visit once the functions answer.
 */
import { getSupabase } from '@/src/lib/supabase/client';
import { updateGuestPass, type GuestPass, type GuestProfile } from '@/src/lib/guestPass';

export const REACTIONS = ['👍', '❤️', '🔥', '👏'] as const;
export type Reaction = (typeof REACTIONS)[number];

export interface CommentRow {
  id: string;
  target_type: 'project' | 'site';
  target_id: string;
  anchor: string | null;
  parent_id: string | null;
  body: string;
  is_owner: boolean;
  created_at: string;
  edited_at: string | null;
  guest_id: string | null;
  display_name: string;
  avatar: string | null;
  relationship: string | null;
  reactions: Partial<Record<Reaction, number>>;
  visibility: 'public' | 'private';
  /**
   * The commenter's 1–5 rating of this page (top-level comments only). Only
   * present once migration 20261211_comment_ratings.sql is applied; until then
   * it is never saved or shown.
   */
  rating?: number | null;
  /** Saved on this device only, waiting for comments to go live. */
  local?: boolean;
}

export interface NewComment {
  targetType: 'project' | 'site';
  targetId: string;
  body: string;
  anchor?: string | null;
  parentId?: string | null;
  visibility: 'public' | 'private';
  /** 1–5, per page; null/0 = not rated. */
  rating?: number | null;
  honeypot?: string;
}

type PgErr = { code?: string; message?: string; status?: number } | null | undefined;

/** The migration isn't applied yet (function or relation missing). */
export function isMissingBackend(err: PgErr): boolean {
  if (!err) return false;
  return ['PGRST202', 'PGRST205', '42P01', '42883', 'PGRST204'].includes(err.code ?? '') || err.status === 404;
}

/** Friendly text for the errors the functions raise on purpose. */
export function commentErrorText(err: unknown): string {
  const msg = (err as { message?: string })?.message ?? '';
  if (msg.includes('already_posted')) return "You've already commented here. Edit your comment instead.";
  if (msg.includes('rate_limited')) return "You're posting quickly — give it a minute and try again.";
  if (msg.includes('too_many_links')) return 'Keep it to two links or fewer.';
  if (msg.includes('repeated') || msg.includes('empty')) return 'Write a few real words first.';
  if (msg.includes('too_long')) return 'That one is too long — 2,000 characters at most.';
  if (msg.includes('forbidden')) return "This browser's pass doesn't match any more. Forget it from the identity menu and start fresh.";
  return "Couldn't post that right now. Check your connection and try again.";
}

/* ---------------- local-only store ---------------- */

const LOCAL_KEY = 'rs-comments-local-v1';
const REACTED_KEY = 'rs-reactions-v1';
const SYNCED_KEY = 'rs-guest-synced-v1';

interface LocalComment {
  id: string;
  target_type: 'project' | 'site';
  target_id: string;
  anchor: string | null;
  parent_id: string | null;
  body: string;
  visibility: 'public' | 'private';
  created_at: string;
  edited_at: string | null;
  deleted_at: string | null;
  guest_id: string;
}

function readLocal(): LocalComment[] {
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    const list = raw ? (JSON.parse(raw) as LocalComment[]) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function writeLocal(list: LocalComment[]) {
  try {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(list));
  } catch {
    /* storage full / disabled */
  }
}

function localToRow(c: LocalComment, pass: GuestPass | null): CommentRow {
  return {
    ...c,
    is_owner: false,
    display_name: pass?.displayName ?? 'You',
    avatar: pass?.avatar ?? null,
    relationship: pass?.relationship ?? null,
    reactions: {},
    local: true,
  };
}

export function getLocalComments(targetId: string, pass: GuestPass | null): CommentRow[] {
  if (typeof window === 'undefined') return [];
  return readLocal()
    .filter((c) => c.target_id === targetId && !c.deleted_at && (!pass || c.guest_id === pass.guestId))
    .map((c) => localToRow(c, pass));
}

/** Emojis this browser has given, per comment (the view only has counts). */
export function getMyReactions(): Record<string, Reaction[]> {
  try {
    return JSON.parse(localStorage.getItem(REACTED_KEY) ?? '{}');
  } catch {
    return {};
  }
}

function setMyReaction(commentId: string, emoji: Reaction, on: boolean) {
  const all = getMyReactions();
  const set = new Set(all[commentId] ?? []);
  if (on) set.add(emoji);
  else set.delete(emoji);
  all[commentId] = [...set];
  try {
    localStorage.setItem(REACTED_KEY, JSON.stringify(all));
  } catch {
    /* ignore */
  }
}

/* ---------------- reads ---------------- */

export async function fetchPublicComments(targetId: string): Promise<{ rows: CommentRow[]; live: boolean }> {
  const { data, error } = await (await getSupabase())
    .from('public_comments')
    .select('*')
    .eq('target_id', targetId)
    .order('created_at', { ascending: false })
    .limit(500);
  if (error) {
    if (isMissingBackend(error)) return { rows: [], live: false };
    throw error;
  }
  return { rows: (data ?? []).map((r) => ({ ...r, visibility: 'public' as const })), live: true };
}

export async function fetchMyPrivateComments(pass: GuestPass, targetId: string): Promise<CommentRow[]> {
  const { data, error } = await (await getSupabase()).rpc('get_my_private_comments', {
    p_guest_id: pass.guestId,
    p_secret: pass.secret,
    p_target_id: targetId,
  });
  if (error) return []; // unknown guest on the server yet, or not live: nothing private to show
  return ((data ?? []) as Omit<CommentRow, 'display_name'>[]).map((r) => ({
    ...r,
    is_owner: false,
    guest_id: pass.guestId,
    display_name: pass.displayName,
    avatar: pass.avatar,
    relationship: pass.relationship,
    reactions: {},
    visibility: 'private' as const,
  }));
}

/* ---------------- guest on the server ---------------- */

function profileKey(pass: GuestPass) {
  return `${pass.guestId}|${pass.displayName}|${pass.avatar}|${pass.relationship}`;
}

/** Creates the guest row (or updates its profile) once per profile change. */
export async function syncGuest(pass: GuestPass, force = false): Promise<{ live: boolean }> {
  if (!force) {
    try {
      if (sessionStorage.getItem(SYNCED_KEY) === profileKey(pass)) return { live: true };
    } catch {
      /* ignore */
    }
  }
  const { error } = await (await getSupabase()).rpc('upsert_guest', {
    p_guest_id: pass.guestId,
    p_secret: pass.secret,
    p_display_name: pass.displayName,
    p_avatar: pass.avatar,
    p_relationship: pass.relationship,
  });
  if (error) {
    if (isMissingBackend(error)) return { live: false };
    throw error;
  }
  try {
    sessionStorage.setItem(SYNCED_KEY, profileKey(pass));
  } catch {
    /* ignore */
  }
  return { live: true };
}

/** For "I have a code": the profile the server holds for that pass. */
export async function fetchGuestProfile(pass: GuestPass) {
  const { data, error } = await (await getSupabase()).rpc('get_guest_profile', { p_guest_id: pass.guestId, p_secret: pass.secret });
  if (error || !data?.[0]) return null;
  return data[0] as { display_name: string; avatar: string | null; relationship: string | null };
}

/* ---------------- writes ---------------- */

/**
 * create_comment, with the page rating when there is one. Until the rating
 * migration (20261211_comment_ratings.sql) is applied the function has no
 * p_rating, so PostgREST answers PGRST202 for that call: post again without
 * it, so the comment still goes up and the rating is simply not saved.
 */
async function rpcCreateComment(args: Record<string, unknown>, rating: number | null | undefined) {
  const valid = typeof rating === 'number' && rating >= 1 && rating <= 5 ? Math.round(rating) : null;
  if (valid !== null && !args.p_parent_id) {
    const res = await (await getSupabase()).rpc('create_comment', { ...args, p_rating: valid });
    if (!res.error || res.error.code !== 'PGRST202') return { ...res, rating: res.error ? null : valid };
  }
  const res = await (await getSupabase()).rpc('create_comment', args);
  return { ...res, rating: null };
}

export async function createComment(pass: GuestPass, input: NewComment): Promise<CommentRow> {
  const { live } = await syncGuest(pass);
  const base = {
    target_type: input.targetType,
    target_id: input.targetId,
    anchor: input.anchor ?? null,
    parent_id: input.parentId ?? null,
    body: input.body.trim(),
    visibility: input.visibility,
    guest_id: pass.guestId,
    edited_at: null,
  };
  if (live) {
    const { data, error, rating } = await rpcCreateComment(
      {
        p_guest_id: pass.guestId,
        p_secret: pass.secret,
        p_target_type: input.targetType,
        p_target_id: input.targetId,
        p_body: input.body,
        p_anchor: input.anchor ?? null,
        p_parent_id: input.parentId ?? null,
        p_visibility: input.visibility,
        p_honeypot: input.honeypot ?? '',
      },
      input.rating,
    );
    if (!error) {
      const d = data as { id: string; created_at: string; parent_id: string | null };
      return {
        ...base,
        rating,
        id: d.id,
        parent_id: d.parent_id,
        created_at: d.created_at,
        is_owner: false,
        display_name: pass.displayName,
        avatar: pass.avatar,
        relationship: pass.relationship,
        reactions: {},
      };
    }
    if (!isMissingBackend(error)) throw error;
  }
  if (input.honeypot) throw new Error('rejected');
  // Local-only mode
  const local: LocalComment = {
    ...base,
    id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    created_at: new Date().toISOString(),
    deleted_at: null,
  };
  writeLocal([local, ...readLocal()]);
  return localToRow(local, pass);
}

export async function editComment(pass: GuestPass, row: CommentRow, body: string): Promise<string> {
  if (row.local) {
    const at = new Date().toISOString();
    writeLocal(readLocal().map((c) => (c.id === row.id ? { ...c, body: body.trim(), edited_at: at } : c)));
    return at;
  }
  const { data, error } = await (await getSupabase()).rpc('edit_comment', {
    p_guest_id: pass.guestId,
    p_secret: pass.secret,
    p_comment_id: row.id,
    p_body: body,
  });
  if (error) throw error;
  return data as string;
}

/**
 * Edit your own comment in full: text, rating (top-level only) and Public /
 * Private (edit_comment_full, 20261212_comments_v3.sql). Until that migration
 * is applied the function is missing (PGRST202): the text is still saved with
 * the old edit_comment, and `full` says the rest wasn't.
 */
export async function editCommentFull(
  pass: GuestPass,
  row: CommentRow,
  input: { body: string; rating: number | null; visibility: 'public' | 'private' },
): Promise<{ edited_at: string; rating: number | null; visibility: 'public' | 'private'; full: boolean }> {
  if (row.local) {
    const at = new Date().toISOString();
    writeLocal(
      readLocal().map((c) => (c.id === row.id ? { ...c, body: input.body.trim(), visibility: input.visibility, edited_at: at } : c)),
    );
    return { edited_at: at, rating: null, visibility: input.visibility, full: true };
  }
  const rating = typeof input.rating === 'number' && input.rating >= 1 && input.rating <= 5 ? Math.round(input.rating) : null;
  const { data, error } = await (await getSupabase()).rpc('edit_comment_full', {
    p_guest_id: pass.guestId,
    p_secret: pass.secret,
    p_comment_id: row.id,
    p_body: input.body,
    p_rating: rating,
    p_visibility: input.visibility,
  });
  if (!error) {
    const d = data as { edited_at: string; rating: number | null; visibility: 'public' | 'private' };
    return { ...d, full: true };
  }
  if (error.code !== 'PGRST202') throw error;
  const at = await editComment(pass, row, input.body);
  return { edited_at: at, rating: row.rating ?? null, visibility: row.visibility, full: false };
}

/**
 * One profile per guest: saves name, character and "how you know me" on this
 * browser and on the server, where every comment (the views read the guest
 * row) and the homepage review follow it. update_guest_profile also updates
 * the review's stored copy (20261212_comments_v3.sql); before that migration
 * upsert_guest updates the guest row, which the views already show.
 */
export async function saveGuestProfile(pass: GuestPass, profile: GuestProfile): Promise<GuestPass> {
  const same =
    pass.displayName === profile.displayName.trim() &&
    pass.avatar === profile.avatar &&
    pass.relationship === profile.relationship.trim();
  const next = same ? pass : (updateGuestPass(profile) ?? pass);
  if (same) return next;
  const { error } = await (await getSupabase()).rpc('update_guest_profile', {
    p_guest_id: next.guestId,
    p_secret: next.secret,
    p_display_name: next.displayName,
    p_avatar: next.avatar,
    p_relationship: next.relationship,
  });
  if (!error) {
    try {
      sessionStorage.setItem(SYNCED_KEY, profileKey(next));
    } catch {
      /* ignore */
    }
    return next;
  }
  // not migrated yet, or the guest isn't on the server yet: upsert creates or updates it
  await syncGuest(next, true).catch(() => ({ live: false }));
  return next;
}

export async function deleteComment(pass: GuestPass, row: CommentRow): Promise<void> {
  if (row.local) {
    writeLocal(readLocal().map((c) => (c.id === row.id ? { ...c, deleted_at: new Date().toISOString() } : c)));
    return;
  }
  const { error } = await (await getSupabase()).rpc('delete_comment', { p_guest_id: pass.guestId, p_secret: pass.secret, p_comment_id: row.id });
  if (error) throw error;
}

export async function restoreComment(pass: GuestPass, row: CommentRow): Promise<void> {
  if (row.local) {
    writeLocal(readLocal().map((c) => (c.id === row.id ? { ...c, deleted_at: null } : c)));
    return;
  }
  const { error } = await (await getSupabase()).rpc('restore_comment', { p_guest_id: pass.guestId, p_secret: pass.secret, p_comment_id: row.id });
  if (error) throw error;
}

export async function toggleReaction(pass: GuestPass, row: CommentRow, emoji: Reaction): Promise<boolean> {
  await syncGuest(pass);
  const { data, error } = await (await getSupabase()).rpc('toggle_reaction', {
    p_guest_id: pass.guestId,
    p_secret: pass.secret,
    p_comment_id: row.id,
    p_emoji: emoji,
  });
  if (error) throw error;
  setMyReaction(row.id, emoji, Boolean(data));
  return Boolean(data);
}

/** Push this device's local-only comments once the server is live. */
export async function syncLocalComments(pass: GuestPass): Promise<number> {
  const pending = readLocal().filter((c) => c.guest_id === pass.guestId && !c.deleted_at);
  if (pending.length === 0) return 0;
  const { live } = await syncGuest(pass);
  if (!live) return 0;
  let done = 0;
  // oldest first, so replies follow their parents; local parents can't be mapped, so they post as top-level
  for (const c of [...pending].reverse()) {
    const { error } = await (await getSupabase()).rpc('create_comment', {
      p_guest_id: pass.guestId,
      p_secret: pass.secret,
      p_target_type: c.target_type,
      p_target_id: c.target_id,
      p_body: c.body,
      p_anchor: c.anchor,
      p_parent_id: c.parent_id?.startsWith('local-') ? null : c.parent_id,
      p_visibility: c.visibility,
      p_honeypot: '',
    });
    if (error) break;
    writeLocal(readLocal().filter((x) => x.id !== c.id));
    done++;
  }
  return done;
}

/** Realtime: the server broadcasts only ids; re-read the view on any change. */
export function subscribeComments(targetId: string, onChange: () => void): () => void {
  let stopped = false;
  let unsubscribe = () => {};
  getSupabase()
    .then((supabase) => {
      if (stopped) return;
      const channel = supabase
        .channel(`comments:${targetId}`)
        .on('broadcast', { event: 'changed' }, () => onChange())
        .subscribe();
      unsubscribe = () => {
        void supabase.removeChannel(channel);
      };
    })
    .catch(() => {
      /* no live updates; the thread still loads */
    });
  return () => {
    stopped = true;
    unsubscribe();
  };
}
