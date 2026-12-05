/** @format */

'use client';

import { SlotImage } from '@/src/components/media/SlotImage';
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight, Play, X } from 'lucide-react';
import { useFocusTrap } from '@/src/hooks/useFocusTrap';
import { AnchorCommentButton } from '@/src/features/comments';
import { DISCIPLINE_LABEL, type Discipline } from '../../data/projectsData';
import './media.css';

/* =========================================================
   FadeImage — reserved box, never stretches, fades in once decoded
========================================================= */

export function FadeImage({
  src,
  alt,
  sizes,
  fit = 'cover',
  priority,
  className,
}: {
  src: string;
  alt: string;
  sizes: string;
  fit?: 'cover' | 'contain';
  priority?: boolean;
  className?: string;
}) {
  const [state, setState] = useState<'loading' | 'loaded' | 'error'>('loading');
  // Above-the-fold (priority) images paint at once — an opacity-0 image can't
  // count as painted, so fading it would hold LCP until hydration.
  return (
    <SlotImage
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      preload={priority}
      fetchPriority={priority ? 'high' : undefined}
      className={['pj-img', (priority || state === 'loaded') && 'is-loaded', state === 'error' && 'is-error', className]
        .filter(Boolean)
        .join(' ')}
      style={{ objectFit: fit }}
      onLoad={() => setState('loaded')}
      // A failed image hides instead of showing a broken-image glyph; the
      // frame's own background stays as the placeholder.
      onError={() => setState('error')}
    />
  );
}

/* =========================================================
   TypographicCover — for projects with no media at all
========================================================= */

const MOTIF: Record<Discipline, string> = {
  game: 'pj-cover--game',
  '3d': 'pj-cover--3d',
  app: 'pj-cover--app',
  graphic: 'pj-cover--graphic',
};

export function TypographicCover({
  title,
  discipline,
  kicker,
  compact,
}: {
  title: string;
  discipline: Discipline;
  kicker?: string;
  compact?: boolean;
}) {
  return (
    <div
      className={`pj-cover ${MOTIF[discipline]}${compact ? ' pj-cover--compact' : ''}`}
      role="img"
      aria-label={`${title} — ${DISCIPLINE_LABEL[discipline]}`}
    >
      <span className="pj-cover__motif" aria-hidden="true" />
      <span className="pj-cover__kicker" aria-hidden="true">
        {kicker ?? DISCIPLINE_LABEL[discipline]}
      </span>
      <span className="pj-cover__title" aria-hidden="true">
        {title}
      </span>
    </div>
  );
}

/* =========================================================
   LiteYouTube — thumbnail + play; the iframe only after a click
========================================================= */

export function LiteYouTube({
  id,
  title,
  poster,
  anchor,
}: {
  id: string;
  title: string;
  poster?: string;
  anchor?: string;
}) {
  const [playing, setPlaying] = useState(false);
  const thumb = poster ?? `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
  return (
    <div className="pj-video">
      {playing ? (
        <iframe
          className="pj-video__frame"
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          allowFullScreen
          loading="lazy"
        />
      ) : (
        <button type="button" className="pj-video__facade" onClick={() => setPlaying(true)}>
          <FadeImage src={thumb} alt="" sizes="(max-width: 1320px) 92vw, 1200px" />
          <span className="pj-video__play" aria-hidden="true">
            <Play size={28} fill="currentColor" />
          </span>
          <span className="sr-only">Play {title}</span>
        </button>
      )}
      {anchor && <AnchorCommentButton anchor={anchor} label={`${title} video`} className="pj-anchor-btn--video" />}
    </div>
  );
}

/* =========================================================
   Lightbox — arrows, swipe, Esc, focus trap, returns focus
========================================================= */

export interface LightboxItem {
  src: string;
  alt: string;
  w?: number;
  h?: number;
  /** Comment anchor for this frame, e.g. "gallery-3". */
  anchor?: string;
}

export function Lightbox({
  items,
  index,
  onIndex,
  onClose,
  title,
}: {
  items: LightboxItem[];
  index: number;
  onIndex: (i: number) => void;
  onClose: () => void;
  title: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const n = items.length;
  const go = useCallback((d: number) => onIndex((index + d + n) % n), [index, n, onIndex]);
  useFocusTrap(ref, true, onClose);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // typing in the comment drawer (opened from this lightbox) mustn't page images
      if ((e.target as HTMLElement | null)?.closest('input, textarea, .cm-drawer')) return;
      if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', onKey);
    const body = document.body;
    const prev = body.style.overflow;
    body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      body.style.overflow = prev;
    };
  }, [go]);

  const item = items[index];
  if (!item) return null;

  return (
    <div
      ref={ref}
      className="pj-lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={`${title} — image ${index + 1} of ${n}`}
      tabIndex={-1}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      onPointerDown={(e) => {
        touch.current = { x: e.clientX, y: e.clientY };
      }}
      onPointerUp={(e) => {
        const t = touch.current;
        touch.current = null;
        if (!t || e.pointerType === 'mouse') return;
        const dx = e.clientX - t.x;
        if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(e.clientY - t.y)) go(dx < 0 ? 1 : -1);
      }}
    >
      <div className="pj-lightbox__bar">
        <span className="pj-lightbox__count" aria-live="polite">
          {index + 1} / {n}
        </span>
        <div className="pj-lightbox__tools">
          {item.anchor && (
            <AnchorCommentButton anchor={item.anchor} label={`image ${index + 1}`} className="pj-anchor-btn--light" />
          )}
          <button type="button" className="pj-icon-btn" onClick={onClose} aria-label="Close image viewer">
            <X size={20} />
          </button>
        </div>
      </div>

      <figure className="pj-lightbox__stage" onClick={(e) => e.target === e.currentTarget && onClose()}>
        {/* eslint-disable-next-line @next/next/no-img-element -- full-res, any aspect, no optimiser round-trip */}
        <img
          key={item.src}
          src={item.src}
          alt={item.alt}
          width={item.w}
          height={item.h}
          className="pj-lightbox__img"
          decoding="async"
        />
        <figcaption className="sr-only">{item.alt}</figcaption>
      </figure>

      {n > 1 && (
        <>
          <button type="button" className="pj-icon-btn pj-lightbox__nav pj-lightbox__nav--prev" onClick={() => go(-1)} aria-label="Previous image">
            <ChevronLeft size={24} />
          </button>
          <button type="button" className="pj-icon-btn pj-lightbox__nav pj-lightbox__nav--next" onClick={() => go(1)} aria-label="Next image">
            <ChevronRight size={24} />
          </button>
        </>
      )}
    </div>
  );
}

/* =========================================================
   Block — titled section inside a template body
========================================================= */

export function Block({
  title,
  kicker,
  children,
  className,
  style,
  id,
}: {
  title: string;
  kicker?: string;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  id?: string;
}) {
  return (
    <section className={['pj-block', className].filter(Boolean).join(' ')} style={style} aria-labelledby={id ? `${id}-t` : undefined} id={id}>
      <header className="pj-block__head">
        {kicker && <p className="pj-block__kicker">{kicker}</p>}
        <h2 className="pj-block__title" id={id ? `${id}-t` : undefined}>
          {title}
        </h2>
      </header>
      {children}
    </section>
  );
}
