/** @format */

'use client';

import { useEffect, useRef, useState } from 'react';
import { layerUrl, presetFor, type Look, type Resolution } from '@/src/config/character';
import { artFor, decodeImage, type LookArt } from './art';
import { registerBlinkTarget } from './blink';
import { whenIdle } from '@/src/lib/media/quality';
import './character.css';

/**
 * One character image in a reserved 535 : 1809 box.
 *
 * - First paint: the preset's 27 × 90 placeholder (blurred) under the 1×
 *   file, both in the server HTML, so nothing shifts and the hero is never
 *   empty.
 * - `hiRes`: once idle, the 2× file is decoded off-screen and swapped in.
 * - Changing the look decodes the new art first, then crossfades it in over
 *   280 ms (opacity only).
 * - `blink`: an eyes-closed overlay plus the look's eyewear above it (the
 *   eyewear sits over the blink in the kit's z order), animated by the shared
 *   driver in ./blink so every visible copy blinks on the same frame.
 */
interface Frame {
  key: string;
  art: LookArt;
  res: Resolution;
  eyewear: string;
  /** fading in */
  entering: boolean;
}

const FADE_MS = 280;

function keyOf(look: Look, res: Resolution) {
  return `${res}|${look.top}|${look.bottom}|${look.shoes}|${look.hair}|${look.mustache}|${look.beard}|${look.eyewear}`;
}

function initialFrame(look: Look, stacked: boolean): Frame[] {
  if (stacked) return [];
  // Presets resolve synchronously, so the server HTML carries the image.
  const art = presetFor(look) ? artFor(look, '1x') : null;
  if (!art || art instanceof Promise) return [];
  return [{ key: keyOf(look, '1x'), art, res: '1x', eyewear: look.eyewear, entering: false }];
}

export function CharacterArt({
  look,
  hiRes = false,
  blink = false,
  priority = false,
  lazy = false,
  className,
  fallbackSrc,
  stacked = false,
}: {
  /** Build from the kit layers even when a preset file matches (see artFor). */
  stacked?: boolean;
  /** Shown instead if the kit art fails to load (the old profile PNG). */
  fallbackSrc?: string | null;
  look: Look;
  hiRes?: boolean;
  blink?: boolean;
  priority?: boolean;
  /** Defer the download until the art is rendered (a copy hidden with
      display:none at this breakpoint is then never fetched). */
  lazy?: boolean;
  className?: string;
}) {
  const [frames, setFrames] = useState<Frame[]>(() => initialFrame(look, stacked));
  const res: Resolution = hiRes ? '2x' : '1x';
  const targetKey = keyOf(look, res);
  const current = frames[frames.length - 1];
  const currentKey = current?.key;
  // The look object may be rebuilt on every render; the key is what matters.
  const lookRef = useRef(look);
  useEffect(() => {
    lookRef.current = look;
  });

  // Resolve, decode, then crossfade to the target look / resolution.
  useEffect(() => {
    if (currentKey === targetKey) return;
    let cancelled = false;
    const look = lookRef.current;
    const sameLook = !!currentKey && currentKey.slice(3) === targetKey.slice(3);
    const run = async () => {
      // A resolution upgrade waits for an idle moment; a new look doesn't.
      if (sameLook) await new Promise<void>((r) => whenIdle(r, 2500));
      const art = await artFor(look, res, stacked);
      await decodeImage(art.src);
      if (cancelled) return;
      const next: Frame = { key: targetKey, art, res, eyewear: look.eyewear, entering: !sameLook };
      setFrames((f) => [...f.filter((x) => x.key !== targetKey).slice(-1), next]);
    };
    run().catch(() => {
      /* keep what is shown */
    });
    return () => {
      cancelled = true;
    };
  }, [targetKey, res, currentKey, stacked]);

  // Drop the frame underneath once the new one has faded in.
  useEffect(() => {
    if (frames.length < 2) return;
    const id = window.setTimeout(
      () => setFrames((f) => f.slice(-1).map((x) => ({ ...x, entering: false }))),
      current?.entering ? FADE_MS + 40 : 60,
    );
    return () => window.clearTimeout(id);
  }, [frames, current?.entering]);

  const lqip = frames[0]?.art.lqip ?? null;
  // The placeholder goes as soon as the real art has painted (it would
  // otherwise glow through the art's soft edges).
  const [paintedKey, setPaintedKey] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  if (failed && fallbackSrc) {
    return (
      <div className={`ch-art${className ? ` ${className}` : ''}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="ch-frame__img" src={fallbackSrc} alt="" draggable={false} />
      </div>
    );
  }

  return (
    <div className={`ch-art${className ? ` ${className}` : ''}`}>
      {lqip && frames.length === 1 && paintedKey !== frames[0].key && (
        // Paints from the HTML at once; the 1× file covers it when decoded.
        // eslint-disable-next-line @next/next/no-img-element
        <img className="ch-art__lqip" src={lqip} alt="" aria-hidden="true" draggable={false} loading={lazy ? 'lazy' : undefined} />
      )}
      {frames.map((f, i) => (
        <div key={f.key} className={`ch-frame${f.entering ? ' is-entering' : ''}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="ch-frame__img"
            src={f.art.src}
            alt=""
            draggable={false}
            decoding={priority ? 'sync' : 'async'}
            fetchPriority={priority ? 'high' : undefined}
            loading={lazy ? 'lazy' : undefined}
            // Only the bottom frame reports: with two frames mid-crossfade,
            // both reporting would flip the state back and forth forever.
            onLoad={i === 0 ? () => setPaintedKey(f.key) : undefined}
            onError={() => setFailed(true)}
            ref={(img) => {
              // Already decoded from cache before hydration: no load event.
              if (i === 0 && img?.complete && img.naturalWidth && paintedKey !== f.key)
                queueMicrotask(() => setPaintedKey((k) => (k === f.key ? k : f.key)));
            }}
          />
          {blink && <BlinkLayer res={f.res} eyewear={f.eyewear} />}
        </div>
      ))}
    </div>
  );
}

function BlinkLayer({ res, eyewear }: { res: Resolution; eyewear: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => (ref.current ? registerBlinkTarget(ref.current) : undefined), []);
  const eyes = layerUrl('eyes-closed', res);
  const glasses = eyewear !== 'eyewear-none' ? layerUrl(eyewear, res) : null;
  if (!eyes) return null;
  return (
    <span ref={ref} className="ch-blink" aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={eyes} alt="" loading="lazy" decoding="async" draggable={false} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {glasses && <img src={glasses} alt="" loading="lazy" decoding="async" draggable={false} />}
    </span>
  );
}
