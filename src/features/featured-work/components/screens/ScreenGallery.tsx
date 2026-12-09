/** @format */

'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Monitor, Smartphone } from 'lucide-react';
import { getGalleryScreens, isAllPlaceholders, splitCaption, type ScreenDevice, type ScreenSet } from '../../data/screens';
import { DeviceMockup } from './DeviceMockup';

/* =========================================================
   ScreenGallery — the rest of a build's screens, each in its device frame
   with a caption, on a native snap-scrolling row (swipe, trackpad,
   keyboard and the arrow buttons all work). Phone / Desktop switches the
   frame when the set has both; the set's lead device comes first. Images
   lazy-load; screens without a capture show as labelled placeholders.
========================================================= */

export function ScreenGallery({ set }: { set: ScreenSet }) {
  const order: ScreenDevice[] = set.lead === 'desktop' ? ['desktop', 'phone'] : ['phone', 'desktop'];
  const available = order.filter((d) => getGalleryScreens(set, d).length > 0);
  const [device, setDevice] = useState<ScreenDevice>(available[0] ?? 'phone');
  const shots = getGalleryScreens(set, device);
  const trackRef = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  const measure = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setEdge({ start: el.scrollLeft <= 2, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 2 });
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollLeft = 0;
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [device, measure]);

  const step = (dir: 1 | -1) => {
    const el = trackRef.current;
    const item = el?.querySelector<HTMLElement>('.sg__item');
    if (!el || !item) return;
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    el.scrollBy({ left: dir * (item.offsetWidth + gap) });
  };

  if (shots.length === 0) return null;
  const labels = { phone: ['Phone', Smartphone], desktop: ['Desktop', Monitor] } as const;

  return (
    <div className={`sg sg--${device}`}>
      <div className="sg__head">
        {available.length > 1 ? (
          <div className="pj-seg" role="radiogroup" aria-label="Device">
            {available.map((d) => {
              const [label, Icon] = labels[d];
              return (
                <button key={d} type="button" role="radio" aria-checked={device === d} className="pj-seg__btn" onClick={() => setDevice(d)}>
                  <Icon size={14} aria-hidden="true" /> {label}
                </button>
              );
            })}
          </div>
        ) : (
          <span />
        )}
        <span className="sg__nav">
          <button type="button" className="sg__arrow" onClick={() => step(-1)} disabled={edge.start} aria-label="Previous screens">
            <ChevronLeft size={18} aria-hidden="true" />
          </button>
          <button type="button" className="sg__arrow" onClick={() => step(1)} disabled={edge.end} aria-label="Next screens">
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        </span>
      </div>

      <ul
        ref={trackRef}
        className="sg__track"
        onScroll={measure}
        tabIndex={0}
        aria-label={`${set.product} screens, ${device}. Scroll sideways for more.`}
      >
        {shots.map((s) => {
          const [title, rest] = splitCaption(s.caption);
          return (
            <li key={`${s.name}-${s.device}`} className="sg__item">
              <figure className="sg__figure">
                <DeviceMockup
                  device={device === 'phone' ? 'phone' : 'browser'}
                  src={s.src}
                  alt={s.alt}
                  label={title}
                  logo={set.logo}
                  width={s.width}
                  height={s.height}
                  screenBg={s.bg}
                  tone={s.tone}
                  host={set.host}
                  sizes={device === 'phone' ? '260px' : '(max-width: 920px) 82vw, 760px'}
                />
                <figcaption className="sg__caption">
                  <b>{title}</b>
                  {rest}
                </figcaption>
              </figure>
            </li>
          );
        })}
      </ul>
      <p className="sg__note">
        {isAllPlaceholders(set)
          ? 'Screens from the real app go here once the current UI pass is finished.'
          : `Real screens from the running app${set.captured ? `, captured ${set.captured}` : ''}, with fictional demo data.`}
      </p>
    </div>
  );
}
