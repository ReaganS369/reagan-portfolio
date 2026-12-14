/** @format */

'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, useInView } from 'motion/react';
import { SectionHead } from '@/src/components/site/SectionHead';
import { Button } from '@/src/components/ui/Button';
import ReviewModal from '../ReviewModal';
import { ReviewAvatar } from '../ReviewAvatar';
import {
  createReview,
  deleteReview,
  editReview,
  getApprovedReviews,
  migrateLocalReviews,
  restoreReview,
  subscribeToReviews,
  type Review,
} from '../../api/reviews';
import { useGuestPass } from '@/src/lib/useGuestPass';
import { saveGuestProfile } from '@/src/features/comments/api';
import { ReviewsCarousel } from './ReviewsCarousel';
import ReviewReadMoreModal from './ReviewReadMoreModal';
import '../../styles/testimonials.css';
import { EASE } from '@/src/lib/motion';

export type ReviewFormValues = {
  avatar: string;
  rating: number;
  displayName: string;
  publicReview: string;
  privateSuggestion: string;
  recommend: 'yes' | 'maybe' | 'no' | '';
  recommendReason: string;
  relationship: string;
};


const heading = {
  hidden: { opacity: 0, y: 32 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } },
};

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="stars" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <span key={i} className={i < rating ? 'star star--filled' : 'star'}>
          ★
        </span>
      ))}
    </div>
  );
}

type SubmittedReviewState = {
  values: ReviewFormValues;
  synced: boolean | null;
  syncError?: string;
};

function PendingPreviewCard({ state }: { state: SubmittedReviewState }) {
  const { values: review, synced, syncError } = state;
  const recommendText = useMemo(() => {
    if (review.recommend === 'yes') return 'Would recommend';
    if (review.recommend === 'maybe') return 'May recommend';
    if (review.recommend === 'no') return 'Would not recommend';
    return 'No recommendation selected';
  }, [review.recommend]);

  const badgeText =
    synced === false
      ? "Couldn't publish right now — your note is saved on this device."
      : synced === true
        ? 'Note published'
        : 'Publishing your note…';

  const noteText =
    synced === false
      ? "It'll stay here on this device. Try again later from the same browser."
      : synced === true
        ? 'Thank you — it means a lot.'
        : 'One moment…';
  void syncError;

  return (
    <div className="review-preview-card">
      <span className="review-preview-badge">{badgeText}</span>
      <div className="review-preview-header">
        <ReviewAvatar avatarId={review.avatar} size={52} className="review-avatar" />
        <div>
          <span className="testimonial-name">{review.displayName}</span>
          <span className="testimonial-role">
            {review.relationship || 'Reviewer'} · {recommendText}
          </span>
        </div>
      </div>
      <StarRating rating={review.rating} />
      <blockquote className="testimonial-review">
        &ldquo;{review.publicReview}&rdquo;
      </blockquote>
      <p className="review-preview-note">{noteText}</p>
    </div>
  );
}

export function Testimonials() {
  const ref = useRef<HTMLElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });
  const pass = useGuestPass();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Review | null>(null);
  const [submittedReview, setSubmittedReview] =
    useState<SubmittedReviewState | null>(null);

  const [approvedReviews, setApprovedReviews] = useState<Review[]>([]);
  const [secure, setSecure] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [readMoreReview, setReadMoreReview] = useState<Review | null>(null);
  const [toast, setToast] = useState<{ text: string; undo?: () => void } | null>(null);

  const loadReviews = useCallback(async () => {
    try {
      const result = await getApprovedReviews();
      setApprovedReviews(result.reviews);
      setSecure(result.secure);
      setError(null);
      // Once the secure functions are live, move device-only reviews onto the pass (once).
      if (result.secure) {
        const moved = await migrateLocalReviews().catch(() => 0);
        if (moved > 0) setApprovedReviews((await getApprovedReviews()).reviews);
      }
    } catch {
      setError("Couldn't load the notes right now.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // first load is the same call the retry and live updates use
    const t = window.setTimeout(() => void loadReviews(), 0);
    // Live sync: admin approvals/edits/deletes appear here without a refresh.
    const unsubscribe = subscribeToReviews(() => void loadReviews());
    return () => {
      window.clearTimeout(t);
      unsubscribe();
    };
  }, [loadReviews]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 6000);
    return () => window.clearTimeout(t);
  }, [toast]);

  const averageRating = useMemo(() => {
    if (approvedReviews.length === 0) return 0;
    const sum = approvedReviews.reduce((acc, r) => acc + r.rating, 0);
    return sum / approvedReviews.length;
  }, [approvedReviews]);

  const privateNote = (values: ReviewFormValues) => {
    const reason = values.recommend === 'no' ? values.recommendReason.trim() : '';
    const suggestion = values.privateSuggestion.trim();
    return [reason ? `Why not recommend: ${reason}` : '', suggestion].filter(Boolean).join('\n\n') || null;
  };

  // One review per guest: theirs (this browser's pass) turns "Leave a Note" into "Edit your review".
  const myReview = useMemo(
    () => (pass ? (approvedReviews.find((r) => r.guest_id === pass.guestId) ?? null) : null),
    [approvedReviews, pass],
  );

  /** One profile per guest: the form's name, character and "how you know me" go everywhere. */
  const saveProfile = async (values: ReviewFormValues) => {
    if (!pass) return;
    const profile = {
      displayName: values.displayName.trim(),
      avatar: values.avatar || pass.avatar,
      relationship: values.relationship,
    };
    const before = `${pass.displayName}|${pass.avatar}|${pass.relationship}`;
    const next = await saveGuestProfile(pass, profile);
    if (`${next.displayName}|${next.avatar}|${next.relationship}` === before) return;
    setApprovedReviews((list) =>
      list.map((r) =>
        r.guest_id === next.guestId
          ? { ...r, display_name: next.displayName, avatar: next.avatar, relationship: next.relationship || r.relationship }
          : r,
      ),
    );
  };

  const handleSubmit = async (values: ReviewFormValues) => {
    await saveProfile(values);
    if (editing) {
      const target = editing;
      const before = approvedReviews;
      const at = new Date().toISOString();
      setApprovedReviews((list) =>
        list.map((r) =>
          r.id === target.id
            ? {
                ...r,
                rating: values.rating,
                public_review: values.publicReview.trim(),
                recommendation: values.recommend || r.recommendation,
                edited_at: at,
              }
            : r,
        ),
      );
      setEditing(null);
      try {
        await editReview(target, {
          rating: values.rating,
          public_review: values.publicReview,
          private_suggestion: privateNote(values),
          recommendation: values.recommend || undefined,
        });
        setToast({ text: 'Your review is updated on the homepage.' });
      } catch {
        setApprovedReviews(before);
        setToast({ text: "Couldn't save that edit — try again." });
      }
      return;
    }

    setSubmittedReview({ values, synced: null });
    const result = await createReview({
      avatar: values.avatar || 'neutral-1',
      rating: values.rating,
      display_name: values.displayName,
      public_review: values.publicReview,
      private_suggestion: privateNote(values),
      recommendation: values.recommend || 'maybe',
      relationship: values.relationship || null,
    }).catch((err) => {
      setSubmittedReview(null);
      throw err;
    });
    setSubmittedReview({ values, synced: result.synced, syncError: result.syncError });
    setApprovedReviews((prev) => [result.review, ...prev.filter((r) => r.id !== result.review.id)]);
    if (result.synced) await loadReviews();
  };

  const handleDelete = (review: Review) => {
    setApprovedReviews((list) => list.filter((r) => r.id !== review.id));
    deleteReview(review).then(
      () =>
        setToast({
          text: 'Your review is deleted from What Others Say.',
          undo: () =>
            restoreReview(review)
              .then(() => setApprovedReviews((list) => [review, ...list.filter((r) => r.id !== review.id)]))
              .catch(() => setToast({ text: "Couldn't bring it back." })),
        }),
      () => {
        setApprovedReviews((list) => [review, ...list.filter((r) => r.id !== review.id)]);
        setToast({ text: "Couldn't delete that — try again." });
      },
    );
  };

  return (
    <section className="testimonials-section" ref={ref} aria-labelledby="testimonials-heading">
      <div className="section-heading-wrapper">
        <div className="heading-container testimonials-heading-row">
          <motion.div
            initial="hidden"
            animate={isInView ? 'show' : 'hidden'}
            variants={heading}
          >
            <SectionHead
              index="04"
              eyebrow="Kind Words"
              title="What Others Say"
              id="testimonials-heading"
            />
          </motion.div>

          <motion.div
            className="testimonials-heading-meta"
            initial="hidden"
            animate={isInView ? 'show' : 'hidden'}
            variants={heading}
            transition={{ delay: 0.1 }}
          >
            {approvedReviews.length > 0 && (
              <div className="testimonials-avg" aria-hidden="true">
                <span className="testimonials-avg__number">
                  {averageRating.toFixed(1)}
                </span>
                <StarRating rating={Math.round(averageRating)} />
                <span className="testimonials-avg__count">
                  from {approvedReviews.length} review
                  {approvedReviews.length === 1 ? '' : 's'}
                </span>
              </div>
            )}
            <Button
              variant="primary"
              onClick={() => {
                setEditing(myReview);
                setModalOpen(true);
              }}
            >
              {myReview ? 'Edit your review' : 'Leave a Note'}
            </Button>
          </motion.div>
        </div>
      </div>

      <motion.div
        className="testimonials-container"
        initial={{ opacity: 0, y: 24 }}
        animate={isInView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.7, ease: EASE, delay: 0.15 }}
      >
        {submittedReview && <PendingPreviewCard state={submittedReview} />}

        <ReviewsCarousel
          reviews={approvedReviews}
          loading={loading}
          error={error}
          onRetry={() => {
            setLoading(true);
            void loadReviews();
          }}
          onReadMore={setReadMoreReview}
          ownerId={pass?.guestId ?? null}
          onEdit={(review) => {
            setEditing(review);
            setModalOpen(true);
          }}
          onDelete={handleDelete}
        />
      </motion.div>

      <ReviewModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditing(null);
        }}
        onSubmit={handleSubmit}
        editing={editing}
        pass={pass}
        privacyPromise={secure}
        onDelete={editing ? () => handleDelete(editing) : undefined}
        targetLabel="What Others Say"
      />

      {toast && (
        <div className="cm-toasts" aria-live="polite">
          <div className="cm-toast" role="status">
            <span>{toast.text}</span>
            {toast.undo && (
              <button
                type="button"
                className="btn btn--secondary btn--md cm-toast__action"
                onClick={() => {
                  toast.undo?.();
                  setToast(null);
                }}
              >
                Undo
              </button>
            )}
          </div>
        </div>
      )}

      <ReviewReadMoreModal
        review={readMoreReview}
        onClose={() => setReadMoreReview(null)}
      />
    </section>
  );
}
