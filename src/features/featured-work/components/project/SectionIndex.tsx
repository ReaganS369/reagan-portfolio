/** @format */

'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * "On this page" — a light, sticky row of anchor links to the project page's
 * own sections (INTERACTIVE_RESEARCH.md › Project detail pages, rank 1).
 *
 * The sections differ per discipline template, so the row is read from the
 * page after it renders: every top-level `.pj-block` with a title. Plain
 * anchors (they work before hydration finishes and with no motion); the
 * section in view is marked aria-current. Scrolls sideways on phones.
 */
interface Entry {
  id: string;
  label: string;
}

export function SectionIndex() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [active, setActive] = useState<string | null>(null);
  const rowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const article = rowRef.current?.closest('article');
    if (!article) return;
    const read = () => {
      const blocks = Array.from(article.querySelectorAll<HTMLElement>(':scope > .pj-block, :scope > * > .pj-block'));
      const list: Entry[] = [];
      blocks.forEach((el, i) => {
        const title = el.querySelector('.pj-block__title')?.textContent?.trim();
        if (!title) return;
        if (!el.id) el.id = `pj-sec-${i + 1}`;
        list.push({ id: el.id, label: title });
      });
      return list;
    };
    // After the template's blocks have mounted.
    const raf = requestAnimationFrame(() => setEntries(read()));

    const io = new IntersectionObserver(
      (items) => {
        const visible = items.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: '-30% 0px -60% 0px' },
    );
    const raf2 = requestAnimationFrame(() => {
      article.querySelectorAll<HTMLElement>('.pj-block[id]').forEach((el) => io.observe(el));
    });
    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(raf2);
      io.disconnect();
    };
  }, []);

  // The band behind the row only while it is stuck under the nav.
  useEffect(() => {
    const el = rowRef.current;
    if (!el) return;
    // An observer (not a scroll handler): it fires only when the row meets
    // its sticky offset, and never forces a layout.
    const stickTop = parseFloat(getComputedStyle(el).top) || 0;
    const io = new IntersectionObserver(([e]) => el.classList.toggle('is-stuck', e.intersectionRatio < 1), {
      threshold: [1],
      rootMargin: `-${Math.ceil(stickTop) + 1}px 0px 0px 0px`,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Keep the current link in view inside the sideways-scrolling row.
  useEffect(() => {
    if (!active) return;
    const link = rowRef.current?.querySelector<HTMLElement>(`a[href="#${active}"]`);
    const row = link?.parentElement?.parentElement;
    if (link && row && row.scrollWidth > row.clientWidth) {
      row.scrollTo({ left: link.offsetLeft - 16, behavior: 'smooth' });
    }
  }, [active]);

  return (
    <div className="pj-index" ref={rowRef}>
      {entries.length > 2 && (
        <nav aria-label="On this page">
          <ol className="pj-index__list">
            {entries.map((e) => (
              <li key={e.id}>
                <a href={`#${e.id}`} className="pj-index__link" aria-current={active === e.id ? 'location' : undefined}>
                  {e.label}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      )}
    </div>
  );
}
