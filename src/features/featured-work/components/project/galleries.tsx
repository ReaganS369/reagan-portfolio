/** @format */

'use client';

import { useCallback, useRef, useState, type KeyboardEvent } from 'react';
import { Check, Copy, List, Maximize2 } from 'lucide-react';
import { AnchorCommentButton, useAnchorCount } from '@/src/features/comments';
import { FadeImage, Lightbox, type LightboxItem } from './media';

export interface GalleryItem extends LightboxItem {
  w: number;
  h: number;
  label?: string;
}

/* =========================================================
   Filmstrip — one large stage + a scrollable strip; stage opens the lightbox
========================================================= */

function ThumbDot({ anchor }: { anchor?: string }) {
  const count = useAnchorCount(anchor ?? '');
  if (!anchor || count === 0) return null;
  return (
    <span className="pj-thumb__dot" aria-label={`${count} comment${count === 1 ? '' : 's'}`}>
      {count}
    </span>
  );
}

export function Filmstrip({
  items,
  title,
  frame = 'none',
}: {
  items: GalleryItem[];
  title: string;
  /** Device chrome around the stage. */
  frame?: 'none' | 'browser' | 'phone';
}) {
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const stripRef = useRef<HTMLDivElement>(null);
  const item = items[active];
  if (!item) return null;

  const onStripKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const next = (active + (e.key === 'ArrowRight' ? 1 : -1) + items.length) % items.length;
    setActive(next);
    stripRef.current?.querySelectorAll<HTMLButtonElement>('button')[next]?.focus();
  };

  const portrait = item.h > item.w;
  return (
    <div className={`pj-film pj-film--${frame}${portrait ? ' pj-film--portrait' : ''}`}>
      <div className="pj-film__stage">
        <div className={`pj-frame pj-frame--${frame}`}>
          {frame === 'browser' && (
            <span className="pj-frame__chrome" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
          )}
          <button
            type="button"
            className="pj-frame__screen"
            style={{ aspectRatio: `${item.w} / ${item.h}` }}
            onClick={() => setOpen(true)}
            aria-label={`Open ${item.alt || `image ${active + 1}`} full screen`}
          >
            <FadeImage key={item.src} src={item.src} alt={item.alt} sizes="(max-width: 1320px) 92vw, 1200px" fit="contain" />
            <span className="pj-film__zoom" aria-hidden="true">
              <Maximize2 size={16} />
            </span>
          </button>
        </div>
        {item.label && <p className="pj-film__caption">{item.label}</p>}
      </div>

      {items.length > 1 && (
        <div
          className="pj-film__strip"
          ref={stripRef}
          role="tablist"
          aria-label={`${title} images`}
          onKeyDown={onStripKey}
        >
          {items.map((it, i) => (
            <button
              key={it.src}
              type="button"
              role="tab"
              aria-selected={i === active}
              tabIndex={i === active ? 0 : -1}
              className={`pj-thumb${i === active ? ' is-active' : ''}`}
              style={{ aspectRatio: `${it.w} / ${it.h}` }}
              onClick={() => setActive(i)}
              aria-label={it.alt || `Image ${i + 1}`}
            >
              <FadeImage src={it.src} alt="" sizes="160px" />
              <ThumbDot anchor={it.anchor} />
            </button>
          ))}
        </div>
      )}

      {items.length > 1 && <ImageList items={items} title={title} onOpen={(i) => {
        setActive(i);
        setOpen(true);
      }} />}

      {open && (
        <Lightbox items={items} index={active} onIndex={setActive} onClose={() => setOpen(false)} title={title} />
      )}
    </div>
  );
}

/* =========================================================
   ImageList — every image as a row: view it, or comment on it.
   Touch-sized (44px rows), native <details> so it works without JS
   timing; element comments (round 1) hook in through the anchor.
========================================================= */

function ImageList({
  items,
  title,
  onOpen,
}: {
  items: GalleryItem[];
  title: string;
  onOpen: (i: number) => void;
}) {
  return (
    <details className="pj-imglist">
      <summary className="pj-imglist__summary">
        <List size={14} aria-hidden="true" />
        All {items.length} images, with notes
      </summary>
      <ol className="pj-imglist__list">
        {items.map((it, i) => (
          <li key={it.src} className="pj-imglist__row">
            <button type="button" className="pj-imglist__open" onClick={() => onOpen(i)} aria-label={`View ${it.label || it.alt || `image ${i + 1}`}`}>
              <span className="pj-imglist__num" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              <span className="pj-imglist__thumb" aria-hidden="true">
                <FadeImage src={it.src} alt="" sizes="96px" />
              </span>
              <span className="pj-imglist__label">{it.label || it.alt || `${title} — image ${i + 1}`}</span>
            </button>
            {it.anchor && <AnchorCommentButton anchor={it.anchor} label={`image ${i + 1}`} />}
          </li>
        ))}
      </ol>
    </details>
  );
}

/* =========================================================
   Masonry — boards / stills, any aspect, each opens the lightbox
========================================================= */

export function Masonry({ items, title }: { items: GalleryItem[]; title: string }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <>
      <ul className="pj-masonry">
        {items.map((it, i) => (
          <li key={it.src} className="pj-masonry__item">
            <button
              type="button"
              className="pj-masonry__btn"
              style={{ aspectRatio: `${it.w} / ${it.h}` }}
              onClick={() => setOpen(i)}
              aria-label={`Zoom ${it.alt || `image ${i + 1}`}`}
            >
              <FadeImage src={it.src} alt={it.alt} sizes="(max-width: 768px) 92vw, 640px" />
              <span className="pj-film__zoom" aria-hidden="true">
                <Maximize2 size={16} />
              </span>
              <ThumbDot anchor={it.anchor} />
            </button>
            {it.label && <p className="pj-film__caption">{it.label}</p>}
          </li>
        ))}
      </ul>
      {open !== null && (
        <Lightbox items={items} index={open} onIndex={setOpen} onClose={() => setOpen(null)} title={title} />
      )}
    </>
  );
}

/* =========================================================
   Palette — click a swatch to copy its hex
========================================================= */

export function Palette({ colors }: { colors: { hex: string; name: string }[] }) {
  const [copied, setCopied] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const copy = useCallback(async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
    } catch {
      /* clipboard blocked: the hex is still visible on the swatch */
    }
    setCopied(hex);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(null), 1800);
  }, []);
  return (
    <>
      <ul className="pj-palette">
        {colors.map((c) => (
          <li key={c.hex}>
            <button type="button" className="pj-swatch" onClick={() => copy(c.hex)} aria-label={`Copy ${c.name} ${c.hex}`}>
              <span className="pj-swatch__chip" style={{ background: c.hex }} aria-hidden="true" />
              <span className="pj-swatch__name">{c.name}</span>
              <span className="pj-swatch__hex">
                {c.hex}
                {copied === c.hex ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <div className={`pj-toast${copied ? ' is-on' : ''}`} role="status" aria-live="polite">
        {copied ? `Copied ${copied}` : ''}
      </div>
    </>
  );
}

/* =========================================================
   BeforeAfter — drag, click or arrow keys
========================================================= */

export function BeforeAfter({
  before,
  after,
}: {
  before: { src: string; label: string; alt: string };
  after: { src: string; label: string; alt: string };
}) {
  const [pos, setPos] = useState(50);
  const box = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const fromPointer = (clientX: number) => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)));
  };
  return (
    <div
      ref={box}
      className="pj-ba"
      onPointerDown={(e) => {
        dragging.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        fromPointer(e.clientX);
      }}
      onPointerMove={(e) => dragging.current && fromPointer(e.clientX)}
      onPointerUp={() => (dragging.current = false)}
      onPointerCancel={() => (dragging.current = false)}
    >
      <div className="pj-ba__layer">
        <FadeImage src={after.src} alt={after.alt} sizes="(max-width: 1320px) 92vw, 1200px" fit="contain" />
      </div>
      <div className="pj-ba__layer pj-ba__layer--before" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        <FadeImage src={before.src} alt={before.alt} sizes="(max-width: 1320px) 92vw, 1200px" fit="contain" />
      </div>
      <span className="pj-ba__tag pj-ba__tag--l">{before.label}</span>
      <span className="pj-ba__tag pj-ba__tag--r">{after.label}</span>
      <div
        className="pj-ba__handle"
        style={{ left: `${pos}%` }}
        role="slider"
        tabIndex={0}
        aria-label={`Compare ${before.label} and ${after.label}`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(pos)}
        aria-valuetext={`${Math.round(pos)}% ${before.label}`}
        onKeyDown={(e) => {
          const step = e.shiftKey ? 10 : 4;
          if (e.key === 'ArrowLeft') setPos((p) => Math.max(0, p - step));
          else if (e.key === 'ArrowRight') setPos((p) => Math.min(100, p + step));
          else if (e.key === 'Home') setPos(0);
          else if (e.key === 'End') setPos(100);
          else return;
          e.preventDefault();
        }}
      >
        <span className="pj-ba__grip" aria-hidden="true" />
      </div>
    </div>
  );
}
