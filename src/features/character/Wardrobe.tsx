/** @format */

'use client';

import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { RotateCcw, Shirt, X } from 'lucide-react';
import {
  BEARDS,
  EYEWEAR,
  LITE_PRESETS,
  MUSTACHES,
  OUTFITS,
  outfitOf,
  outfitThumb,
  presetFor,
  pickerLook,
  presetLook,
  presetThumb,
  type ChoiceOption,
  type Look,
} from '@/src/config/character';
import { useFocusTrap } from '@/src/hooks/useFocusTrap';
import { useMediaQuality } from '@/src/lib/media/quality';
import { preloadLayers } from './art';
import { setLook, useCharacterState } from './store';
import './wardrobe.css';

/**
 * "Change outfit" — a small, optional wardrobe for the hero character.
 *
 * The flattened split paints first; nothing here loads until the panel opens.
 * Opening it warms the layers of the current look, and hovering or focusing
 * an option warms that option's layers, so a pick usually lands decoded.
 * The first pick collapses the casual | formal split into one character;
 * Reset brings the split back. The choice persists (rs-wardrobe-v1).
 *
 * On the lite tier only the flattened presets are offered (no layer stack).
 */
export function Wardrobe() {
  const { look, config, hydrated } = useCharacterState();
  const { tier } = useMediaQuality();
  const [open, setOpen] = useState(false);
  const btnRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

  // From the default split, start from its casual half (split-only top swapped
  // for the regular one, so a saved look stays valid on reload).
  const base: Look = look ?? pickerLook(presetLook(config.split.casual)!);
  const lite = tier === 'lite';

  const close = useCallback(() => setOpen(false), []);
  useFocusTrap(panelRef, open, close);

  // Warm the current look's layers when the panel opens.
  useEffect(() => {
    if (open && !lite) preloadLayers(base, '1x');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, lite]);

  // Click outside closes (the trap returns focus to the pill).
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (panelRef.current?.contains(t) || btnRef.current?.contains(t)) return;
      setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open]);

  if (!config.wardrobe) return null;

  const pick = (next: Look) => setLook(next);
  const outfit = look ? outfitOf(look) : undefined;
  const activePreset = look ? presetFor(look) : null;

  const panel = (
    <div className="wd-layer">
      <div className="wd-scrim" aria-hidden="true" />
      <div ref={panelRef} className="wd-panel" role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <div className="wd-panel__head">
          <h2 id={titleId} className="wd-panel__title">
            Change outfit
          </h2>
          <button type="button" className="wd-icon" onClick={close} aria-label="Close">
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        {lite ? (
          <Group label="Look">
            <ThumbGrid
              label="Look"
              options={LITE_PRESETS.map((p) => ({ id: p.id, label: p.label, thumb: presetThumb(p.id) }))}
              value={activePreset}
              onPick={(id) => pick(presetLook(id)!)}
            />
          </Group>
        ) : (
          <>
            <Group label="Outfit">
              <ThumbGrid
                label="Outfit"
                options={OUTFITS.map((o) => ({ id: o.id, label: o.label, thumb: outfitThumb(o.id) }))}
                value={outfit?.id ?? null}
                onPick={(id) => {
                  const o = OUTFITS.find((x) => x.id === id)!;
                  pick({ ...base, top: o.top, bottom: o.bottom, shoes: o.shoes });
                }}
                onWarm={(id) => {
                  const o = OUTFITS.find((x) => x.id === id)!;
                  preloadLayers({ ...base, top: o.top, bottom: o.bottom, shoes: o.shoes }, '1x');
                }}
              />
            </Group>
            <Group label="Mustache">
              <Segmented
                label="Mustache"
                options={MUSTACHES}
                value={look?.mustache ?? null}
                onPick={(id) => pick({ ...base, mustache: id })}
                onWarm={(id) => preloadLayers({ ...base, mustache: id }, '1x')}
              />
            </Group>
            <Group label="Beard">
              <Segmented
                label="Beard"
                options={BEARDS}
                value={look?.beard ?? null}
                onPick={(id) => pick({ ...base, beard: id })}
                onWarm={(id) => preloadLayers({ ...base, beard: id }, '1x')}
              />
            </Group>
            <Group label="Eyewear">
              <Segmented
                label="Eyewear"
                options={EYEWEAR}
                value={look?.eyewear ?? null}
                onPick={(id) => pick({ ...base, eyewear: id })}
                onWarm={(id) => preloadLayers({ ...base, eyewear: id }, '1x')}
              />
            </Group>
          </>
        )}

        <div className="wd-panel__foot">
          <p className="wd-panel__note" aria-live="polite">
            {look ? 'Saved on this device.' : 'Casual and formal, side by side.'}
          </p>
          <button type="button" className="wd-reset" onClick={() => setLook(null)} disabled={!look}>
            <RotateCcw size={14} aria-hidden="true" /> Reset
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        className="wd-pill"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        // Hidden until the saved choice is known, so it never flips its label.
        data-ready={hydrated || undefined}
      >
        <Shirt size={16} aria-hidden="true" />
        <span>Change outfit</span>
      </button>
      {open && createPortal(panel, document.body)}
    </>
  );
}

function Group({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section className="wd-group" aria-label={label}>
      <h3 className="wd-group__label">{label}</h3>
      {children}
    </section>
  );
}

/** Arrow keys move between radios (one tab stop per group). */
function onRadioKeys(e: KeyboardEvent<HTMLDivElement>) {
  const keys = ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'];
  if (!keys.includes(e.key)) return;
  const items = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="radio"]'));
  const i = items.indexOf(document.activeElement as HTMLButtonElement);
  if (i < 0) return;
  e.preventDefault();
  const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1;
  const next = items[(i + step + items.length) % items.length];
  next.focus();
  next.click();
}

function ThumbGrid({
  label,
  options,
  value,
  onPick,
  onWarm,
}: {
  label: string;
  options: { id: string; label: string; thumb: string }[];
  value: string | null;
  onPick: (id: string) => void;
  onWarm?: (id: string) => void;
}) {
  return (
    <div className="wd-grid" role="radiogroup" aria-label={label} onKeyDown={onRadioKeys}>
      {options.map((o, i) => {
        const on = o.id === value;
        return (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={on || (value === null && i === 0) ? 0 : -1}
            className="wd-thumb"
            onClick={() => onPick(o.id)}
            onPointerEnter={() => onWarm?.(o.id)}
            onFocus={() => onWarm?.(o.id)}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={o.thumb} alt="" width={80} height={100} loading="lazy" decoding="async" />
            <span>{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}

function Segmented({
  label,
  options,
  value,
  onPick,
  onWarm,
}: {
  label: string;
  options: ChoiceOption[];
  value: string | null;
  onPick: (id: string) => void;
  onWarm?: (id: string) => void;
}) {
  return (
    <div className="wd-seg" role="radiogroup" aria-label={label} onKeyDown={onRadioKeys}>
      {options.map((o, i) => {
        const on = o.id === value;
        return (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={on || (value === null && i === 0) ? 0 : -1}
            className="wd-seg__opt"
            onClick={() => onPick(o.id)}
            onPointerEnter={() => onWarm?.(o.id)}
            onFocus={() => onWarm?.(o.id)}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
