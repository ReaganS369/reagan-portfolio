/** @format */

'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, Lock, Shuffle, Star } from 'lucide-react';
import {
  AVATAR_HAIR_STYLES,
  AVATAR_MOODS,
  AVATAR_SKIN_TONES,
  DEFAULT_CUSTOM_AVATAR,
  parseCustomAvatar,
  randomCustomAvatar,
  serializeCustomAvatar,
  type AvatarHair,
  type AvatarMood,
  type AvatarSkin,
  type CustomAvatarConfig,
} from '../data/reviewAvatars';
import { setCharacterCue } from '@/src/features/paper-character/stage';
import { ReviewAvatar } from './ReviewAvatar';
import './review-modal.css';

const MAX_PUBLIC_REVIEW_LENGTH = 300;
const MIN_PUBLIC_REVIEW_LENGTH = 3;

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
}

interface ReviewModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (values: ReviewFormValues) => Promise<void> | void;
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
};

function ReviewModalContent({
  onClose,
  onSubmit,
}: Omit<ReviewModalProps, 'open'>) {
  // Everyone starts with a fresh random character; the builder is the picker.
  const [values, setValues] = useState<ReviewFormValues>(() => ({
    ...initialValues,
    avatar: serializeCustomAvatar(randomCustomAvatar()),
  }));
  const [builderOpen, setBuilderOpen] = useState(false);
  const [builderEdited, setBuilderEdited] = useState(false);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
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

  const errors = useMemo(() => {
    return {
      displayName: submitted && values.displayName.trim().length === 0,
      publicReview:
        submitted && values.publicReview.trim().length < MIN_PUBLIC_REVIEW_LENGTH,
      recommendReason:
        submitted &&
        values.recommend === 'no' &&
        values.recommendReason.trim().length === 0,
    };
  }, [submitted, values.displayName, values.publicReview, values.recommend, values.recommendReason]);

  const customCfg = useMemo<CustomAvatarConfig>(
    () => parseCustomAvatar(values.avatar) ?? DEFAULT_CUSTOM_AVATAR,
    [values.avatar],
  );

  const updateCustomAvatar = (patch: Partial<CustomAvatarConfig>) => {
    const next = { ...customCfg, ...patch };
    handleChange('avatar', serializeCustomAvatar(next));
    setBuilderEdited(true);
  };

  const shuffleAvatar = () => {
    handleChange('avatar', serializeCustomAvatar(randomCustomAvatar()));
    setBuilderEdited(true);
  };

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
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;
    setSubmitted(true);

    const reviewValid =
      values.publicReview.trim().length >= MIN_PUBLIC_REVIEW_LENGTH;
    const nameValid = values.displayName.trim().length > 0;
    const reasonValid =
      values.recommend !== 'no' || values.recommendReason.trim().length > 0;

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
    try {
      await onSubmit(values);
      onClose();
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

  return (
    <div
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
            <p className="review-modal__eyebrow">Leave a note</p>
            <h2 id="review-modal-title" className="review-modal__title">
              Share your thoughts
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

        <div className="review-modal__body" ref={modalBodyRef}>
          <form
            id="review-form"
            className="review-modal__form"
            onSubmit={handleSubmit}
          >
            {/* 1. Interactive Star Rating */}
            <div className="star-rating-bar">
              <div
                className="star-rating-bar__stars"
                role="radiogroup"
                aria-label="Rating"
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
                      onClick={() => handleChange('rating', value)}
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
                {RATING_LABELS[displayRating]}
              </span>
            </div>

            {/* 2. Main Review / Note Textarea */}
            <div className="review-modal__section">
              <label className="field-label" htmlFor="review-public-review">
                Your note <span className="field-label__hint">· shown on the site</span>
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
                  maxLength={MAX_PUBLIC_REVIEW_LENGTH}
                  placeholder="How was your experience here? Your impression of me, my work, or this site…"
                  rows={2}
                />
                <span className="review-count-badge">
                  {values.publicReview.length}/{MAX_PUBLIC_REVIEW_LENGTH}
                </span>
              </div>
              {errors.publicReview && (
                <p className="review-error">
                  {values.publicReview.trim().length === 0
                    ? 'Write a line or two first.'
                    : `A few more words, please (at least ${MIN_PUBLIC_REVIEW_LENGTH} characters).`}
                </p>
              )}
            </div>

            {/* 3. Compact Identity Row: Avatar + Name + Role */}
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
                  placeholder="Your name"
                  aria-label="Your name"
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

              {errors.displayName && (
                <p className="review-error">Add your name so people know who wrote this.</p>
              )}

              {/* Character panel: opens from the face button, hides itself
                  after 15s if untouched, stays put once edited until Save. */}
              {builderOpen && (
                <div
                  id="review-character-panel"
                  className="avatar-builder"
                  role="group"
                  aria-label="Your character"
                >
                  <div className="avatar-customizer">
                    <div className="avatar-customizer__row">
                      <span className="avatar-customizer__label">Hair</span>
                      <div className="avatar-customizer__chips">
                        {(Object.keys(AVATAR_HAIR_STYLES) as AvatarHair[]).map((h) => (
                          <button
                            key={h}
                            type="button"
                            className={`avatar-chip ${customCfg.hair === h ? 'avatar-chip--active' : ''}`}
                            onClick={() => updateCustomAvatar({ hair: h })}
                          >
                            {AVATAR_HAIR_STYLES[h]}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="avatar-customizer__row">
                      <span className="avatar-customizer__label">Skin</span>
                      <div className="avatar-customizer__swatches">
                        {(Object.keys(AVATAR_SKIN_TONES) as AvatarSkin[]).map((k) => (
                          <button
                            key={k}
                            type="button"
                            className={`avatar-swatch ${customCfg.skin === k ? 'avatar-swatch--active' : ''}`}
                            style={{ backgroundColor: AVATAR_SKIN_TONES[k].main }}
                            onClick={() => updateCustomAvatar({ skin: k })}
                            aria-label={AVATAR_SKIN_TONES[k].label}
                            title={AVATAR_SKIN_TONES[k].label}
                          />
                        ))}
                      </div>
                    </div>
                    <div className="avatar-customizer__row">
                      <span className="avatar-customizer__label">Mood</span>
                      <div className="avatar-customizer__chips">
                        {(Object.keys(AVATAR_MOODS) as AvatarMood[]).map((m) => (
                          <button
                            key={m}
                            type="button"
                            className={`avatar-chip ${customCfg.mood === m ? 'avatar-chip--active' : ''}`}
                            onClick={() => updateCustomAvatar({ mood: m })}
                          >
                            {AVATAR_MOODS[m]}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="avatar-customizer__row">
                      <span className="avatar-customizer__label">Extras</span>
                      <div className="avatar-customizer__chips">
                        <button
                          type="button"
                          className={`avatar-chip ${customCfg.glasses ? 'avatar-chip--active' : ''}`}
                          onClick={() => updateCustomAvatar({ glasses: !customCfg.glasses })}
                        >
                          Glasses
                        </button>
                        <button
                          type="button"
                          className={`avatar-chip ${customCfg.beard ? 'avatar-chip--active' : ''}`}
                          onClick={() => updateCustomAvatar({ beard: !customCfg.beard })}
                        >
                          Beard
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="avatar-builder__footer">
                    <button type="button" className="avatar-action-btn" onClick={shuffleAvatar}>
                      <Shuffle size={13} aria-hidden="true" />
                      <span>Shuffle</span>
                    </button>
                    <button type="button" className="avatar-done-btn" onClick={saveBuilder}>
                      Save
                    </button>
                  </div>
                </div>
              )}
            </div>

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
                      <span className="field-label__hint">· only Reagan sees this</span>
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
                      placeholder="Be honest, it helps me improve."
                    />
                    {errors.recommendReason && (
                      <p className="review-error">
                        A quick reason helps me get better.
                      </p>
                    )}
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
                      <span className="field-label__hint">· only Reagan sees this</span>
                    </label>
                    <textarea
                      id="review-private-suggestion"
                      className="review-textarea review-textarea--compact"
                      value={values.privateSuggestion}
                      onChange={(event) =>
                        handleChange('privateSuggestion', event.target.value)
                      }
                      rows={2}
                      placeholder="Bugs, ideas, or anything you would rather not post publicly…"
                    />
                  </div>
                </div>
              )}
            </div>
          </form>
        </div>

        <div className="review-modal__footer">
          <button
            type="button"
            className="review-secondary"
            onClick={onClose}
            disabled={submitting}
          >
            Not now
          </button>
          <button
            type="submit"
            form="review-form"
            className="review-primary"
            disabled={submitting}
          >
            {submitting ? 'Posting…' : 'Post note'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ReviewModal({
  open,
  onClose,
  onSubmit,
}: ReviewModalProps) {
  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <ReviewModalContent onClose={onClose} onSubmit={onSubmit} />,
    document.body,
  );
}
