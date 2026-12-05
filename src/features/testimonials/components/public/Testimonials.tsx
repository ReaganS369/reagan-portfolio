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
  getApprovedReviews,
  subscribeToReviews,
  type Review,
} from '../../api/reviews';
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
      ? 'Saved locally only — database sync failed'
      : synced === true
        ? 'Review published'
        : 'Submitting review…';

  const noteText =
    synced === false
      ? `Your review is visible on this device, but could not be saved to Supabase (${syncError || 'reviews table unavailable'}).`
      : synced === true
        ? 'Thanks for your feedback! Your review has been added.'
        : 'Saving your review…';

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

  const [modalOpen, setModalOpen] = useState(false);
  const [submittedReview, setSubmittedReview] =
    useState<SubmittedReviewState | null>(null);

  const [approvedReviews, setApprovedReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [readMoreReview, setReadMoreReview] = useState<Review | null>(null);

  const loadReviews = useCallback(async () => {
    try {
      const reviews = await getApprovedReviews();
      setApprovedReviews(reviews);
      setError(null);
    } catch {
      setError('Unable to load reviews right now.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    getApprovedReviews()
      .then((reviews) => {
        if (!active) return;
        setApprovedReviews(reviews);
        setError(null);
      })
      .catch(() => {
        if (active) setError('Unable to load reviews right now.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    // Live sync: admin approvals/edits/deletes appear here without a refresh.
    const unsubscribe = subscribeToReviews(() => void loadReviews());
    return () => {
      active = false;
      unsubscribe();
    };
  }, [loadReviews]);

  const averageRating = useMemo(() => {
    if (approvedReviews.length === 0) return 0;
    const sum = approvedReviews.reduce((acc, r) => acc + r.rating, 0);
    return sum / approvedReviews.length;
  }, [approvedReviews]);

  const handleSubmit = async (values: ReviewFormValues) => {
    setSubmittedReview({ values, synced: null });

    try {
      const reason =
        values.recommend === 'no' ? values.recommendReason.trim() : '';
      const suggestion = values.privateSuggestion.trim();
      const combinedPrivateNote = [
        reason ? `Why not recommend: ${reason}` : '',
        suggestion,
      ]
        .filter(Boolean)
        .join('\n\n');

      const result = await createReview({
        avatar: values.avatar || 'neutral-1',
        rating: values.rating,
        display_name: values.displayName,
        public_review: values.publicReview,
        private_suggestion: combinedPrivateNote || null,
        recommendation: values.recommend || 'maybe',
        relationship: values.relationship || null,
      });
      setSubmittedReview({
        values,
        synced: result.synced,
        syncError: result.syncError,
      });
      setApprovedReviews((prev) => [
        result.review,
        ...prev.filter((r) => r.id !== result.review.id),
      ]);
      await loadReviews();
    } catch (err) {
      console.warn('Review submission error:', err);
      setSubmittedReview({
        values,
        synced: false,
        syncError: err instanceof Error ? err.message : 'Submission failed',
      });
    }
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
            <Button variant="primary" onClick={() => setModalOpen(true)}>
              Leave a Note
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
        />
      </motion.div>

      <ReviewModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
      />

      <ReviewReadMoreModal
        review={readMoreReview}
        onClose={() => setReadMoreReview(null)}
      />
    </section>
  );
}
