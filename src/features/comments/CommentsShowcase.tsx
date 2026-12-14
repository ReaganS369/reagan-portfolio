/** @format */

'use client';

/**
 * The "Comments" section on project pages (Dec 2026, first on the heart
 * page): a full-width band in a slightly lighter warm dark, its content on
 * the page grid, holding the page's top-level comments as the homepage's
 * "What Others Say" cards (same markup and styles, testimonials.css: square
 * avatar, name, how they know Reagan, stars, the text with "Read more", the
 * date) with the homepage section's spacing.
 *
 * - Public comments for everyone; a private one only for its author (the
 *   comments context already loads them that way), marked "Private".
 * - Replies and reactions stay out of the cards (they don't fit a short card).
 * - How the row moves depends on how many there are:
 *     1–2   static
 *     3–4   a seamless marquee loop, like the nav ribbon (pauses on hover)
 *     5+    at most 5 in view (comments-showcase.css) (fewer on tablets and phones), stepping one card
 *           at a time and looping (pauses on hover, focus and touch; swipe)
 *   With reduced motion nothing moves on its own; the row just scrolls.
 * - Each card hangs like paper: a slight sway (about 1°, a couple of px) at
 *   its own rhythm, and a small swing when the row steps, then it settles.
 *   Off with reduced motion.
 * - The header button is "Edit your comment" once this guest has one (one
 *   comment per person per page).
 * - With no comments it renders nothing (the page's own entry stays).
 *
 * Render inside a CommentsProvider. `onLeave` opens the page's comment pop-up;
 * without it the section opens its own (CommentModal).
 */

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { Lock, MessageCirclePlus } from 'lucide-react';
import { Button } from '@/src/components/ui/Button';
import { BlockHead } from '@/src/features/featured-work/components/project/BlockHead';
import { ReviewAvatar } from '@/src/features/testimonials/components/ReviewAvatar';
import { formatReviewDate, relationshipLabel } from '@/src/features/testimonials/lib/reviewMeta';
import { useFocusTrap } from '@/src/hooks/useFocusTrap';
import { usePrefersReducedMotion } from '@/src/hooks/usePrefersReducedMotion';
import type { CommentRow } from './api';
import { CommentModal, relativeTime, useComments } from './index';
import '@/src/features/testimonials/styles/testimonials.css';
import './comments-showcase.css';

/** 5+ comments: one step every this long. */
const STEP_MS = 4500;
/** After the user scrolls, swipes or uses the keys: wait this long. */
const RESUME_MS = 8000;
/** 3–4 comments: the marquee's speed, px per second (the homepage carousel's pace). */
const MARQUEE_PX_S = 28;

type Mode = 'static' | 'marquee' | 'step';
const modeFor = (n: number): Mode => (n <= 2 ? 'static' : n <= 4 ? 'marquee' : 'step');

/** The cards shown: top-level comments, newest first. */
export function useShowcaseRows(): CommentRow[] {
  const ctx = useComments();
  if (!ctx || ctx.status !== 'ready') return [];
  return ctx.rows.filter((r) => !r.parent_id).sort((a, b) => b.created_at.localeCompare(a.created_at));
}

/** Each card's own sway: a rhythm and start from its id, so it never changes between renders. */
function swayOf(id: string): CSSProperties {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  const dur = 5.5 + (h % 30) / 10; // 5.5–8.4s
  const delay = -((h >> 5) % 80) / 10; // already mid-sway on load
  const dir = h & 1 ? 1 : -1;
  return { '--cmx-sway-dur': `${dur}s`, '--cmx-sway-delay': `${delay}s`, '--cmx-sway-dir': dir } as CSSProperties;
}

function StarRow({ rating }: { rating: number }) {
  return (
    <div className="rvw-card-stars" role="img" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <span key={i} className={i < rating ? 'star star--filled' : 'star'} aria-hidden="true">
          ★
        </span>
      ))}
    </div>
  );
}

const roleOf = (row: CommentRow) => (row.is_owner ? 'Author' : (relationshipLabel(row.relationship) ?? 'Guest'));
const rated = (row: CommentRow) => typeof row.rating === 'number' && row.rating >= 1;

/** The homepage review card (ReviewsCarousel.tsx), for a comment. */
function CommentCard({
  row,
  onReadMore,
  duplicate,
  highlight,
}: {
  row: CommentRow;
  /** Deep-linked (?comment=<id>): ringed for a moment. */
  highlight?: boolean;
  onReadMore: (row: CommentRow) => void;
  /** The marquee's looping copy: hidden from assistive tech and the tab order. */
  duplicate?: boolean;
}) {
  const quoteRef = useRef<HTMLParagraphElement>(null);
  const [clamped, setClamped] = useState(false);
  useLayoutEffect(() => {
    const el = quoteRef.current;
    if (!el) return;
    const check = () => setClamped(el.scrollHeight - el.clientHeight > 2);
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => ro.disconnect();
  }, [row.body]);
  return (
    <li
      id={duplicate ? undefined : `comment-${row.id}`}
      className={`cmx-item${row.id.startsWith('pending-') ? ' is-pending' : ''}${highlight ? ' is-highlight' : ''}`}
      style={swayOf(row.id)}
      aria-hidden={duplicate || undefined}
      inert={duplicate || undefined}
    >
      <div className="rvw-carousel-card cmx-card">
        <div className="rvw-carousel-card__header">
          <ReviewAvatar avatarId={row.avatar ?? ''} size={48} className="review-avatar" />
          <div className="rvw-carousel-card__identity">
            <span className="testimonial-name cmx-card__name">{row.display_name}</span>
            <span className="testimonial-role">{roleOf(row)}</span>
          </div>
        </div>
        {rated(row) && <StarRow rating={row.rating!} />}
        <p ref={quoteRef} className="rvw-carousel-card__quote">
          &ldquo;{row.body}&rdquo;
        </p>
        <div className="rvw-carousel-card__footer">
          <span className="rvw-carousel-card__date">
            {formatReviewDate(row.created_at)}
            {row.edited_at ? ` · edited ${relativeTime(row.edited_at)}` : ''}
            {row.visibility === 'private' && (
              <span className="cmx-card__private">
                {' · '}
                <Lock size={11} aria-hidden="true" /> Private
              </span>
            )}
          </span>
          {clamped && (
            <button
              type="button"
              className="btn btn--link btn--md rvw-carousel-card__more"
              onClick={() => onReadMore(row)}
              aria-label={`Read all of ${row.display_name}'s comment`}
            >
              <span className="btn__label">Read more</span>
            </button>
          )}
        </div>
      </div>
    </li>
  );
}

/** The full comment: the homepage's read-more pop-up (ReviewReadMoreModal's look). */
function ReadMore({ row, onClose }: { row: CommentRow | null; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useFocusTrap(ref, Boolean(row), onClose);
  useEffect(() => {
    if (!row) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [row]);
  if (!row) return null;
  return createPortal(
    <div className="rm-backdrop" role="presentation" onClick={onClose}>
      <div
        ref={ref}
        className="rm-modal"
        role="dialog"
        aria-modal="true"
        aria-label={`Comment from ${row.display_name}`}
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" className="rm-close" aria-label="Close" onClick={onClose}>
          ×
        </button>
        <div className="rm-header">
          <ReviewAvatar avatarId={row.avatar ?? ''} size={52} className="review-avatar" />
          <div>
            <p className="rm-name">{row.display_name}</p>
            <p className="rm-meta">{roleOf(row)}</p>
          </div>
        </div>
        {rated(row) && (
          <div className="rm-stars" role="img" aria-label={`${row.rating} out of 5 stars`}>
            {Array.from({ length: 5 }).map((_, i) => (
              <span key={i} className={i < row.rating! ? 'rm-star rm-star--on' : 'rm-star'} aria-hidden="true">
                ★
              </span>
            ))}
          </div>
        )}
        <blockquote className="rm-quote">&ldquo;{row.body}&rdquo;</blockquote>
        <p className="rm-date">{formatReviewDate(row.created_at)}</p>
      </div>
    </div>,
    document.body,
  );
}

export function CommentsShowcase({ onLeave, id }: { onLeave?: () => void; id?: string }) {
  const ctx = useComments();
  const rows = useShowcaseRows();
  const reduced = usePrefersReducedMotion();
  const titleId = useId();
  const trackRef = useRef<HTMLUListElement>(null);
  const [readMore, setReadMore] = useState<CommentRow | null>(null);
  const [ownOpen, setOwnOpen] = useState(false);
  const [swing, setSwing] = useState(0);
  // pause reasons: hover / focus / touch, off screen, a recent manual move
  const hover = useRef(false);
  const focus = useRef(false);
  const visible = useRef(false);
  const until = useRef(0);

  const mode = modeFor(rows.length);
  const moving = !reduced;
  const leave = onLeave ?? (() => setOwnOpen(true));
  const mine = Boolean(ctx?.myComment);

  /** Step mode: move by one card (dir ±1), looping back at either end. */
  const step = useCallback(
    (dir: 1 | -1) => {
      const el = trackRef.current;
      const card = el?.querySelector<HTMLElement>('.cmx-item');
      if (!el || !card) return;
      const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
      const w = card.offsetWidth + gap;
      const max = el.scrollWidth - el.clientWidth;
      if (max <= 2) return;
      let x = Math.round(el.scrollLeft / w + dir) * w;
      if (dir > 0 && el.scrollLeft >= max - 2) x = 0;
      else if (dir < 0 && el.scrollLeft <= 2) x = max;
      el.scrollTo({ left: Math.max(0, Math.min(max, x)), behavior: reduced ? 'auto' : 'smooth' });
      if (!reduced) setSwing((n) => n + 1);
    },
    [reduced],
  );

  const manual = (dir: 1 | -1) => {
    until.current = Date.now() + RESUME_MS;
    step(dir);
  };

  // off screen: nothing steps
  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      visible.current = e.isIntersecting;
    });
    io.observe(el);
    return () => io.disconnect();
  }, [rows.length]);

  // 5+: one card at a time
  useEffect(() => {
    if (mode !== 'step' || !moving) return;
    const t = window.setInterval(() => {
      const el = trackRef.current;
      const held = hover.current || focus.current || !!el?.matches(':hover, :focus-within');
      if (held || !visible.current || document.hidden || Date.now() < until.current) return;
      step(1);
    }, STEP_MS);
    return () => window.clearInterval(t);
  }, [mode, moving, step]);

  // the swing after a step settles on its own (the class comes off again)
  useEffect(() => {
    if (!swing) return;
    const t = window.setTimeout(() => setSwing(0), 1400);
    return () => window.clearTimeout(t);
  }, [swing]);

  // 3–4: the marquee's length sets its duration (constant speed)
  const [loopMs, setLoopMs] = useState(30000);
  useLayoutEffect(() => {
    const el = trackRef.current;
    if (mode !== 'marquee' || !el) return;
    const measure = () => setLoopMs(Math.max(12000, ((el.scrollWidth / 2) / MARQUEE_PX_S) * 1000));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [mode, rows.length]);

  const loop = mode === 'marquee' && moving;
  const cards = rows;

  if (rows.length === 0) return null;

  return (
    <section id={id} className={`pj-block cmx cmx--${mode}`} aria-labelledby={titleId}>
      <BlockHead
        kicker="What people think"
        title="Comments"
        id={titleId}
        aside={
          <Button variant="link" className="btn--comment" icon={<MessageCirclePlus />} onClick={leave} aria-haspopup="dialog">
            {mine ? 'Edit your comment' : 'Leave a comment'}
          </Button>
        }
      />
      <div className="cmx-viewport">
        <ul
          ref={trackRef}
          className={`cmx-track${loop ? ' cmx-track--loop' : ''}${swing ? ' is-swinging' : ''}`}
          style={loop ? ({ '--cmx-loop': `${loopMs}ms` } as CSSProperties) : undefined}
          tabIndex={0}
          aria-label={`${rows.length} comment${rows.length === 1 ? '' : 's'}`}
          onPointerEnter={() => (hover.current = true)}
          onPointerLeave={() => (hover.current = false)}
          onPointerDown={() => (until.current = Date.now() + RESUME_MS)}
          onWheel={() => (until.current = Date.now() + RESUME_MS)}
          onFocus={() => (focus.current = true)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node)) focus.current = false;
          }}
          onKeyDown={(e) => {
            if (e.target !== e.currentTarget || loop) return;
            if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
              // the page's ← / → project shortcut skips handled keys
              e.preventDefault();
              manual(e.key === 'ArrowRight' ? 1 : -1);
            }
          }}
        >
          {cards.map((r) => (
            <CommentCard key={r.id} row={r} onReadMore={setReadMore} highlight={ctx?.highlight === r.id} />
          ))}
          {/* the marquee's second copy, so the loop has no seam */}
          {loop && cards.map((r) => <CommentCard key={`${r.id}-copy`} row={r} onReadMore={setReadMore} duplicate />)}
        </ul>
      </div>
      <ReadMore row={readMore} onClose={() => setReadMore(null)} />
      {!onLeave && <CommentModal open={ownOpen} onClose={() => setOwnOpen(false)} />}
    </section>
  );
}
