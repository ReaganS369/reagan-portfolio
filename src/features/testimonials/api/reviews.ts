/** @format */

import { getSupabase } from '@/src/lib/supabase/client';
import { ensureGuestPass, getGuestPass, type GuestPass } from '@/src/lib/guestPass';
import { isMissingBackend, syncGuest } from '@/src/features/comments/api';

/**
 * Public reviews. Reads come from the `public_reviews` view (no private
 * notes); writes go through hash-checked RPCs tied to the visitor's guest
 * pass, so authors can edit or delete their own review later.
 *
 * Until supabase/migrations/20261205_guest_comments.sql is applied the view
 * doesn't exist: reads fall back to the table with an explicit column list
 * (never `private_suggestion`), new reviews use the old insert, and editing is
 * simply not offered. `secure` tells the UI which world it is in, so the
 * "only Reagan sees this" promise only shows when it's actually true.
 *
 * Moderation lives in the nngtw-admin app (service-role key, full access).
 */

export type ReviewStatus = 'pending' | 'approved' | 'hidden';
export type ReviewRecommendation = 'yes' | 'maybe' | 'no' | '';

export type Review = {
  id: string;
  display_name: string;
  avatar: string;
  rating: number;
  public_review: string;
  recommendation: ReviewRecommendation;
  relationship: string | null;
  status: ReviewStatus;
  featured: boolean;
  created_at: string;
  updated_at: string;
  edited_at?: string | null;
  guest_id?: string | null;
  /** Kept on this device only (submitted while the database was unreachable). */
  local?: boolean;
};

export type ReviewInput = {
  display_name: string;
  avatar: string;
  rating: number;
  public_review: string;
  private_suggestion?: string | null;
  recommendation?: ReviewRecommendation;
  relationship?: string | null;
};

const PUBLIC_COLUMNS =
  'id, display_name, avatar, rating, public_review, recommendation, relationship, status, featured, created_at, updated_at';
const LOCAL_STORAGE_KEY = 'user_submitted_reviews';
const LOCAL_MIGRATED_KEY = 'rs-reviews-migrated-v1';

/* ---------------- device-only reviews (legacy + offline) ---------------- */

type StoredReview = Review & { private_suggestion?: string | null };

function readLocal(): StoredReview[] {
  if (typeof window === 'undefined') return [];
  try {
    const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
    const list = stored ? JSON.parse(stored) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function writeLocal(list: StoredReview[]) {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(list));
  } catch {
    /* storage full / disabled */
  }
}

/** Device-only reviews never sent anywhere (ids start with "local-"). */
function unsentLocal(): StoredReview[] {
  return readLocal().filter((r) => String(r.id).startsWith('local-'));
}

function saveLocalReview(input: Omit<StoredReview, 'id' | 'created_at' | 'updated_at'>): Review {
  const now = new Date().toISOString();
  const review: StoredReview = {
    ...input,
    id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
    created_at: now,
    updated_at: now,
  };
  writeLocal([review, ...readLocal()]);
  const { private_suggestion: _omit, ...pub } = review;
  void _omit;
  return { ...pub, local: true };
}

/* ---------------- reads ---------------- */

export type ReviewsResult = { reviews: Review[]; secure: boolean };

export async function getApprovedReviews(): Promise<ReviewsResult> {
  const local: Review[] = unsentLocal().map(({ private_suggestion: _p, ...r }) => {
    void _p;
    return { ...r, local: true };
  });

  const view = await (await getSupabase())
    .from('public_reviews')
    .select('*')
    .order('featured', { ascending: false })
    .order('created_at', { ascending: false });

  if (!view.error) {
    return { reviews: [...local, ...((view.data ?? []) as Review[])], secure: true };
  }
  if (!isMissingBackend(view.error)) throw view.error;

  // Pre-migration fallback: explicit columns, never the private note.
  const table = await (await getSupabase())
    .from('reviews')
    .select(PUBLIC_COLUMNS)
    .eq('status', 'approved')
    .order('featured', { ascending: false })
    .order('created_at', { ascending: false });
  if (table.error) {
    if (isMissingBackend(table.error)) return { reviews: local, secure: false };
    throw table.error;
  }
  return { reviews: [...local, ...((table.data ?? []) as Review[])], secure: false };
}

/* ---------------- writes ---------------- */

export type CreateReviewResult = {
  review: Review;
  /** False when the database couldn't be reached and only this device has it. */
  synced: boolean;
  syncError?: string;
};

/**
 * Publishes a review on the visitor's guest pass (minting one from the form's
 * name and character if this is their first time).
 */
export async function createReview(input: ReviewInput): Promise<CreateReviewResult> {
  const pass = ensureGuestPass({
    displayName: input.display_name,
    avatar: input.avatar,
    relationship: input.relationship ?? '',
  });
  const base = {
    display_name: pass.displayName,
    avatar: pass.avatar,
    rating: input.rating,
    public_review: input.public_review.trim(),
    recommendation: input.recommendation ?? 'maybe',
    relationship: input.relationship ?? null,
    status: 'approved' as ReviewStatus,
    featured: false,
    guest_id: pass.guestId,
  };

  try {
    const { live } = await syncGuest(pass);
    if (live) {
      const { data, error } = await (await getSupabase()).rpc('create_review', {
        p_guest_id: pass.guestId,
        p_secret: pass.secret,
        p_rating: input.rating,
        p_public_review: input.public_review,
        p_private_suggestion: input.private_suggestion ?? null,
        p_recommendation: input.recommendation || 'maybe',
        p_relationship: input.relationship ?? null,
        p_honeypot: '',
      });
      if (error) throw error;
      const d = data as { id: string; created_at: string };
      return {
        review: { ...base, id: d.id, created_at: d.created_at, updated_at: d.created_at },
        synced: true,
      };
    }

    // Pre-migration: the old direct insert (no read-back of the row).
    const { data, error } = await (await getSupabase())
      .from('reviews')
      .insert({ ...base, private_suggestion: input.private_suggestion ?? null })
      .select('id, created_at, updated_at')
      .single();
    if (error) throw error;
    return { review: { ...base, ...(data as { id: string; created_at: string; updated_at: string }) }, synced: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : (err as { message?: string })?.message ?? 'Network error';
    // one review per guest: the server already has theirs (edit that instead)
    if (message.includes('already_posted')) throw new Error("You've already left a review. Edit yours instead.");
    return {
      review: saveLocalReview({ ...base, private_suggestion: input.private_suggestion ?? null }),
      synced: false,
      syncError: message,
    };
  }
}

function requirePass(): GuestPass {
  const pass = getGuestPass();
  if (!pass) throw new Error('No guest pass on this browser.');
  return pass;
}

export async function editReview(
  review: Review,
  input: Pick<ReviewInput, 'rating' | 'public_review' | 'private_suggestion' | 'recommendation'>,
): Promise<string> {
  if (review.local) {
    const at = new Date().toISOString();
    writeLocal(readLocal().map((r) => (r.id === review.id ? { ...r, ...input, edited_at: at } as StoredReview : r)));
    return at;
  }
  const pass = requirePass();
  const { data, error } = await (await getSupabase()).rpc('edit_review', {
    p_guest_id: pass.guestId,
    p_secret: pass.secret,
    p_review_id: review.id,
    p_rating: input.rating,
    p_public_review: input.public_review,
    p_private_suggestion: input.private_suggestion ?? null,
    p_recommendation: input.recommendation || null,
  });
  if (error) throw error;
  return data as string;
}

export async function deleteReview(review: Review): Promise<void> {
  if (review.local) {
    writeLocal(readLocal().filter((r) => r.id !== review.id));
    return;
  }
  const pass = requirePass();
  const { error } = await (await getSupabase()).rpc('delete_review', { p_guest_id: pass.guestId, p_secret: pass.secret, p_review_id: review.id });
  if (error) throw error;
}

export async function restoreReview(review: Review): Promise<void> {
  if (review.local) {
    writeLocal([review as StoredReview, ...readLocal()]);
    return;
  }
  const pass = requirePass();
  const { error } = await (await getSupabase()).rpc('restore_review', { p_guest_id: pass.guestId, p_secret: pass.secret, p_review_id: review.id });
  if (error) throw error;
}

/**
 * One-time move of reviews that only ever lived in this browser
 * (`user_submitted_reviews`, ids "local-…") onto the guest pass, once the
 * functions are live. Reviews that already reached the database stay as they
 * are: they were written before passes existed, so they're shown read-only.
 */
export async function migrateLocalReviews(): Promise<number> {
  if (typeof window === 'undefined') return 0;
  try {
    if (localStorage.getItem(LOCAL_MIGRATED_KEY) === '1') return 0;
  } catch {
    return 0;
  }
  const pending = unsentLocal();
  if (pending.length === 0) {
    try {
      localStorage.setItem(LOCAL_MIGRATED_KEY, '1');
    } catch {
      /* ignore */
    }
    return 0;
  }
  const first = pending[pending.length - 1];
  const pass = ensureGuestPass({ displayName: first.display_name, avatar: first.avatar, relationship: first.relationship ?? '' });
  const { live } = await syncGuest(pass).catch(() => ({ live: false }));
  if (!live) return 0;
  let moved = 0;
  for (const r of [...pending].reverse()) {
    const { error } = await (await getSupabase()).rpc('create_review', {
      p_guest_id: pass.guestId,
      p_secret: pass.secret,
      p_rating: r.rating,
      p_public_review: r.public_review,
      p_private_suggestion: r.private_suggestion ?? null,
      p_recommendation: r.recommendation || 'maybe',
      p_relationship: r.relationship ?? null,
      p_honeypot: '',
    });
    if (error) break;
    writeLocal(readLocal().filter((x) => x.id !== r.id));
    moved++;
  }
  if (moved === pending.length) {
    try {
      localStorage.setItem(LOCAL_MIGRATED_KEY, '1');
    } catch {
      /* ignore */
    }
  }
  return moved;
}

/**
 * Live updates. After the migration the server broadcasts only ids on the
 * public "reviews" topic (no row data, so private notes never travel); before
 * it, the table's postgres_changes feed is the only signal there is.
 */
export function subscribeToReviews(onChange: () => void): () => void {
  let stopped = false;
  let unsubscribe = () => {};
  getSupabase()
    .then((supabase) => {
      if (stopped) return;
      const channel = supabase
        .channel('reviews')
        .on('broadcast', { event: 'changed' }, () => onChange())
        .on('postgres_changes', { event: '*', schema: 'public', table: 'reviews' }, () => onChange())
        .subscribe();
      unsubscribe = () => {
        void supabase.removeChannel(channel);
      };
    })
    .catch(() => {
      /* no live updates; the list still loads */
    });
  return () => {
    stopped = true;
    unsubscribe();
  };
}
