/** @format */

'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, CircleAlert, Globe, Lock, Star } from 'lucide-react';
import { randomCustomAvatar, serializeCustomAvatar } from '../data/reviewAvatars';
import { setCharacterCue } from '@/src/features/paper-character/stage';
import { ReviewAvatar } from './ReviewAvatar';
import { AvatarBuilder } from './AvatarBuilder';
import { useFocusTrap } from '@/src/hooks/useFocusTrap';
import type { GuestPass } from '@/src/lib/guestPass';
import type { Review } from '../api/reviews';
import './review-modal.css';

const MAX_PUBLIC_REVIEW_LENGTH = 300;
const MIN_PUBLIC_REVIEW_LENGTH = 3;
/** Comments share this pop-up (variant "comment"); their own limits. */
const MAX_COMMENT_LENGTH = 2000;
const MIN_COMMENT_LENGTH = 1;

const RATING_LABELS: Record<number, string> = {
  1: 'Needs work',
  2: 'Fair',
  3: 'Good',
  4: 'Great',
  5: 'Loved it',
};

/** The character panel tucks itself away if it is opened and left untouched. */
const BUILDER_IDLE_HIDE_MS = 15000;

const RELATIONSHIP_OPTIONS = [
  { value: '', label: 'How you know me' },
  { value: 'client', label: 'Client' },
  { value: 'recruiter', label: 'Recruiter' },
  { value: 'employer', label: 'Employer' },
  { value: 'colleague', label: 'Colleague' },
  { value: 'friend', label: 'Friend' },
  { value: 'community-member', label: 'Community' },
  { value: 'visitor', label: 'Visitor' },
] as const;

interface ReviewFormValues {
  avatar: string;
  rating: number;
  displayName: string;
  publicReview: string;
  privateSuggestion: string;
  recommend: 'yes' | 'maybe' | 'no' | '';
  recommendReason: string;
  relationship: string;
  /** Comment variant only: who can see it. */
  visibility: 'public' | 'private';
}

export type { ReviewFormValues };

interface ReviewModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (values: ReviewFormValues) => Promise<void> | void;
  /** The visitor's own review being edited (opens prefilled). */
  editing?: Review | null;
  /** Returning visitor: the form is prefilled and shows an identity chip. */
  pass?: GuestPass | null;
  /** Only true once private notes are verifiably private (secure view live). */
  privacyPromise?: boolean;
  /**
   * "comment": the same pop-up for page comments: an optional per-page rating
   * (nothing chosen at first), no recommend question, and one Public / Private
   * toggle instead of the private note.
   */
  variant?: 'review' | 'comment';
  /** Comment variant: the visitor's own comment on this page, opened to edit. */
  editComment?: { id: string; text: string; rating: number; visibility: 'public' | 'private' } | null;
  /** Editing: shows Delete (with a confirm step); called once confirmed. */
  onDelete?: () => Promise<void> | void;
  /** Where the post lives, named in the delete confirmation ("Human Heart"). */
  targetLabel?: string;
}

const initialValues: ReviewFormValues = {
  avatar: 'neutral-1',
  rating: 5,
  displayName: '',
  publicReview: '',
  privateSuggestion: '',
  recommend: '',
  recommendReason: '',
  relationship: '',
  visibility: 'public',
};

function ReviewModalContent({
  onClose,
  onSubmit,
  editing = null,
  pass = null,
  privacyPromise = false,
  variant = 'review',
  editComment = null,
  onDelete,
  targetLabel,
}: Omit<ReviewModalProps, 'open'>) {
  const isComment = variant === 'comment';
  const noun = isComment ? 'comment' : 'review';
  // editing your own post (one per person): the review, or this page's comment
  const isEdit = isComment ? Boolean(editComment) : Boolean(editing);
  const maxLength = isComment ? MAX_COMMENT_LENGTH : MAX_PUBLIC_REVIEW_LENGTH;
  const minLength = isComment ? MIN_COMMENT_LENGTH : MIN_PUBLIC_REVIEW_LENGTH;
  // One profile per guest: name, character and "how you know me" come
  // prefilled from the pass (first-timers get a fresh random character); the
  // stars, the text and Public / Private start fresh for a new post and are
  // loaded when editing.
  const [values, setValues] = useState<ReviewFormValues>(() => ({
    ...initialValues,
    // A comment's rating is optional: nothing chosen until they tap a star.
    ...(isComment ? { rating: 0 } : null),
    avatar: pass?.avatar || editing?.avatar || serializeCustomAvatar(randomCustomAvatar()),
    displayName: pass?.displayName ?? editing?.display_name ?? '',
    relationship: pass?.relationship ?? editing?.relationship ?? '',
    ...(editing
      ? {
          rating: editing.rating,
          publicReview: editing.public_review,
          recommend: editing.recommendation,
        }
      : null),
    ...(isComment && editComment
      ? { rating: editComment.rating, publicReview: editComment.text, visibility: editComment.visibility }
      : null),
  }));
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const privateHint = privacyPromise ? '· only Reagan sees this' : '· sent to Reagan, not shown in the carousel';
  const [builderOpen, setBuilderOpen] = useState(false);
  const [builderEdited, setBuilderEdited] = useState(false);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [privateOpen, setPrivateOpen] = useState(false);
  const [relationshipOpen, setRelationshipOpen] = useState(false);
  /** The text field being typed in: the character beside the popup looks at it. */
  const [typingIn, setTypingIn] = useState<HTMLElement | null>(null);
  const [menuPos, setMenuPos] = useState<{
    top?: number;
    bottom?: number;
    right: number;
    minWidth: number;
  } | null>(null);

  const nameInputRef = useRef<HTMLInputElement>(null);
  const reviewInputRef = useRef<HTMLTextAreaElement>(null);
  const recommendReasonRef = useRef<HTMLInputElement>(null);
  const modalBodyRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  // Tab stays inside; focus returns to the opener on close (Esc is handled below).
  useFocusTrap(dialogRef, true);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);

  const scrollModalToBottom = () => {
    requestAnimationFrame(() => {
      const body = modalBodyRef.current;
      if (!body) return;
      body.scrollTo({ top: body.scrollHeight, behavior: 'smooth' });
    });
  };

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (relationshipOpen) {
          setRelationshipOpen(false);
        } else if (builderOpen) {
          setBuilderOpen(false);
        } else {
          onClose();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose, relationshipOpen, builderOpen]);

  useEffect(() => {
    if (!relationshipOpen) return;
    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(target) &&
        (!menuRef.current || !menuRef.current.contains(target))
      ) {
        setRelationshipOpen(false);
      }
    };
    const handleScroll = () => setRelationshipOpen(false);
    const body = modalBodyRef.current;
    document.addEventListener('mousedown', handlePointerDown);
    body?.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      body?.removeEventListener('scroll', handleScroll);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [relationshipOpen]);

  const toggleRelationship = () => {
    setRelationshipOpen((prev) => {
      if (!prev && dropdownRef.current) {
        const rect = dropdownRef.current.getBoundingClientRect();
        const spaceAbove = rect.top;
        const spaceBelow = window.innerHeight - rect.bottom;
        const openDown = spaceAbove < 240 && spaceBelow > spaceAbove;
        setMenuPos({
          top: openDown ? rect.bottom + 6 : undefined,
          bottom: openDown ? undefined : window.innerHeight - rect.top + 6,
          right: window.innerWidth - rect.right,
          minWidth: Math.max(rect.width, 175),
        });
      }
      return !prev;
    });
  };

  // Validation timing (Reagan's form rules): a field is first checked when
  // the visitor leaves it after typing in it (never while typing), or on
  // submit. Once its error shows, it clears live as soon as it is fixed.
  const [dirty, setDirty] = useState<Partial<Record<'displayName' | 'publicReview' | 'recommendReason', boolean>>>({});
  const [touched, setTouched] = useState<Partial<Record<'displayName' | 'publicReview' | 'recommendReason', boolean>>>({});
  const leaveField = (field: 'displayName' | 'publicReview' | 'recommendReason') => {
    if (dirty[field]) setTouched((t) => (t[field] ? t : { ...t, [field]: true }));
  };
  const errors = useMemo(() => {
    const checked = (field: 'displayName' | 'publicReview' | 'recommendReason') => submitted || Boolean(touched[field]);
    return {
      displayName: checked('displayName') && values.displayName.trim().length === 0,
      publicReview:
        checked('publicReview') && values.publicReview.trim().length < minLength,
      recommendReason:
        checked('recommendReason') &&
        values.recommend === 'no' &&
        values.recommendReason.trim().length === 0,
    };
  }, [submitted, touched, values.displayName, values.publicReview, values.recommend, values.recommendReason, minLength]);
  const errorCount = Number(errors.displayName) + Number(errors.publicReview) + Number(errors.recommendReason);

  const openBuilder = () => {
    setBuilderEdited(false);
    setBuilderOpen((prev) => !prev);
  };

  const saveBuilder = () => {
    setBuilderOpen(false);
    setBuilderEdited(false);
  };

  // Opened but never touched: hide it again so it does not crowd the form.
  // Once they start editing it stays until they press Save.
  useEffect(() => {
    if (!builderOpen || builderEdited) return;
    const t = window.setTimeout(() => setBuilderOpen(false), BUILDER_IDLE_HIDE_MS);
    return () => window.clearTimeout(t);
  }, [builderOpen, builderEdited]);

  const selectedRelationshipLabel =
    RELATIONSHIP_OPTIONS.find((opt) => opt.value === values.relationship)
      ?.label ?? 'How you know me';

  const handleChange = (
    field: keyof ReviewFormValues,
    value: string | number,
  ) => {
    setValues((prev) => ({
      ...prev,
      [field]: value,
    }));
    if (field === 'displayName' || field === 'publicReview' || field === 'recommendReason') {
      setDirty((d) => (d[field] ? d : { ...d, [field]: true }));
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;
    setSubmitted(true);

    const reviewValid =
      values.publicReview.trim().length >= minLength;
    const nameValid = values.displayName.trim().length > 0;
    const reasonValid =
      isComment || values.recommend !== 'no' || values.recommendReason.trim().length > 0;

    if (!reviewValid) {
      reviewInputRef.current?.focus();
      return;
    }

    if (!nameValid) {
      nameInputRef.current?.focus();
      return;
    }

    if (!reasonValid) {
      recommendReasonRef.current?.focus();
      scrollModalToBottom();
      return;
    }

    setSubmitting(true);
    if (isComment) {
      setSubmitError('');
      try {
        await onSubmit(values);
        onClose();
      } catch (err) {
        // Keeps the text so nothing is lost.
        setSubmitError((err as Error)?.message || "Couldn't post that right now.");
      } finally {
        setSubmitting(false);
      }
      return;
    }
    setSubmitError('');
    try {
      await onSubmit(values);
      onClose();
    } catch (err) {
      setSubmitError((err as Error)?.message || "Couldn't save that right now.");
    } finally {
      setSubmitting(false);
    }
  };

  const displayRating = hoverRating ?? values.rating;

  // The character standing beside the popup reacts to the rating on show (the
  // star under the cursor, else the chosen one), to the recommend answer, and
  // looks at whichever text field is in use.
  useEffect(() => {
    setCharacterCue('review', {
      rating: displayRating,
      recommend: values.recommend,
      field: typingIn
        ? () => {
            const rect = typingIn.getBoundingClientRect();
            return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
          }
        : null,
    });
  }, [displayRating, values.recommend, typingIn]);
  useEffect(() => () => setCharacterCue('review', null), []);

  // 1. Interactive Star Rating
  const ratingBlock = (
            <div className="star-rating-bar">
              <div
                className="star-rating-bar__stars"
                role="radiogroup"
                aria-label={isComment ? 'Rate this page' : 'Rating'}
                onMouseLeave={() => setHoverRating(null)}
              >
                {Array.from({ length: 5 }).map((_, index) => {
                  const value = index + 1;
                  const active = value <= displayRating;
                  return (
                    <button
                      key={value}
                      type="button"
                      role="radio"
                      aria-checked={values.rating === value}
                      aria-label={`${value} star${value > 1 ? 's' : ''}`}
                      className={`star-btn ${active ? 'star-btn--active' : ''}`}
                      onMouseEnter={() => setHoverRating(value)}
                      onClick={() =>
                        // a comment's rating is optional: tap the chosen star again to clear it
                        handleChange('rating', isComment && values.rating === value ? 0 : value)
                      }
                    >
                      <Star
                        size={20}
                        fill={active ? 'currentColor' : 'none'}
                        strokeWidth={1.75}
                      />
                    </button>
                  );
                })}
              </div>
              <span className="star-rating-bar__label">
                {RATING_LABELS[displayRating] ?? 'Rate this (optional)'}
              </span>
            </div>
  );

  // 2. Main Review / Note Textarea
  const noteBlock = (
            <div className="review-modal__section">
              <label className="field-label" htmlFor="review-public-review">
                {isComment ? 'Your comment' : 'Your note'}{' '}
                <span className="field-label__hint">
                  {isComment && values.visibility === 'private'
                    ? '· only you and Reagan see it'
                    : '· shown on the site'}
                </span>
              </label>
              <div className="review-textarea-wrap">
                <textarea
                  ref={reviewInputRef}
                  id="review-public-review"
                  className={`review-textarea ${errors.publicReview ? 'review-textarea--error' : ''}`}
                  value={values.publicReview}
                  onChange={(event) =>
                    handleChange('publicReview', event.target.value)
                  }
                  onBlur={() => leaveField('publicReview')}
                  aria-invalid={errors.publicReview || undefined}
                  aria-describedby={errors.publicReview ? 'review-public-review-err' : undefined}
                  maxLength={maxLength}
                  placeholder={
                    isComment
                      ? 'Say what you think…'
                      : 'How was your experience here? Your impression of me, my work, or this site…'
                  }
                  rows={isComment ? 3 : 2}
                />
                <span className="review-count-badge">
                  {values.publicReview.length}/{maxLength}
                </span>
              </div>
              {/* the slot is always there, so an error never moves the buttons */}
              <p className="review-error review-error--slot" id="review-public-review-err">
                {errors.publicReview && (
                  <>
                    <CircleAlert aria-hidden="true" />
                    {values.publicReview.trim().length === 0
                      ? isComment
                        ? 'Write your comment first.'
                        : 'Write a line or two first.'
                      : `A few more words, please (at least ${minLength} characters).`}
                  </>
                )}
              </p>
            </div>
  );

  return (
    <div
      ref={dialogRef}
      className="review-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="review-modal-title"
      onClick={onClose}
    >
      <div
        className="review-modal"
        onClick={(e) => e.stopPropagation()}
        onFocusCapture={(e) => {
          const el = e.target;
          const text =
            el instanceof HTMLTextAreaElement || (el instanceof HTMLInputElement && el.type === 'text');
          setTypingIn(text ? el : null);
        }}
        onBlurCapture={() => setTypingIn(null)}
      >
        <div className="review-modal__header">
          <div>
            <p className="review-modal__eyebrow">
              {isComment ? (isEdit ? 'Your comment' : 'Leave a comment') : isEdit ? 'Your note' : 'Leave a note'}
            </p>
            <h2 id="review-modal-title" className="review-modal__title">
              {confirmDelete
                ? `Delete ${noun}?`
                : isEdit
                  ? isComment
                    ? 'Edit your comment'
                    : 'Edit your review'
                  : 'Share your thoughts'}
            </h2>
          </div>
          <button
            type="button"
            className="review-modal__close"
            onClick={onClose}
            aria-label="Close modal"
          >
            ×
          </button>
        </div>

        {/* Delete, step 2 (Reagan's confirmation rules): a Verb + Noun title,
            the exact post named, then Cancel and "Delete comment". The form
            stays mounted (hidden), so Cancel returns to it as it was. */}
        {confirmDelete && (
          <div className="review-modal__body review-modal__body--confirm">
            <p className="review-confirm-caption" id="review-confirm-caption">
              This deletes your {noun}
              {targetLabel ? (
                <>
                  {' '}on <strong>&ldquo;{targetLabel}&rdquo;</strong>
                </>
              ) : null}
              {isComment ? (values.rating >= 1 ? ', with its rating' : '') : ', with its stars and private note'}. You can undo it for a few seconds afterwards.
            </p>
            {submitError && (
              <p className="review-error" role="alert">
                <CircleAlert aria-hidden="true" />
                {submitError}
              </p>
            )}
          </div>
        )}
        <div className="review-modal__body" ref={modalBodyRef} hidden={confirmDelete}>
          <form
            id="review-form"
            className="review-modal__form"
            onSubmit={handleSubmit}
            noValidate
          >
            {/* After a submit with problems: one line naming them (the first
                field with a problem also takes focus). */}
            {submitted && errorCount > 0 && (
              <p className="review-error-summary" role="alert">
                <CircleAlert aria-hidden="true" />
                {errorCount === 1 ? 'One thing to fix before ' : `${errorCount} things to fix before `}
                {isEdit ? 'saving' : 'posting'}:{' '}
                {[
                  errors.publicReview && (isComment ? 'your comment' : 'your note'),
                  errors.displayName && 'your name',
                  errors.recommendReason && 'what would change your mind',
                ]
                  .filter(Boolean)
                  .join(', ')}
                .
              </p>
            )}
            {ratingBlock}
            {noteBlock}

            {/* 3. Compact Identity Row: Avatar + Name + Role (prefilled for returning guests) */}
            <div className="review-modal__section">
              <label className="field-label" htmlFor="review-display-name">
                Your name <span className="field-label__hint">· tap the face to edit your character</span>
              </label>
              <div className="identity-row">
                <button
                  type="button"
                  className={`avatar-trigger ${builderOpen ? 'avatar-trigger--open' : ''}`}
                  onClick={openBuilder}
                  title="Edit your character"
                  aria-expanded={builderOpen}
                  aria-controls="review-character-panel"
                  aria-label="Edit your character"
                >
                  <ReviewAvatar avatarId={values.avatar} size={40} />
                  <span className="avatar-trigger__badge" aria-hidden="true">✎</span>
                </button>

                <input
                  ref={nameInputRef}
                  id="review-display-name"
                  className={`review-input identity-row__name ${errors.displayName ? 'review-input--error' : ''}`}
                  type="text"
                  value={values.displayName}
                  onChange={(event) =>
                    handleChange('displayName', event.target.value)
                  }
                  onBlur={() => leaveField('displayName')}
                  placeholder="Your name"
                  autoComplete="nickname"
                  maxLength={60}
                  aria-invalid={errors.displayName || undefined}
                  aria-describedby={errors.displayName ? 'review-display-name-err' : undefined}
                />

                <div
                  className="relationship-dropdown identity-row__role"
                  ref={dropdownRef}
                >
                  <button
                    type="button"
                    id="review-relationship"
                    className={`review-select relationship-trigger ${relationshipOpen ? 'relationship-trigger--open' : ''}`}
                    aria-haspopup="listbox"
                    aria-expanded={relationshipOpen}
                    onClick={toggleRelationship}
                  >
                    <span
                      className={
                        values.relationship
                          ? 'relationship-trigger__value'
                          : 'relationship-trigger__placeholder'
                      }
                    >
                      {selectedRelationshipLabel}
                    </span>
                    <ChevronDown
                      size={15}
                      className={`relationship-trigger__chevron ${relationshipOpen ? 'relationship-trigger__chevron--open' : ''}`}
                      aria-hidden="true"
                    />
                  </button>

                  {relationshipOpen &&
                    menuPos &&
                    createPortal(
                      <ul
                        ref={menuRef}
                        className="relationship-menu relationship-menu--portal"
                        style={{
                          top: menuPos.top,
                          bottom: menuPos.bottom,
                          right: menuPos.right,
                          minWidth: menuPos.minWidth,
                        }}
                        role="listbox"
                        aria-label="Relationship"
                      >
                        {RELATIONSHIP_OPTIONS.map((option) => {
                          const active = values.relationship === option.value;
                          return (
                            <li key={option.value || 'empty'} role="none">
                              <button
                                type="button"
                                role="option"
                                aria-selected={active}
                                className={`relationship-option ${active ? 'relationship-option--active' : ''}`}
                                onClick={() => {
                                  handleChange('relationship', option.value);
                                  setRelationshipOpen(false);
                                }}
                              >
                                <span>{option.label}</span>
                                <span
                                  className={`relationship-radio ${active ? 'relationship-radio--active' : ''}`}
                                  aria-hidden="true"
                                />
                              </button>
                            </li>
                          );
                        })}
                      </ul>,
                      document.body,
                    )}
                </div>
              </div>

              <p className="review-error review-error--slot" id="review-display-name-err">
                {errors.displayName && (
                  <>
                    <CircleAlert aria-hidden="true" />
                    Add your name so people know who wrote this.
                  </>
                )}
              </p>

              {/* Character panel: opens from the face button, hides itself
                  after 15s if untouched, stays put once edited until Save. */}
              {builderOpen && (
                <AvatarBuilder
                  id="review-character-panel"
                  value={values.avatar}
                  onChange={(avatar) => {
                    handleChange('avatar', avatar);
                    setBuilderEdited(true);
                  }}
                  onDone={saveBuilder}
                  // Comments: a big live preview tile inside the panel, so the
                  // changes are easy to see (the 40px face alone is too small).
                  preview={isComment ? <ReviewAvatar avatarId={values.avatar} size={96} /> : undefined}
                />
              )}
            </div>

            {isComment ? (
              /* Comments: one Public / Private toggle, Public by default. */
              <div className="review-modal__section">
                <div className="extras-row__recommend">
                  <span className="extras-label" id="comment-visibility-label">Who can see it</span>
                  <div
                    className="toggle-group toggle-group--neutral"
                    role="radiogroup"
                    aria-labelledby="comment-visibility-label"
                  >
                    {(['public', 'private'] as const).map((option) => (
                      <button
                        key={option}
                        type="button"
                        role="radio"
                        aria-checked={values.visibility === option}
                        className={`toggle-chip ${values.visibility === option ? 'toggle-chip--active' : ''}`}
                        onClick={() => handleChange('visibility', option)}
                      >
                        {option === 'public' ? (
                          <Globe size={13} aria-hidden="true" />
                        ) : (
                          <Lock size={13} aria-hidden="true" />
                        )}
                        {option === 'public' ? 'Public' : 'Private'}
                      </button>
                    ))}
                  </div>
                </div>
                {submitError && (
                  <p className="review-error" role="alert">
                    {submitError}
                  </p>
                )}
              </div>
            ) : (
              <>
            {/* 4. Recommend. "Not yet" opens its own question right underneath. */}
            <div className="review-modal__section">
              <div className="extras-row__recommend">
                <span className="extras-label">Would you recommend me?</span>
                <div className="toggle-group" id="review-recommend">
                  {(['yes', 'maybe', 'no'] as const).map((option) => (
                    <button
                      key={option}
                      type="button"
                      className={`toggle-chip ${values.recommend === option ? 'toggle-chip--active' : ''}`}
                      onClick={() => {
                        const next = values.recommend === option ? '' : option;
                        handleChange('recommend', next);
                        if (next === 'no') scrollModalToBottom();
                      }}
                    >
                      {option === 'yes'
                        ? 'Yes'
                        : option === 'maybe'
                          ? 'Maybe'
                          : 'Not yet'}
                    </button>
                  ))}
                </div>
              </div>

              {values.recommend === 'no' && (
                <div className="private-panel">
                  <div className="private-panel__field">
                    <label
                      className="field-label"
                      htmlFor="review-recommend-reason"
                    >
                      What would change your mind?{' '}
                      <span className="field-label__hint">{privateHint}</span>
                    </label>
                    <input
                      ref={recommendReasonRef}
                      id="review-recommend-reason"
                      className={`review-input review-input--compact ${errors.recommendReason ? 'review-input--error' : ''}`}
                      type="text"
                      maxLength={200}
                      value={values.recommendReason}
                      onChange={(event) =>
                        handleChange('recommendReason', event.target.value)
                      }
                      onBlur={() => leaveField('recommendReason')}
                      aria-invalid={errors.recommendReason || undefined}
                      aria-describedby={errors.recommendReason ? 'review-recommend-reason-err' : undefined}
                      placeholder="Be honest, it helps me improve."
                    />
                    <p className="review-error review-error--slot" id="review-recommend-reason-err">
                      {errors.recommendReason && (
                        <>
                          <CircleAlert aria-hidden="true" />
                          A quick reason helps me get better.
                        </>
                      )}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* 5. Private note. Its field opens right under its own button. */}
            <div className="review-modal__section">
              <button
                type="button"
                className={`private-toggle ${privateOpen || values.privateSuggestion ? 'private-toggle--active' : ''}`}
                aria-expanded={privateOpen}
                onClick={() => {
                  setPrivateOpen((prev) => {
                    const next = !prev;
                    if (next) scrollModalToBottom();
                    return next;
                  });
                }}
              >
                <Lock size={13} aria-hidden="true" />
                <span>Private note</span>
              </button>

              {privateOpen && (
                <div className="private-panel">
                  <div className="private-panel__field">
                    <label
                      className="field-label"
                      htmlFor="review-private-suggestion"
                    >
                      Private note{' '}
                      <span className="field-label__hint">{privateHint}</span>
                    </label>
                    <textarea
                      id="review-private-suggestion"
                      className="review-textarea review-textarea--compact"
                      value={values.privateSuggestion}
                      onChange={(event) =>
                        handleChange('privateSuggestion', event.target.value)
                      }
                      rows={2}
                      placeholder={
                        editing
                          ? 'Leave empty to keep your earlier note'
                          : 'Bugs, ideas, or anything you would rather not post publicly…'
                      }
                    />
                  </div>
                </div>
              )}
            </div>
              </>
            )}
            {!isComment && submitError && (
              <p className="review-error" role="alert">
                {submitError}
              </p>
            )}
          </form>
        </div>

        <div className={`review-modal__footer${confirmDelete ? ' review-modal__footer--confirm' : ''}`}>
          {confirmDelete ? (
            <>
              <button
                type="button"
                className="btn btn--secondary btn--md review-secondary"
                onClick={() => setConfirmDelete(false)}
                disabled={deleting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn--primary btn--md review-primary"
                disabled={deleting}
                onClick={async () => {
                  setDeleting(true);
                  try {
                    await onDelete?.();
                    onClose();
                  } catch (err) {
                    // stays on this step, the reason shown above the buttons
                    setSubmitError((err as Error)?.message || "Couldn't delete that right now. Try again.");
                  } finally {
                    setDeleting(false);
                  }
                }}
              >
                {deleting ? 'Deleting…' : `Delete ${noun}`}
              </button>
            </>
          ) : (
            <>
              {isEdit && onDelete && (
                <button
                  type="button"
                  className="btn btn--link btn--md review-delete"
                  onClick={() => {
                    setSubmitError('');
                    setConfirmDelete(true);
                  }}
                  disabled={submitting}
                >
                  <span className="btn__label">Delete</span>
                </button>
              )}
              <button
                type="button"
                className="btn btn--secondary btn--md review-secondary"
                onClick={onClose}
                disabled={submitting}
              >
                Not now
              </button>
              <button
                type="submit"
                form="review-form"
                className="btn btn--primary btn--md review-primary"
                disabled={submitting}
              >
                {submitting
                  ? isEdit
                    ? 'Saving…'
                    : 'Posting…'
                  : isEdit
                    ? 'Save changes'
                    : isComment
                      ? 'Post comment'
                      : 'Post note'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ReviewModal({
  open,
  onClose,
  onSubmit,
  editing,
  pass,
  privacyPromise,
  variant,
  editComment,
  onDelete,
  targetLabel,
}: ReviewModalProps) {
  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <ReviewModalContent
      key={editing?.id ?? editComment?.id ?? 'new'}
      onClose={onClose}
      onSubmit={onSubmit}
      editing={editing}
      pass={pass}
      privacyPromise={privacyPromise}
      variant={variant}
      editComment={editComment}
      onDelete={onDelete}
      targetLabel={targetLabel}
    />,
    document.body,
  );
}
