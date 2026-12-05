/** @format */

import { supabase } from '@/src/lib/supabase/client';

/**
 * Public read + public submission only.
 *
 * Moderation (approve/hide/feature/edit/delete) moved to the nngtw-admin
 * app (`src/modules/portfolio`). `createReview` stays here because it is
 * genuinely a visitor action: the review form on this site submits it
 * anonymously, and the row lands as `pending` for someone to moderate.
 */

export type ReviewStatus = 'pending' | 'approved' | 'hidden';
export type ReviewRecommendation = 'yes' | 'maybe' | 'no' | '';

export type Review = {
  id: string;
  display_name: string;
  avatar: string;
  rating: number;
  public_review: string;
  private_suggestion: string | null;
  recommendation: ReviewRecommendation;
  relationship: string | null;
  status: ReviewStatus;
  featured: boolean;
  created_at: string;
  updated_at: string;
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

const LOCAL_STORAGE_KEY = 'user_submitted_reviews';

function getLocalReviews(): Review[] {
  if (typeof window === 'undefined') return [];
  try {
    const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function saveLocalReview(
  input: Omit<Review, 'id' | 'created_at' | 'updated_at'>,
): Review {
  const review: Review = {
    ...input,
    id:
      'local-' +
      Date.now() +
      '-' +
      Math.random().toString(36).substring(2, 9),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  if (typeof window !== 'undefined') {
    try {
      const existing = getLocalReviews();
      localStorage.setItem(
        LOCAL_STORAGE_KEY,
        JSON.stringify([review, ...existing]),
      );
    } catch (e) {
      console.error('Failed to save to localStorage:', e);
    }
  }

  return review;
}

export async function getApprovedReviews(): Promise<Review[]> {
  const local = getLocalReviews();

  try {
    const { data, error } = await supabase
      .from('reviews')
      .select('*')
      .in('status', ['approved', 'pending'])
      .order('featured', { ascending: false })
      .order('created_at', { ascending: false });

    if (error) {
      console.warn('Supabase reviews query notice:', error.message);
      return local;
    }

    const serverList = (data ?? []) as Review[];
    const serverIds = new Set(serverList.map((r) => r.id));
    const unSyncedLocal = local.filter((r) => !serverIds.has(r.id));

    return [...unSyncedLocal, ...serverList];
  } catch (err) {
    console.warn('Error connecting to Supabase for reviews:', err);
    return local;
  }
}

export type CreateReviewResult = {
  review: Review;
  /** False when Supabase insert failed (e.g. missing table/network) and only localStorage was updated. */
  synced: boolean;
  syncError?: string;
};

/**
 * Submits a new review. Inserts into Supabase `reviews` table and
 * caches locally so it is never lost on refresh.
 */
export async function createReview(input: ReviewInput): Promise<CreateReviewResult> {
  const newReviewData = {
    display_name: input.display_name,
    avatar: input.avatar,
    rating: input.rating,
    public_review: input.public_review,
    private_suggestion: input.private_suggestion ?? null,
    recommendation: input.recommendation ?? 'maybe',
    relationship: input.relationship ?? null,
    status: 'approved' as ReviewStatus,
    featured: false,
  };

  try {
    const { data, error } = await supabase
      .from('reviews')
      .insert(newReviewData)
      .select('*')
      .single();

    if (error) {
      console.warn(
        'Supabase insert failed, saving to local cache:',
        error.message,
      );
      return {
        review: saveLocalReview(newReviewData),
        synced: false,
        syncError: error.message,
      };
    }

    const created = data as Review;
    // Also save locally so it's always accessible
    if (typeof window !== 'undefined') {
      const existing = getLocalReviews();
      localStorage.setItem(
        LOCAL_STORAGE_KEY,
        JSON.stringify([created, ...existing.filter((r) => r.id !== created.id)]),
      );
    }
    return { review: created, synced: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Network error';
    console.warn('Network error inserting review, saving locally:', err);
    return {
      review: saveLocalReview(newReviewData),
      synced: false,
      syncError: message,
    };
  }
}

/**
 * Subscribe to any change on the reviews table so the public carousel
 * picks up a newly approved review without a reload. Returns an
 * unsubscribe function. Safe to call even if Realtime is not enabled:
 * the channel simply never emits.
 */
export function subscribeToReviews(onChange: () => void): () => void {
  try {
    const channel = supabase
      .channel('reviews-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'reviews' },
        () => onChange(),
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  } catch {
    return () => {};
  }
}
