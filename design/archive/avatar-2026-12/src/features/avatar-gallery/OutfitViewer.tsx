/** @format */
'use client';

/**
 * Dev-only /avatar-gallery: one outfit at a time. A Formal / Casual tab switch,
 * then three buttons: the eyes toggle, the mustache (cycles the four variants)
 * and Next (cycles inside the tab). Both eye frames of the current outfit are
 * mounted and stacked, so the toggle is instant; the mustache patch sits over
 * both. The next outfit is preloaded so Next never shows an empty box.
 */
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { ChevronRight, Eye, EyeOff, RefreshCw } from 'lucide-react';
import { Button } from '@/src/components/ui/Button';
import {
  MUSTACHE_VARIANTS,
  OUTFIT_SIZE,
  OUTFITS,
  mustacheSrc,
  outfitSrc,
  type EyeState,
  type MustacheId,
  type OutfitTab,
} from './outfits';
import './outfit-viewer.css';

const TABS: { id: OutfitTab; label: string }[] = [
  { id: 'formal', label: 'Formal' },
  { id: 'casual', label: 'Casual' },
];
const EYES: EyeState[] = ['open', 'closed'];

function preload(id: string, mustache: MustacheId) {
  for (const eyes of EYES) {
    const img = new Image();
    img.srcset = `${outfitSrc(id, eyes).x1} 1x, ${outfitSrc(id, eyes).x2} 2x`;
  }
  const patch = mustacheSrc(mustache, id);
  if (patch) new Image().srcset = `${patch['1x']} 1x, ${patch['2x']} 2x`;
}

export function OutfitViewer() {
  const [tab, setTab] = useState<OutfitTab>('formal');
  const [index, setIndex] = useState<Record<OutfitTab, number>>({ formal: 0, casual: 0 });
  const [eyes, setEyes] = useState<EyeState>('open');
  const [mIndex, setMIndex] = useState(0);
  const mustache = MUSTACHE_VARIANTS[mIndex];
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  /** `${id}-${eyes}` of every frame whose sharp image has loaded (cached ones included). */
  const [loaded, setLoaded] = useState<ReadonlySet<string>>(() => new Set());
  const markLoaded = useCallback((key: string) => {
    setLoaded((s) => (s.has(key) ? s : new Set(s).add(key)));
  }, []);

  const list = OUTFITS.filter((o) => o.tab === tab);
  const i = index[tab] % list.length;
  const outfit = list[i];
  const next = list[(i + 1) % list.length];

  useEffect(() => {
    preload(next.id, mustache.id);
  }, [next.id, mustache.id]);

  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>, at: number) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const to = (at + (e.key === 'ArrowRight' ? 1 : TABS.length - 1)) % TABS.length;
    setTab(TABS[to].id);
    tabRefs.current[to]?.focus();
  };

  const closed = eyes === 'closed';
  const shownKey = `${outfit.id}-${eyes}`;
  const patch = mustacheSrc(mustache.id, outfit.id);

  return (
    <div className="av">
      <header className="av-head">
        <p className="av-head__eyebrow">Dev only</p>
        <h1 className="av-head__title">Avatar outfits</h1>
      </header>

      <div className="av-tabs" role="tablist" aria-label="Outfit set">
        {TABS.map((t, at) => (
          <button
            key={t.id}
            ref={(el) => {
              tabRefs.current[at] = el;
            }}
            type="button"
            role="tab"
            id={`av-tab-${t.id}`}
            aria-selected={tab === t.id}
            aria-controls="av-panel"
            tabIndex={tab === t.id ? 0 : -1}
            className="av-tabs__tab"
            onClick={() => setTab(t.id)}
            onKeyDown={(e) => onTabKey(e, at)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <section id="av-panel" role="tabpanel" aria-labelledby={`av-tab-${tab}`} className="av-panel">
        <p className="av-caption" aria-live="polite">
          <span className="av-caption__name">{outfit.label}</span>
          <span className="av-caption__meta">
            {i + 1} of {list.length} · eyes {eyes} · {mustache.label.toLowerCase()}
          </span>
        </p>

        <div className="av-stage">
          {/* LQIP only until the shown frame has loaded; a 27px image stretched
              to full size bleeds past the figure's edges as a halo. */}
          <span
            className="av-stage__lqip"
            aria-hidden="true"
            data-hidden={loaded.has(shownKey)}
            style={{ backgroundImage: `url(${outfitSrc(outfit.id, eyes).lqip})` }}
          />
          {EYES.map((e) => {
            const src = outfitSrc(outfit.id, e);
            const key = `${outfit.id}-${e}`;
            return (
              // Plain <img>: dev-only page, fixed pre-sized WebPs with an LQIP behind them.
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={key}
                ref={(img) => {
                  // Already in the cache: onLoad may have fired before hydration.
                  if (img?.complete && img.naturalWidth > 0) markLoaded(key);
                }}
                onLoad={() => markLoaded(key)}
                className="av-stage__img"
                src={src.x1}
                srcSet={`${src.x1} 1x, ${src.x2} 2x`}
                width={OUTFIT_SIZE.width}
                height={OUTFIT_SIZE.height}
                alt={e === eyes ? `${outfit.label}, eyes ${e}` : ''}
                aria-hidden={e === eyes ? undefined : true}
                data-shown={e === eyes}
                decoding="async"
              />
            );
          })}
          {patch && (
            // Over both eye frames: the patch only covers the mouth and chin.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={`${mustache.id}-${outfit.id}`}
              className="av-stage__mustache"
              src={patch['1x']}
              srcSet={`${patch['1x']} 1x, ${patch['2x']} 2x`}
              alt=""
              aria-hidden="true"
              decoding="async"
            />
          )}
        </div>

        <div className="av-actions">
          <Button
            variant="secondary"
            aria-pressed={closed}
            icon={closed ? <EyeOff size={20} /> : <Eye size={20} />}
            onClick={() => setEyes(closed ? 'open' : 'closed')}
          >
            {closed ? 'Eyes closed' : 'Eyes open'}
          </Button>
          <Button
            variant="secondary"
            icon={<RefreshCw size={20} />}
            aria-label={`Mustache: ${mustache.label}. Show the next mustache`}
            onClick={() => setMIndex((m) => (m + 1) % MUSTACHE_VARIANTS.length)}
          >
            {mustache.label}
          </Button>
          <Button
            variant="primary"
            iconEnd={<ChevronRight size={20} />}
            onClick={() => setIndex((s) => ({ ...s, [tab]: (i + 1) % list.length }))}
          >
            Next
          </Button>
        </div>
      </section>
    </div>
  );
}
