/** @format */
'use client';

/**
 * Dev-only avatar review: a numbered gallery of every variant (tap for full
 * size with pinch zoom) and a read-only mixer that stacks the current kit
 * layers. Nothing here writes anywhere.
 */
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { ChevronLeft, ChevronRight, Eye, EyeOff, Scaling, Scan, X, ZoomIn, ZoomOut } from 'lucide-react';
import type { FigureBox, GalleryGroup, GalleryItem, MixerGroupId, MixerLayer, MustacheStyle } from './manifest';
import './avatar-gallery.css';

type Bg = 'checker' | 'grey' | 'dark';
type Tab = 'gallery' | 'mixer' | 'overlay';

interface MixerGroupInfo {
  id: MixerGroupId;
  label: string;
  z: number;
  allowEmpty: boolean;
}

type Defaults = Record<MixerGroupId | 'topB', string>;

interface BaseFit {
  scale: number;
  width: number;
}
const NO_FIT: BaseFit = { scale: 1, width: 1 };

interface FinalPick {
  item: GalleryItem;
  label: string;
}

interface Props {
  groups: GalleryGroup[];
  /** FINAL_SELECTION from manifest.ts: gallery id + display name, in order */
  finalSelection: { file: string; label: string }[];
  /** BASE_FIT from manifest.ts: default viewer scale + width per image id */
  baseFit: Record<string, BaseFit>;
  refs: { casual: GalleryItem | null; formal: GalleryItem | null };
  mixerGroups: MixerGroupInfo[];
  mixerLayers: Record<MixerGroupId, MixerLayer[]>;
  blink: MixerLayer | null;
  labels: Record<string, string>;
  defaults: Defaults;
}

const BGS: { id: Bg; label: string }[] = [
  { id: 'dark', label: 'Site dark' },
  { id: 'checker', label: 'Checker' },
  { id: 'grey', label: 'Grey' },
];

const src = (it: GalleryItem, w?: number) =>
  `/api/avatar-gallery?f=${encodeURIComponent(it.id)}${w ? `&w=${w}` : ''}&v=${it.v}`;

const pad = (n: number) => String(n).padStart(2, '0');

function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { id: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="ag-seg" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          role="radio"
          aria-checked={value === o.id}
          className="ag-seg__btn"
          onClick={() => onChange(o.id)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/* --------------------------------------------------- persisted state -- */

/*
 * Every control on this page survives a refresh: each value is kept as JSON
 * in this browser's localStorage under `avatar-gallery:<name>` (dev page
 * only; falls back to memory when storage is blocked). Read through
 * useSyncExternalStore, so the server HTML uses the defaults and the stored
 * values take over on hydration without a mismatch.
 */
const KEY = (name: string) => `avatar-gallery:${name}`;
const memory = new Map<string, string>();
const listeners = new Map<string, Set<() => void>>();
const parsed = new Map<string, { raw: string | null; value: unknown }>();

function readRaw(name: string): string | null {
  try {
    const v = localStorage.getItem(KEY(name));
    if (v !== null) return v;
  } catch {
    /* blocked: use memory */
  }
  return memory.get(name) ?? null;
}
function writeRaw(name: string, raw: string) {
  memory.set(name, raw);
  try {
    localStorage.setItem(KEY(name), raw);
  } catch {
    /* private mode: memory only */
  }
  listeners.get(name)?.forEach((l) => l());
}
function subscribe(name: string, l: () => void) {
  let set = listeners.get(name);
  if (!set) listeners.set(name, (set = new Set()));
  set.add(l);
  const onStorage = (e: StorageEvent) => e.key === KEY(name) && l();
  window.addEventListener('storage', onStorage);
  return () => {
    set.delete(l);
    window.removeEventListener('storage', onStorage);
  };
}
/** parse once per raw string, so the value keeps its identity between renders */
function parseStored(name: string, raw: string | null): unknown {
  const hit = parsed.get(name);
  if (hit && hit.raw === raw) return hit.value;
  let value: unknown = undefined;
  if (raw !== null) {
    try {
      value = JSON.parse(raw);
    } catch {
      value = undefined;
    }
  }
  parsed.set(name, { raw, value });
  return value;
}

function usePersisted<T>(name: string, fallback: T, valid: (v: unknown) => v is T): [T, (v: T) => void] {
  const sub = useCallback((l: () => void) => subscribe(name, l), [name]);
  const raw = useSyncExternalStore(
    sub,
    () => readRaw(name),
    () => null,
  );
  const v = parseStored(name, raw);
  const set = useCallback((next: T) => writeRaw(name, JSON.stringify(next)), [name]);
  return [valid(v) ? v : fallback, set];
}

const oneOf =
  <T extends string>(...opts: T[]) =>
  (v: unknown): v is T =>
    typeof v === 'string' && (opts as string[]).includes(v);
const isBool = (v: unknown): v is boolean => typeof v === 'boolean';
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const isStr = (v: unknown): v is string => typeof v === 'string';
const isStrOrNull = (v: unknown): v is string | null => v === null || typeof v === 'string';
const isStrList = (v: unknown): v is string[] => Array.isArray(v) && v.every(isStr);
const isNumRecord = (v: unknown): v is Record<string, number> =>
  !!v && typeof v === 'object' && !Array.isArray(v) && Object.values(v).every(isNum);
const NO_SCALES: Record<string, number> = {};
/** Per-image display scale (viewer only, never the file): 50%-150%. */
const SCALE_MIN = 0.5;
const SCALE_MAX = 1.5;
const clampImgScale = (v: number) => Math.min(SCALE_MAX, Math.max(SCALE_MIN, v));
const isStrRecord = (v: unknown): v is Record<string, string> =>
  !!v && typeof v === 'object' && !Array.isArray(v) && Object.values(v).every(isStr);

const NO_IDS: string[] = [];

/** Selected (ticked) image ids. */
function useSelection(): [Set<string>, (ids: string[]) => void] {
  const [ids, setIds] = usePersisted<string[]>('selected', NO_IDS, isStrList);
  const set = useMemo(() => new Set(ids), [ids]);
  return [set, setIds];
}

function Tick({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill={on ? 'var(--primary)' : 'rgba(29,16,16,0.55)'} stroke="var(--light)" strokeWidth="1.5" />
      {on && <path d="M7.5 12.5l3 3 6-6.5" fill="none" stroke="var(--dark)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  );
}

/* ------------------------------------------------------------ lightbox -- */

/** Figure boxes from the image route, fetched once per image. */
const boxCache = new Map<string, FigureBox>();
const boxUrl = (it: GalleryItem) => `/api/avatar-gallery?f=${encodeURIComponent(it.id)}&box=1&v=${it.v}`;

function useFigureBoxes(items: (GalleryItem | null)[], enabled: boolean) {
  const [, bump] = useState(0);
  const key = items.map((it) => (it ? `${it.id}|${it.v}` : '')).join('\n');
  useEffect(() => {
    if (!enabled) return;
    let alive = true;
    for (const it of items) {
      if (!it || boxCache.has(boxUrl(it))) continue;
      const url = boxUrl(it);
      fetch(url)
        .then((r) => (r.ok ? (r.json() as Promise<FigureBox>) : null))
        .then((b) => {
          if (b) boxCache.set(url, b);
          if (alive) bump((n) => n + 1);
        })
        .catch(() => {});
    }
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `key` covers `items`
  }, [key, enabled]);
  return items.map((it) => (it ? (boxCache.get(boxUrl(it)) ?? null) : null));
}

/**
 * Place the reference so its PERSON matches the current image's person:
 * same figure height, top edges level, centred on the figure's centre line.
 * The zoom layer is exactly the current image's rect, so this is plain image
 * maths, in % of the layer: it scales and pans with the image.
 */
function refPlacement(main: FigureBox, ref: FigureBox) {
  const kr = main.bh / Math.max(1, ref.bh);
  const left = main.x + main.bw / 2 - (ref.x + ref.bw / 2) * kr;
  const top = main.y - ref.y * kr;
  return {
    left: `${(left / main.w) * 100}%`,
    top: `${(top / main.h) * 100}%`,
    width: `${((ref.w * kr) / main.w) * 100}%`,
    height: `${((ref.h * kr) / main.h) * 100}%`,
  };
}

/** Prefetch a neighbour's figure box so Next / Prev lands fitted at once. */
const boxPending = new Set<string>();
function prefetchBox(url: string) {
  if (boxCache.has(url) || boxPending.has(url)) return;
  boxPending.add(url);
  fetch(url)
    .finally(() => boxPending.delete(url))
    .then((r) => (r.ok ? (r.json() as Promise<FigureBox>) : null))
    .then((b) => {
      if (b) boxCache.set(url, b);
    })
    .catch(() => {});
}

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}
/** How far each floating corner reaches in from its two edges. */
interface Corners {
  tl: { w: number; h: number };
  tr: { w: number; h: number };
  bl: { w: number; h: number };
  br: { w: number; h: number };
}
const NO_CORNERS: Corners = { tl: { w: 0, h: 0 }, tr: { w: 0, h: 0 }, bl: { w: 0, h: 0 }, br: { w: 0, h: 0 } };
const EDGE = 8; // calm space between the figure and the screen edge or a corner

/**
 * The "Fit" rect of the image: the largest size at which the PERSON (figure
 * box) is fully visible, centred, and clear of the four control corners. A
 * corner only costs height when the figure would reach under it, so a narrow
 * figure on a wide screen gets the full height. Bigger is never valid when
 * smaller isn't, so a binary search finds the size.
 */
function fitRect(box: FigureBox, sw: number, sh: number, c: Corners): Rect {
  const margins = (k: number) => {
    const half = (box.bw * k) / 2;
    const x0 = sw / 2 - half;
    const x1 = sw / 2 + half;
    const under = (w: number, left: boolean) => (left ? x0 < w + EDGE : x1 > sw - w - EDGE);
    const top = Math.max(
      EDGE,
      under(c.tl.w, true) ? c.tl.h + EDGE : 0,
      under(c.tr.w, false) ? c.tr.h + EDGE : 0,
    );
    const bottom = Math.max(
      EDGE,
      under(c.bl.w, true) ? c.bl.h + EDGE : 0,
      under(c.br.w, false) ? c.br.h + EDGE : 0,
    );
    return { top, bottom, fits: x0 >= EDGE && box.bh * k <= sh - top - bottom };
  };
  let lo = 0;
  let hi = Math.max(0, (sh - 2 * EDGE) / Math.max(1, box.bh));
  if (!margins(hi).fits) {
    for (let i = 0; i < 32; i++) {
      const mid = (lo + hi) / 2;
      if (margins(mid).fits) lo = mid;
      else hi = mid;
    }
    hi = lo;
  }
  const k = hi;
  const m = margins(k);
  const fh = box.bh * k;
  const figTop = m.top + (sh - m.top - m.bottom - fh) / 2;
  return {
    x: sw / 2 - (box.x + box.bw / 2) * k,
    y: figTop - box.y * k,
    w: box.w * k,
    h: box.h * k,
  };
}

interface OverlayProps {
  ref: GalleryItem | null;
  show: boolean;
  opacity: number;
  manual: boolean;
  onShow: (v: boolean) => void;
  onOpacity: (v: number) => void;
  onSetCurrent: () => void;
  onAuto: () => void;
}

interface View {
  s: number;
  x: number;
  y: number;
}
const MAX_SCALE = 15;
const clampScale = (s: number) => Math.min(MAX_SCALE, Math.max(1, s));

function Lightbox({
  item,
  label,
  preload,
  boxPreload,
  position,
  bg,
  selected,
  onToggle,
  onPrev,
  onNext,
  onClose,
  overlay,
  scale,
  width,
  defaultScale,
  onScale,
}: {
  overlay: OverlayProps;
  /** display scale of THIS image, anchored at the feet (1 = as drawn) */
  scale: number;
  /** extra horizontal-only factor from BASE_FIT (1 = none) */
  width: number;
  /** BASE_FIT default for this image (1 = none); the reset returns here */
  defaultScale: number;
  /** a number sets this image's scale; null goes back to the default */
  onScale: (v: number | null) => void;
  item: GalleryItem;
  /** display name from the final selection, or null */
  label: string | null;
  /** full-size URLs of the previous / next image, newline-separated */
  preload: string;
  /** figure-box URLs of the previous / next image, newline-separated */
  boxPreload: string;
  /** e.g. "3 / 12" among the images shown, or null */
  position: string | null;
  bg: Bg;
  selected: boolean;
  onToggle: () => void;
  onPrev: () => void;
  onNext: () => void;
  onClose: () => void;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const tlRef = useRef<HTMLDivElement>(null);
  const trRef = useRef<HTMLDivElement>(null);
  const blRef = useRef<HTMLDivElement>(null);
  const brRef = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState({ w: 0, h: 0 });
  const [corners, setCorners] = useState<Corners>(NO_CORNERS);
  // measure the stage and how far each floating corner reaches in
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () => {
      const s = el.getBoundingClientRect();
      const size = (n: HTMLElement | null, right: boolean, bottom: boolean) => {
        if (!n) return { w: 0, h: 0 };
        const r = n.getBoundingClientRect();
        return { w: right ? s.right - r.left : r.right - s.left, h: bottom ? s.bottom - r.top : r.bottom - s.top };
      };
      setStage({ w: s.width, h: s.height });
      setCorners({
        tl: size(tlRef.current, false, false),
        tr: size(trRef.current, true, false),
        bl: size(blRef.current, false, true),
        br: size(brRef.current, true, true),
      });
    };
    const ro = new ResizeObserver(measure);
    for (const n of [el, tlRef.current, trRef.current, blRef.current, brRef.current]) if (n) ro.observe(n);
    return () => ro.disconnect();
  }, []);
  const [mainBox, refBox] = useFigureBoxes([item, overlay.ref], true);
  const refStyle = overlay.show && overlay.ref && mainBox && refBox ? refPlacement(mainBox, refBox) : null;
  // Fit rect: the whole person, full height, clear of the corners. Until the
  // figure box arrives, the image is contained in the band between the top
  // and bottom corners, which can never sit under a control either.
  const base: Rect =
    mainBox && stage.w > 0
      ? fitRect(mainBox, stage.w, stage.h, corners)
      : (() => {
          const top = Math.max(corners.tl.h, corners.tr.h) + EDGE;
          const bottom = Math.max(corners.bl.h, corners.br.h) + EDGE;
          return { x: 0, y: top, w: stage.w, h: Math.max(0, stage.h - top - bottom) };
        })();
  const [view, setView] = useState<View>({ s: 1, x: 0, y: 0 });
  const viewRef = useRef(view);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<{ s: number; x: number; y: number; d: number; mx: number; my: number } | null>(null);
  const lastTap = useRef({ t: 0, x: 0, y: 0 });
  const moved = useRef(false);

  const apply = useCallback((v: View) => {
    const next = v.s <= 1.001 ? { s: 1, x: 0, y: 0 } : v;
    viewRef.current = next;
    setView(next);
  }, []);

  // warm the neighbours' full-size files and figure boxes so Next / Prev swap
  // without a wait or a re-fit jump
  useEffect(() => {
    for (const url of preload.split('\n')) if (url) new Image().src = url;
  }, [preload]);
  useEffect(() => {
    for (const url of boxPreload.split('\n')) if (url) prefetchBox(url);
  }, [boxPreload]);

  const prev = onPrev;
  const next = onNext;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft') prev();
      else if (e.key === 'ArrowRight') next();
    };
    window.addEventListener('keydown', onKey);
    const html = document.documentElement;
    const before = html.style.overflow;
    html.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      html.style.overflow = before;
    };
  }, [onClose, prev, next]);

  const local = (e: { clientX: number; clientY: number }) => {
    const r = stageRef.current?.getBoundingClientRect();
    return { x: e.clientX - (r?.left ?? 0), y: e.clientY - (r?.top ?? 0) };
  };

  /** zoom to scale `s`, keeping stage point (px, py) still */
  const zoomAt = (s: number, px: number, py: number, from: View = viewRef.current) => {
    const ns = clampScale(s);
    const lx = (px - from.x) / from.s;
    const ly = (py - from.y) / from.s;
    apply({ s: ns, x: px - lx * ns, y: py - ly * ns });
  };

  const startGesture = () => {
    const pts = [...pointers.current.values()];
    const v = viewRef.current;
    if (pts.length >= 2) {
      const [a, b] = pts;
      gesture.current = {
        s: v.s,
        x: v.x,
        y: v.y,
        d: Math.hypot(a.x - b.x, a.y - b.y) || 1,
        mx: (a.x + b.x) / 2,
        my: (a.y + b.y) / 2,
      };
    } else if (pts.length === 1) {
      gesture.current = { s: v.s, x: v.x, y: v.y, d: 1, mx: pts[0].x, my: pts[0].y };
    } else {
      gesture.current = null;
    }
  };

  const onPointerDown = (e: React.PointerEvent) => {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, local(e));
    if (pointers.current.size === 1) moved.current = false;
    startGesture();
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, local(e));
    const g = gesture.current;
    if (!g) return;
    const pts = [...pointers.current.values()];
    if (pts.length >= 2) {
      const [a, b] = pts;
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2;
      const ns = clampScale((g.s * d) / g.d);
      const lx = (g.mx - g.x) / g.s;
      const ly = (g.my - g.y) / g.s;
      moved.current = true;
      apply({ s: ns, x: mx - lx * ns, y: my - ly * ns });
    } else if (pts.length === 1) {
      const dx = pts[0].x - g.mx;
      const dy = pts[0].y - g.my;
      if (Math.abs(dx) + Math.abs(dy) > 6) moved.current = true;
      if (g.s > 1) apply({ s: g.s, x: g.x + dx, y: g.y + dy });
    }
  };

  const onPointerUp = (e: React.PointerEvent) => {
    const p = local(e);
    const wasSingle = pointers.current.size === 1;
    const g = gesture.current;
    pointers.current.delete(e.pointerId);
    startGesture();
    if (!wasSingle) return;
    // swipe left / right to change image when not zoomed
    if (g && viewRef.current.s === 1 && moved.current) {
      const dx = p.x - g.mx;
      const dy = p.y - g.my;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        if (dx < 0) next();
        else prev();
      }
      return;
    }
    if (moved.current) return;
    // double tap toggles 1x <-> 3x at the tap point
    const now = performance.now();
    const lt = lastTap.current;
    if (now - lt.t < 320 && Math.hypot(p.x - lt.x, p.y - lt.y) < 30) {
      if (viewRef.current.s > 1) apply({ s: 1, x: 0, y: 0 });
      else zoomAt(3, p.x, p.y);
      lastTap.current = { t: 0, x: 0, y: 0 };
    } else {
      lastTap.current = { t: now, x: p.x, y: p.y };
    }
  };

  // The wheel (and trackpad pinch) zooms smoothly toward the stage CENTRE in small
  // steps. The viewer still opens fitted. Non-passive so the page behind
  // never scrolls. The reference overlay sits in the same layer, so it zooms
  // and pans with the image.
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? el.clientHeight : 1;
      const dy = Math.max(-120, Math.min(120, e.deltaY * unit));
      const r = el.getBoundingClientRect();
      const v = viewRef.current;
      const ns = clampScale(v.s * Math.exp(-dy * (e.ctrlKey ? 0.01 : 0.0015)));
      const px = r.width / 2;
      const py = r.height / 2;
      const lx = (px - v.x) / v.s;
      const ly = (py - v.y) / v.s;
      apply({ s: ns, x: px - lx * ns, y: py - ly * ns });
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [apply]);

  const zoomButton = (factor: number) => {
    const r = stageRef.current?.getBoundingClientRect();
    zoomAt(viewRef.current.s * factor, (r?.width ?? 0) / 2, (r?.height ?? 0) / 2);
  };

  const layerStyle = {
    left: `${view.x + base.x * view.s}px`,
    top: `${view.y + base.y * view.s}px`,
    width: `${base.w * view.s}px`,
    height: `${base.h * view.s}px`,
  };
  const pct = Math.round(view.s * 100);
  // Scale: display only, anchored at the feet (figure bottom centre) so the
  // feet stay on the reference's feet while the figure shrinks or grows.
  const scalePct = Math.round(scale * 100);
  const scaleStyle =
    scale === 1 && width === 1
      ? undefined
      : {
          transform: `scale(${scale * width}, ${scale})`,
          transformOrigin: mainBox
            ? `${((mainBox.x + mainBox.bw / 2) / mainBox.w) * 100}% ${((mainBox.y + mainBox.bh) / mainBox.h) * 100}%`
            : '50% 100%',
        };
  const refLabel = overlay.ref
    ? `${overlay.ref.n ? `${pad(overlay.ref.n)} ` : ''}${overlay.ref.name}${overlay.manual ? ' (set by hand)' : ' (auto)'}`
    : 'none';
  const isRef = overlay.manual && overlay.ref?.id === item.id;
  const ICON = { size: 20, strokeWidth: 1.5, 'aria-hidden': true } as const;

  return (
    <div className="ag-lb" role="dialog" aria-modal="true" aria-label={`${pad(item.n)} ${label ?? item.name}`}>
      {/* The stage fills the whole screen. Controls float in the four corners
          and the Fit rect keeps the person clear of them (see fitRect). */}
      <div
        ref={stageRef}
        className={`ag-lb__stage ag-bg--${bg}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        {/* Zoom by layout size, not a CSS scale transform: the browser then
            draws the full-res source at the real on-screen size, so it stays
            sharp up to 1500%. The view (zoom + pan) is kept when you move to
            the next / previous image; only Fit resets it. */}
        <div className="ag-lb__layer" style={layerStyle}>
          {/* thumb first (already cached) so the wait never shows an empty box */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="ag-lb__img ag-lb__img--thumb"
            src={src(item, 640)}
            alt=""
            draggable={false}
            style={scaleStyle}
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            key={item.id}
            style={scaleStyle}
            className="ag-lb__img"
            src={src(item)}
            alt={item.name}
            draggable={false}
            decoding="async"
          />
          {overlay.ref && refStyle && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              className="ag-lb__ref"
              src={src(overlay.ref)}
              alt=""
              draggable={false}
              style={{ ...refStyle, opacity: overlay.opacity }}
            />
          )}
        </div>
      </div>

      {/* top left: name, counter, reference picker */}
      <div ref={tlRef} className="ag-lb__corner ag-lb__tl">
        <p className="ag-lb__title">
          <span className="ag-num">{pad(item.n)}</span>
          <span className={`ag-lb__name${label ? ' ag-lb__name--final' : ''}`}>{label ?? item.name}</span>
        </p>
        <p className="ag-lb__meta">
          {label && <span className="ag-lb__file">{item.name}</span>}
          {position && <span className="ag-lb__pos">{position}</span>}
          {view.s > 1 && <span className="ag-lb__zoomval">{pct}%</span>}
        </p>
        <div className="ag-lb__refpick">
          <button type="button" className="ag-btn" onClick={overlay.onSetCurrent} disabled={isRef}>
            {isRef ? 'Is the reference' : 'Set as reference'}
          </button>
          {overlay.manual && (
            <button type="button" className="ag-linkbtn" onClick={overlay.onAuto}>
              Use auto
            </button>
          )}
        </div>
      </div>

      {/* top right: zoom, select, close */}
      <div ref={trRef} className="ag-lb__corner ag-lb__tr">
        <div className="ag-lb__group ag-lb__group--zoom">
          <button type="button" className="ag-icon-btn" onClick={() => zoomButton(1 / 1.6)} aria-label="Zoom out" title="Zoom out">
            <ZoomOut {...ICON} />
          </button>
          <button
            type="button"
            className="ag-icon-btn ag-lb__fit"
            onClick={() => apply({ s: 1, x: 0, y: 0 })}
            aria-label={view.s > 1 ? `Fit to screen (now ${pct}%)` : 'Fit to screen'}
            title="Fit to screen (or double-click the image)"
            aria-pressed={view.s === 1}
          >
            <Scan {...ICON} />
          </button>
          <button type="button" className="ag-icon-btn" onClick={() => zoomButton(1.6)} aria-label="Zoom in" title="Zoom in">
            <ZoomIn {...ICON} />
          </button>
        </div>
        <div className="ag-lb__group ag-lb__group--sel">
          <button type="button" className="ag-btn ag-lb__select" aria-pressed={selected} onClick={onToggle}>
            <Tick on={selected} />
            <span className="ag-lb__select-text">{selected ? 'Selected' : 'Select'}</span>
          </button>
          <button type="button" className="ag-icon-btn" onClick={onClose} aria-label="Close">
            <X {...ICON} />
          </button>
        </div>
      </div>

      {/* bottom left: this image's scale line above its reset, then the
          reference opacity line above the show / hide eye */}
      <div ref={blRef} className="ag-lb__corner ag-lb__bl">
        <div className="ag-lb__col">
          <span className="ag-lb__opacity-val" aria-hidden="true">
            {scalePct}%
          </span>
          <input
            className="ag-lb__opacity ag-lb__scale"
            type="range"
            min={SCALE_MIN * 100}
            max={SCALE_MAX * 100}
            step={1}
            value={scalePct}
            onChange={(e) => onScale(clampImgScale(Number(e.target.value) / 100))}
            aria-label="Scale this image (from the feet)"
            aria-valuetext={`${scalePct}%`}
            title="Scale this image, anchored at the feet (display only, saved per image)"
          />
          <button
            type="button"
            className="ag-icon-btn ag-lb__scale-reset"
            onClick={() => onScale(null)}
            aria-pressed={scale !== defaultScale}
            aria-label={
              scale === defaultScale
                ? `Scale is the default ${Math.round(defaultScale * 100)}%`
                : `Reset scale to ${Math.round(defaultScale * 100)}% (now ${scalePct}%)`
            }
            title={`Reset scale to ${Math.round(defaultScale * 100)}%${width !== 1 ? ` (width ${Math.round(width * 100)}% is built in for this image)` : ''}`}
          >
            <Scaling {...ICON} />
          </button>
        </div>
        <div className="ag-lb__col">
        <span className="ag-lb__opacity-val" aria-hidden="true">
          {Math.round(overlay.opacity * 100)}%
        </span>
        <input
          className="ag-lb__opacity"
          type="range"
          min={0}
          max={100}
          value={Math.round(overlay.opacity * 100)}
          onChange={(e) => overlay.onOpacity(Number(e.target.value) / 100)}
          disabled={!overlay.show || !overlay.ref}
          aria-label="Reference opacity"
          aria-valuetext={`${Math.round(overlay.opacity * 100)}%`}
        />
        <button
          type="button"
          className="ag-icon-btn ag-lb__eye"
          aria-pressed={overlay.show}
          onClick={() => overlay.onShow(!overlay.show)}
          disabled={!overlay.ref}
          aria-label={overlay.show ? 'Hide reference' : 'Show reference'}
          title={`${overlay.show ? 'Hide' : 'Show'} reference: ${refLabel}`}
        >
          {overlay.show ? <Eye {...ICON} /> : <EyeOff {...ICON} />}
        </button>
        </div>
      </div>

      {/* bottom right: previous / next */}
      <div ref={brRef} className="ag-lb__corner ag-lb__br">
        <button type="button" className="ag-btn ag-lb__nav" onClick={prev} aria-label="Previous image">
          <ChevronLeft {...ICON} />
          Prev
        </button>
        <button type="button" className="ag-btn ag-lb__nav" onClick={next} aria-label="Next image">
          Next
          <ChevronRight {...ICON} />
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------- gallery -- */

type Filter = 'all' | 'casual' | 'formal' | 'bald';
type Match = 'all' | 'match' | 'other';
type Parts = 'all' | 'hide' | 'only';
type SelView = 'all' | 'show' | 'hide';

const FILTER_LABEL: Record<Filter, string> = { all: 'All', casual: 'Casual', formal: 'Formal', bald: 'Bald' };

/** Mustache filter, in menu order (tags: MUSTACHE MAP in manifest.ts). Images
    with no face (clothes, hair, eyewear...) only show under All. */
type MustacheFilter = 'all' | MustacheStyle;
const MUSTACHE_LABEL: Record<MustacheFilter, string> = {
  all: 'All',
  none: 'No mustache',
  curled: 'Curled handlebar (original art)',
  'kit-original': 'Original (kit layer)',
  medium: 'Medium',
  'medium-v2': 'Medium v2 (mouth corners)',
  'medium-v3': 'Medium v3 (trimmed)',
  short: 'Short',
};
const MUSTACHE_IDS = Object.keys(MUSTACHE_LABEL) as MustacheFilter[];

function Gallery({
  groups,
  refs,
  bg,
  final,
  finalOn,
  onFinalOff,
  baseFit,
}: {
  groups: GalleryGroup[];
  refs: Props['refs'];
  bg: Bg;
  /** boss's final picks, in order, with their display names */
  final: FinalPick[];
  /** Final selection on: show only `final`; the other filters are paused */
  finalOn: boolean;
  onFinalOff: () => void;
  baseFit: Record<string, BaseFit>;
}) {
  // one grid, numbered in the original order; no section headings
  // KEEP images first, then the Archive (each in gallery-number order)
  const all = useMemo(() => {
    const items = groups.flatMap((g) => g.items);
    return [...items.filter((it) => !it.archived), ...items.filter((it) => it.archived)];
  }, [groups]);
  const archivedTotal = useMemo(() => all.filter((it) => it.archived).length, [all]);
  const [filter, setFilter] = usePersisted<Filter>('filter', 'all', oneOf('all', 'casual', 'formal', 'bald'));
  const [match, setMatch] = usePersisted<Match>('match', 'all', oneOf('all', 'match', 'other'));
  const [parts, setParts] = usePersisted<Parts>('parts', 'all', oneOf('all', 'hide', 'only'));
  const [mustache, setMustache] = usePersisted<MustacheFilter>('mustache', 'all', oneOf(...MUSTACHE_IDS));
  // Show selected / Hide selected: one setting, so they can't both be on
  const [selView, setSelView] = usePersisted<SelView>('sel-view', 'all', oneOf('all', 'show', 'hide'));
  const [selected, setSelected] = useSelection();
  const [undo, setUndo] = useState<string[] | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [showRef, setShowRef] = usePersisted<boolean>('ref-show', false, isBool);
  const [refOpacityRaw, setRefOpacity] = usePersisted<number>('ref-opacity', 1, isNum);
  const refOpacity = Math.min(1, Math.max(0, refOpacityRaw));
  const [manualRefId, setManualRefId] = usePersisted<string | null>('ref-manual', null, isStrOrNull);
  const [scales, setScales] = usePersisted<Record<string, number>>('scale', NO_SCALES, isNumRecord);
  const [archiveOpen, setArchiveOpen] = usePersisted<boolean>('archive-open', false, isBool);
  const close = useCallback(() => setOpenId(null), []);

  const base = useCallback(
    (it: GalleryItem) =>
      (parts === 'all' || (parts === 'hide' ? !it.part : it.part)) &&
      (selView === 'all' || (selView === 'show' ? selected.has(it.id) : !selected.has(it.id))) &&
      (!it.archived || archiveOpen),
    [parts, selView, selected, archiveOpen],
  );
  const outfitOk = useCallback(
    (it: GalleryItem) => {
      if (filter === 'all') return true;
      if (it.tag !== filter) return false;
      if ((filter === 'casual' || filter === 'formal') && match !== 'all') return match === 'match' ? it.match : !it.match;
      return true;
    },
    [filter, match],
  );
  const mustacheOk = useCallback(
    (it: GalleryItem) => mustache === 'all' || it.mustache === mustache,
    [mustache],
  );
  const shows = useCallback(
    (it: GalleryItem) => base(it) && outfitOk(it) && mustacheOk(it),
    [base, outfitOk, mustacheOk],
  );
  const visible = useMemo(
    () => (finalOn ? final.map((f) => f.item) : all.filter(shows)),
    [finalOn, final, all, shows],
  );
  const mainItems = finalOn ? visible : visible.filter((it) => !it.archived);
  const archItems = finalOn ? [] : visible.filter((it) => it.archived);
  const labelOf = useMemo(() => new Map(final.map((f) => [f.item.id, f.label])), [final]);

  const toggle = useCallback(
    (id: string) => {
      const next = new Set(selected);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      setSelected([...next]);
    },
    [selected, setSelected],
  );

  // "Clear selection" offers an undo for a few seconds
  useEffect(() => {
    if (!undo) return;
    const t = window.setTimeout(() => setUndo(null), 6000);
    return () => window.clearTimeout(t);
  }, [undo]);
  const clear = () => {
    setUndo([...selected]);
    setSelected([]);
  };

  /** step through the images currently shown, from the open one (which may
      itself have just dropped out of view, e.g. unticked in Selected only) */
  const step = useCallback(
    (from: string, dir: 1 | -1): GalleryItem | null => {
      if (visible.length === 0) return null;
      if (finalOn) {
        // the final list has its own order, not the gallery numbering
        const i = visible.findIndex((x) => x.id === from);
        if (i < 0) return visible[0];
        const it = visible[(i + dir + visible.length) % visible.length];
        return it.id === from ? null : it;
      }
      const start = all.findIndex((x) => x.id === from);
      for (let k = 1; k <= all.length; k++) {
        const it = all[(start + dir * k + all.length * k) % all.length];
        if (shows(it) && it.id !== from) return it;
      }
      return null;
    },
    [all, visible, shows, finalOn],
  );

  const openItem = openId ? all.find((x) => x.id === openId) : undefined;
  const openIndex = openItem ? visible.findIndex((x) => x.id === openItem.id) : -1;
  const prevItem = openItem ? step(openItem.id, -1) : null;
  const nextItem = openItem ? step(openItem.id, 1) : null;
  const neighbours = [prevItem, nextItem].filter((x): x is GalleryItem => !!x);
  const preload = neighbours.map((x) => src(x)).join('\n');
  const boxPreload = neighbours.map(boxUrl).join('\n');

  /* Reference: set by hand wins; otherwise Casual -> the Hawaiian original,
     Formal and Bald -> the black leather coat original, and All -> by the
     open image's own tag (casual -> Hawaiian, anything else -> the coat). */
  const autoRef =
    filter === 'casual' || (filter === 'all' && openItem?.tag === 'casual') ? refs.casual : refs.formal;
  const manualRef = manualRefId
    ? (all.find((x) => x.id === manualRefId) ?? [refs.casual, refs.formal].find((x) => x?.id === manualRefId) ?? null)
    : null;
  const refItem = manualRef ?? autoRef;

  // Each control's counts apply every OTHER filter, so a number always says
  // how many images that option would show right now.
  const counts = useMemo(() => {
    const c: Record<Filter, number> = { all: 0, casual: 0, formal: 0, bald: 0 };
    for (const it of all) {
      if (!base(it) || !mustacheOk(it)) continue;
      c.all += 1;
      if (it.tag) c[it.tag] += 1;
    }
    return c;
  }, [all, base, mustacheOk]);
  const mustacheCounts = useMemo(() => {
    const c = Object.fromEntries(MUSTACHE_IDS.map((id) => [id, 0])) as Record<MustacheFilter, number>;
    for (const it of all) {
      if (!base(it) || !outfitOk(it)) continue;
      c.all += 1;
      if (it.mustache) c[it.mustache] += 1;
    }
    return c;
  }, [all, base, outfitOk]);
  const nSel = all.filter((it) => selected.has(it.id)).length;
  const hasMatch = filter === 'casual' || filter === 'formal';

  const renderTile = (it: GalleryItem) => {
    const on = selected.has(it.id);
    return (
      <li key={it.id} className={`ag-cell${on ? ' is-selected' : ''}`}>
        <button type="button" className="ag-tile" onClick={() => setOpenId(it.id)}>
          <span className={`ag-tile__img ag-bg--${bg}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src(it, 320)}
              srcSet={`${src(it, 320)} 320w, ${src(it, 640)} 640w`}
              sizes="(max-width: 768px) 45vw, 220px"
              alt=""
              loading="lazy"
              decoding="async"
            />
          </span>
          <span className="ag-tile__cap">
            <span className="ag-num">{pad(it.n)}</span>
            <span className={`ag-tile__name${labelOf.has(it.id) ? ' ag-tile__name--final' : ''}`} title={it.name}>
              {labelOf.get(it.id) ?? it.label ?? it.name}
            </span>
          </span>
          {(labelOf.has(it.id) || it.label) && <span className="ag-tile__file">{it.name}</span>}
          {it.also.length > 0 && (
            <span className="ag-tile__also" title={it.also.join('\n')}>
              Also at: {it.also.join(', ')}
            </span>
          )}
          {it.liveUse && <span className="ag-tile__file">Live site still loads this kit layer</span>}
        </button>
        <button
          type="button"
          className="ag-tick"
          aria-pressed={on}
          aria-label={`Select ${pad(it.n)} ${it.name}`}
          onClick={() => toggle(it.id)}
        >
          <Tick on={on} />
        </button>
      </li>
    );
  };

  return (
    <div className="ag-gallery">
      {finalOn ? (
        <div className="ag-filters ag-filters--final" role="status">
          <p className="ag-selcount">
            Final selection · {visible.length} images in pick order. The other filters are paused.
          </p>
          <button type="button" className="ag-btn" onClick={onFinalOff}>
            Show all filters
          </button>
        </div>
      ) : (
      <div className="ag-filters" role="toolbar" aria-label="Filters">
        <Segmented
          label="Filter"
          value={filter}
          options={(['all', 'casual', 'formal', 'bald'] as Filter[]).map((f) => ({
            id: f,
            label: `${FILTER_LABEL[f]} ${counts[f]}`,
          }))}
          onChange={setFilter}
        />
        <label className="ag-filter-select">
          <span className="ag-field__label">Mustache</span>
          <select
            className="ag-select"
            value={mustache}
            onChange={(e) => setMustache(e.target.value as MustacheFilter)}
          >
            {MUSTACHE_IDS.map((id) => (
              <option key={id} value={id}>
                {`${MUSTACHE_LABEL[id]} · ${mustacheCounts[id]}`}
              </option>
            ))}
          </select>
        </label>
        {hasMatch && (
          <Segmented
            label={`${FILTER_LABEL[filter]} outfit`}
            value={match}
            options={[
              { id: 'all', label: 'All' },
              { id: 'match', label: 'Matching' },
              { id: 'other', label: 'Not matching' },
            ]}
            onChange={setMatch}
          />
        )}
        <Segmented
          label="Separate parts"
          value={parts}
          options={[
            { id: 'all', label: 'Show everything' },
            { id: 'hide', label: 'Hide separate parts' },
            { id: 'only', label: 'Show only separate parts' },
          ]}
          onChange={setParts}
        />
        <label className="ag-check">
          <input
            type="checkbox"
            checked={selView === 'show'}
            onChange={(e) => setSelView(e.target.checked ? 'show' : 'all')}
          />
          <span>Show selected</span>
        </label>
        <label className="ag-check">
          <input
            type="checkbox"
            checked={selView === 'hide'}
            onChange={(e) => setSelView(e.target.checked ? 'hide' : 'all')}
          />
          <span>Hide selected</span>
        </label>
        <p className="ag-selcount" aria-live="polite">
          {visible.length} shown · {nSel} selected
        </p>
        {undo ? (
          <button
            type="button"
            className="ag-btn"
            onClick={() => {
              setSelected(undo);
              setUndo(null);
            }}
          >
            Undo clear
          </button>
        ) : (
          <button type="button" className="ag-btn" onClick={clear} disabled={nSel === 0}>
            Clear selection
          </button>
        )}
      </div>
      )}

      {mainItems.length === 0 ? (
        <div className="ag-none">
          <p className="ag-empty">
            {selView === 'show' && nSel === 0
              ? 'Nothing is selected yet. Tick the circle on any image to select it.'
              : 'No images match these filters.'}
          </p>
          {selView !== 'all' && (
            <button type="button" className="ag-btn" onClick={() => setSelView('all')}>
              Show all images
            </button>
          )}
        </div>
      ) : (
        <ul className="ag-grid">{mainItems.map(renderTile)}</ul>
      )}
      {!finalOn && archivedTotal > 0 && (
        <section className="ag-archive" aria-label="Archive">
          <button
            type="button"
            className="ag-btn ag-archive__toggle"
            aria-expanded={archiveOpen}
            onClick={() => setArchiveOpen(!archiveOpen)}
          >
            {archiveOpen ? 'Hide archive' : 'Show archive'} · {archivedTotal} images
          </button>
          <p className="ag-archive__note">
            Old test images. They may be deleted at any time, so never use them on the site. Tiles marked
            &ldquo;Live site&rdquo; are kit layers the site still loads; they stay in place until they are replaced.
          </p>
          {archiveOpen &&
            (archItems.length > 0 ? (
              <ul className="ag-grid">{archItems.map(renderTile)}</ul>
            ) : (
              <p className="ag-empty">No archived images match these filters.</p>
            ))}
        </section>
      )}
      {openItem && (
        <Lightbox
          item={openItem}
          label={labelOf.get(openItem.id) ?? null}
          preload={preload}
          boxPreload={boxPreload}
          position={openIndex >= 0 ? `${openIndex + 1} / ${visible.length}` : null}
          bg={bg}
          selected={selected.has(openItem.id)}
          onToggle={() => toggle(openItem.id)}
          onPrev={() => prevItem && setOpenId(prevItem.id)}
          onNext={() => nextItem && setOpenId(nextItem.id)}
          onClose={close}
          scale={clampImgScale(scales[openItem.id] ?? (baseFit[openItem.id] ?? NO_FIT).scale)}
          width={(baseFit[openItem.id] ?? NO_FIT).width}
          defaultScale={(baseFit[openItem.id] ?? NO_FIT).scale}
          onScale={(v) => {
            // a saved value overrides the BASE_FIT default; reset drops it
            const next = { ...scales };
            if (v === null || v === (baseFit[openItem.id] ?? NO_FIT).scale) delete next[openItem.id];
            else next[openItem.id] = v;
            setScales(next);
          }}
          overlay={{
            ref: refItem,
            show: showRef,
            opacity: refOpacity,
            manual: !!manualRef,
            onShow: setShowRef,
            onOpacity: setRefOpacity,
            // the transparent copy whenever anchor-source would be picked
            onSetCurrent: () =>
              setManualRefId(
                openItem.id === 'hawaiian/anchor-source.png' && refs.casual ? refs.casual.id : openItem.id,
              ),
            onAuto: () => setManualRefId(null),
          }}
        />
      )}
    </div>
  );
}

/* --------------------------------------------------------------- mixer -- */

const NONE = '';
const ZOOMS = [1, 2, 3, 4];
const SEAM = 46.7;

function Mixer({
  mixerGroups,
  mixerLayers,
  blink,
  labels,
  defaults,
  bg,
}: Omit<Props, 'groups' | 'refs'> & { bg: Bg }) {
  const firstOr = (g: MixerGroupId, want: string) => {
    const list = mixerLayers[g];
    return list.some((l) => l.id === want) ? want : (list[0]?.id ?? NONE);
  };
  // stored picks win when they still name a layer (or "None" where allowed)
  const [stored, setStored] = usePersisted<Record<string, string>>('mixer-pick', {}, isStrRecord);
  const pick = {} as Record<MixerGroupId, string>;
  for (const g of mixerGroups) {
    const want = stored[g.id];
    const ok =
      want !== undefined && ((want === NONE && g.allowEmpty) || mixerLayers[g.id].some((l) => l.id === want));
    pick[g.id] = ok ? want : firstOr(g.id, defaults[g.id]);
  }
  const setPick = (update: (p: Record<MixerGroupId, string>) => Record<MixerGroupId, string>) =>
    setStored(update(pick));
  const [storedTopB, setTopB] = usePersisted<string>('mixer-top-b', '', isStr);
  const topB = mixerLayers.top.some((l) => l.id === storedTopB) ? storedTopB : firstOr('top', defaults.topB);
  const [split, setSplit] = usePersisted<boolean>('mixer-split', false, isBool);
  const [seamLine, setSeamLine] = usePersisted<boolean>('mixer-seam', false, isBool);
  const [eyesClosed, setEyesClosed] = usePersisted<boolean>('mixer-eyes-closed', false, isBool);
  const [zoomRaw, setZoom] = usePersisted<number>('mixer-zoom', 1, isNum);
  const zoom = ZOOMS.includes(zoomRaw) ? zoomRaw : 1;
  const stageRef = useRef<HTMLDivElement>(null);

  // keep the face in view when zooming: centre horizontally, head at the top
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
    el.scrollTop = zoom === 1 ? 0 : el.scrollHeight * 0.06;
  }, [zoom]);

  const byId = useMemo(() => {
    const m = new Map<string, MixerLayer>();
    for (const list of Object.values(mixerLayers)) for (const l of list) m.set(l.id, l);
    return m;
  }, [mixerLayers]);

  const res: 'x1' | 'x2' = zoom > 1 ? 'x2' : 'x1';

  const stack: { key: string; layer: MixerLayer; z: number; clip?: string }[] = [];
  for (const g of mixerGroups) {
    const id = pick[g.id];
    const layer = id ? byId.get(id) : undefined;
    if (g.id === 'top' && split) {
      const b = byId.get(topB);
      if (layer) stack.push({ key: 'top-a', layer, z: g.z, clip: `inset(0 ${100 - SEAM}% 0 0)` });
      if (b) stack.push({ key: 'top-b', layer: b, z: g.z, clip: `inset(0 0 0 ${SEAM}%)` });
      continue;
    }
    if (layer) stack.push({ key: g.id, layer, z: g.z });
  }
  if (eyesClosed && blink) stack.push({ key: 'blink', layer: blink, z: 22 });
  stack.sort((a, b) => a.z - b.z);

  const optLabel = (id: string) => (labels[id] ? `${id} · ${labels[id]}` : id);

  const select = (
    key: string,
    label: string,
    value: string,
    onChange: (v: string) => void,
    options: MixerLayer[],
    allowEmpty: boolean,
  ) => (
    <div className="ag-field" key={key}>
      <label className="ag-field__label" htmlFor={`ag-${key}`}>
        {label}
      </label>
      <select id={`ag-${key}`} className="ag-select" value={value} onChange={(e) => onChange(e.target.value)}>
        {allowEmpty && <option value={NONE}>None</option>}
        {options.map((o) => (
          <option key={o.id} value={o.id}>
            {optLabel(o.id)}
          </option>
        ))}
      </select>
    </div>
  );

  return (
    <div className="ag-mixer">
      <div className="ag-mixer__figure">
        <div ref={stageRef} className={`ag-mixer__stage ag-bg--${bg}`} data-zoom={zoom}>
          <div className="ag-mixer__canvas" style={{ height: `${zoom * 100}%` }}>
            {stack.map((s) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={s.key}
                className="ag-mixer__layer"
                src={s.layer[res]}
                alt=""
                draggable={false}
                style={{ zIndex: s.z, clipPath: s.clip }}
              />
            ))}
            {split && seamLine && <span className="ag-mixer__seam" style={{ left: `${SEAM}%` }} aria-hidden="true" />}
          </div>
        </div>
        <p className="ag-mixer__stack">
          {stack.map((s) => s.layer.id).join(' + ')}
        </p>
      </div>

      <div className="ag-mixer__controls">
        <div className="ag-field">
          <span className="ag-field__label" id="ag-zoom-l">
            Zoom
          </span>
          <Segmented
            label="Zoom"
            value={String(zoom)}
            options={ZOOMS.map((z) => ({ id: String(z), label: `${z}×` }))}
            onChange={(v) => setZoom(Number(v))}
          />
        </div>

        <div className="ag-toggles">
          <label className="ag-check">
            <input type="checkbox" checked={split} onChange={(e) => setSplit(e.target.checked)} />
            <span>Split view (seam at {SEAM}%)</span>
          </label>
          {split && (
            <label className="ag-check">
              <input type="checkbox" checked={seamLine} onChange={(e) => setSeamLine(e.target.checked)} />
              <span>Show seam line</span>
            </label>
          )}
          <label className="ag-check">
            <input
              type="checkbox"
              checked={eyesClosed}
              disabled={!blink}
              onChange={(e) => setEyesClosed(e.target.checked)}
            />
            <span>Eyes closed</span>
          </label>
        </div>

        <div className="ag-fields">
          {mixerGroups.map((g) => {
            const field = select(
              g.id,
              g.id === 'top' && split ? 'Top A (left)' : g.label,
              pick[g.id],
              (v) => setPick((p) => ({ ...p, [g.id]: v })),
              mixerLayers[g.id],
              g.allowEmpty,
            );
            if (g.id === 'top' && split) {
              return [field, select('top-b', 'Top B (right)', topB, setTopB, mixerLayers.top, false)];
            }
            return field;
          })}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------- overlay test -- */

/** The Gemini P1-v2 cut-outs share one key + crop box, so they stack 1 : 1. */
const OVERLAY_BASES = {
  hands: 'gemini-final/p1a-base-body.png',
  pockets: 'gemini-final/p1a-base-body-pockets.png',
} as const;
type OverlayBase = keyof typeof OVERLAY_BASES;
/** Top layer: the final formal (default) or one of the v3 outfits; all share the formal's crop box. */
const OVERLAY_TOPS = [
  { id: 'gemini-final/p1a-formal-full.png', label: 'Final formal · eyes open' },
  { id: 'gemini-final/p1a-formal-full-eyes-closed.png', label: 'Final formal · eyes closed' },
  { id: 'gemini-outfits/f1-camel-suit.png', label: 'F1 · Camel suit' },
  { id: 'gemini-outfits/f2-trench.png', label: 'F2 · Trench' },
  { id: 'gemini-outfits/f3-military.png', label: 'F3 · Military' },
  { id: 'gemini-outfits/c0-hawaiian.png', label: 'C0 · Hawaiian' },
  { id: 'gemini-outfits/c1-denim.png', label: 'C1 · Denim' },
  { id: 'gemini-outfits/c2-fur-coat.png', label: 'C2 · Fur coat' },
  { id: 'gemini-outfits/c3-cow.png', label: 'C3 · Cow print' },
] as const;
const isOverlayTop = (v: unknown): v is string => OVERLAY_TOPS.some((t) => t.id === v);
/** "covered" / "there" = alpha at least half (soft edge pixels don't count) */
const OVERLAY_ALPHA = 128;
/** diagnostic paint for the leftovers (dev only, not a site colour) */
const LEFTOVER_RGB = [255, 0, 0] as const;

function loadImage(url: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(url));
    img.src = url;
  });
}

function alphaOf(img: HTMLImageElement) {
  const c = document.createElement('canvas');
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(img, 0, 0);
  return ctx.getImageData(0, 0, c.width, c.height);
}

function OverlayTest({ groups, bg }: { groups: GalleryGroup[]; bg: Bg }) {
  const [topId, setTopId] = usePersisted<string>('overlay-top', OVERLAY_TOPS[0].id, isOverlayTop);
  const [baseKey, setBaseKey] = usePersisted<OverlayBase>('overlay-base', 'hands', oneOf('hands', 'pockets'));
  const baseId = OVERLAY_BASES[baseKey];
  const { base, top } = useMemo(() => {
    const all = groups.flatMap((g) => g.items);
    return { base: all.find((it) => it.id === baseId) ?? null, top: all.find((it) => it.id === topId) ?? null };
  }, [groups, topId, baseId]);
  const [opacityRaw, setOpacity] = usePersisted<number>('overlay-opacity', 1, isNum);
  const opacity = Math.min(1, Math.max(0, opacityRaw));
  const [topOn, setTopOn] = usePersisted<boolean>('overlay-top-on', true, isBool);
  const [leftovers, setLeftovers] = usePersisted<boolean>('overlay-leftovers', false, isBool);
  const [zoomRaw, setZoom] = usePersisted<number>('overlay-zoom', 1, isNum);
  const zoom = ZOOMS.includes(zoomRaw) ? zoomRaw : 1;
  const maskRef = useRef<HTMLCanvasElement>(null);
  const [mask, setMask] = useState<{ key: string; count: number; box: [number, number, number, number] | null } | null>(
    null,
  );
  const baseUrl = base ? src(base) : null;
  const topUrl = top ? src(top) : null;
  const maskKey = `${baseUrl}|${topUrl}`;

  // red = a base-body pixel (alpha >= half) the formal does not cover (alpha < half)
  useEffect(() => {
    if (!leftovers || !baseUrl || !topUrl) return;
    let cancelled = false;
    Promise.all([loadImage(baseUrl), loadImage(topUrl)])
      .then(([b, t]) => {
        const canvas = maskRef.current;
        if (cancelled || !canvas) return;
        const bd = alphaOf(b);
        const td = alphaOf(t);
        if (!bd || !td || bd.width !== td.width || bd.height !== td.height) {
          setMask({ key: maskKey, count: -1, box: null });
          return;
        }
        const { width: W, height: H } = bd;
        canvas.width = W;
        canvas.height = H;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        const out = ctx.createImageData(W, H);
        let count = 0;
        let x0 = W, y0 = H, x1 = -1, y1 = -1;
        for (let i = 0; i < W * H; i++) {
          if (bd.data[i * 4 + 3] < OVERLAY_ALPHA || td.data[i * 4 + 3] >= OVERLAY_ALPHA) continue;
          out.data[i * 4] = LEFTOVER_RGB[0];
          out.data[i * 4 + 1] = LEFTOVER_RGB[1];
          out.data[i * 4 + 2] = LEFTOVER_RGB[2];
          out.data[i * 4 + 3] = 255;
          count++;
          const x = i % W, y = (i / W) | 0;
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
        ctx.putImageData(out, 0, 0);
        setMask({ key: maskKey, count, box: count ? [x0, y0, x1, y1] : null });
      })
      .catch(() => {
        if (!cancelled) setMask({ key: maskKey, count: -1, box: null });
      });
    return () => {
      cancelled = true;
    };
  }, [leftovers, baseUrl, topUrl, maskKey]);

  const stageRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
    el.scrollTop = zoom === 1 ? 0 : el.scrollHeight * 0.06;
  }, [zoom]);

  if (!base || !top) {
    return (
      <p className="ag-overlay__note">
        Missing cut-out: {!base && baseId} {!top && topId} (Assests/3D/avatar/gemini/P1-v2/cutout).
      </p>
    );
  }

  const pct = Math.round(opacity * 100);
  const live = mask && mask.key === maskKey ? mask : null;
  const readout = !leftovers
    ? 'Leftovers off'
    : !live
      ? 'Counting leftovers…'
      : live.count < 0
        ? 'Could not compare: the two cut-outs differ in size'
        : live.count === 0
          ? 'No leftovers: the formal covers the whole base body'
          : `${live.count.toLocaleString()} leftover px in red · x ${live.box?.[0]}–${live.box?.[2]}, y ${live.box?.[1]}–${live.box?.[3]} (cut-out px)`;

  return (
    <div className="ag-mixer">
      <div className="ag-mixer__figure">
        <div ref={stageRef} className={`ag-mixer__stage ag-bg--${bg}`} data-zoom={zoom}>
          <div className="ag-mixer__canvas ag-overlay__canvas" style={{ height: `${zoom * 100}%` }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="ag-mixer__layer" src={src(base)} alt="" draggable={false} style={{ zIndex: 1 }} />
            {topOn && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                className="ag-mixer__layer"
                src={src(top)}
                alt=""
                draggable={false}
                style={{ zIndex: 2, opacity }}
              />
            )}
            <canvas
              ref={maskRef}
              className="ag-mixer__layer ag-overlay__mask"
              hidden={!leftovers}
              aria-hidden="true"
              style={{ zIndex: 3 }}
            />
          </div>
        </div>
        <p className="ag-mixer__stack" aria-live="polite">
          {base.name}
          {topOn ? ` + ${top.name} at ${pct}%` : ''} · {readout}
        </p>
      </div>

      <div className="ag-mixer__controls">
        <div className="ag-field">
          <span className="ag-field__label">Zoom</span>
          <Segmented
            label="Zoom"
            value={String(zoom)}
            options={ZOOMS.map((z) => ({ id: String(z), label: `${z}×` }))}
            onChange={(v) => setZoom(Number(v))}
          />
        </div>

        <div className="ag-field">
          <span className="ag-field__label">Base body</span>
          <Segmented
            label="Base body"
            value={baseKey}
            options={[
              { id: 'hands', label: 'Base: hands visible' },
              { id: 'pockets', label: 'Base: pockets' },
            ]}
            onChange={setBaseKey}
          />
        </div>

        <div className="ag-field">
          <label className="ag-field__label" htmlFor="ag-overlay-top">
            Top layer
          </label>
          <select id="ag-overlay-top" className="ag-select" value={topId} onChange={(e) => setTopId(e.target.value)}>
            {OVERLAY_TOPS.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
        </div>

        <div className="ag-toggles">
          <label className="ag-check">
            <input type="checkbox" checked={topOn} onChange={(e) => setTopOn(e.target.checked)} />
            <span>Show top layer</span>
          </label>
          <label className="ag-check">
            <input type="checkbox" checked={leftovers} onChange={(e) => setLeftovers(e.target.checked)} />
            <span>Show leftovers (base body the top layer does not cover)</span>
          </label>
        </div>

        <div className="ag-field">
          <label className="ag-field__label" htmlFor="ag-overlay-opacity">
            Top layer opacity · {pct}%
          </label>
          <input
            id="ag-overlay-opacity"
            className="ag-range"
            type="range"
            min={0}
            max={100}
            step={1}
            value={pct}
            disabled={!topOn}
            onChange={(e) => setOpacity(Number(e.target.value) / 100)}
            aria-valuetext={`${pct}%`}
          />
        </div>

        <p className="ag-overlay__note">
          Base: {base.name}. Top: {top.name}.{' '}
          {baseKey === 'pockets'
            ? 'The pockets base is cut 3 px off the shared crop box so its face sits on the formal’s; its body is a separate generation. Leftovers'
            : 'Same key and crop box, so they stack pixel for pixel. Leftovers'}
          count pixels at least half opaque in the base and less than half opaque in the top layer.
        </p>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- page -- */

export function AvatarGallery(props: Props) {
  const [tab, setTab] = usePersisted<Tab>('tab', 'gallery', oneOf('gallery', 'mixer', 'overlay'));
  const [bg, setBg] = usePersisted<Bg>('bg', 'dark', oneOf('dark', 'checker', 'grey'));
  const [finalOn, setFinalOn] = usePersisted<boolean>('final', false, isBool);
  // the final picks, resolved to gallery items in list order (unknown ids skipped)
  const final = useMemo(() => {
    const byId = new Map(props.groups.flatMap((g) => g.items).map((it) => [it.id, it]));
    return props.finalSelection.flatMap((f) => {
      const item = byId.get(f.file);
      return item ? [{ item, label: f.label }] : [];
    });
  }, [props.groups, props.finalSelection]);
  const total = props.groups.reduce((n, g) => n + g.items.length, 0);
  const hidden = props.groups.reduce((n, g) => n + g.hidden, 0);

  return (
    <div className="ag">
      <header className="ag-head">
        <p className="ag-head__eyebrow">Dev only · not on the live site</p>
        <h1 className="ag-head__title">Avatar gallery</h1>
        <p className="ag-head__lead">
          {total} images ({hidden} exact duplicates hidden), and a mixer for the
          current kit layers.
        </p>
        <div className="ag-head__controls">
          <Segmented
            label="View"
            value={tab}
            options={[
              { id: 'gallery', label: 'Gallery' },
              { id: 'mixer', label: 'Layer mixer' },
              { id: 'overlay', label: 'Overlay test' },
            ]}
            onChange={setTab}
          />
          <Segmented label="Background" value={bg} options={BGS} onChange={setBg} />
          <button
            type="button"
            className="ag-final-toggle"
            aria-pressed={finalOn}
            onClick={() => {
              if (!finalOn) setTab('gallery');
              setFinalOn(!finalOn);
            }}
          >
            Final selection · {final.length}
          </button>
        </div>
      </header>
      {tab === 'gallery' ? (
        <Gallery
          groups={props.groups}
          refs={props.refs}
          bg={bg}
          final={final}
          finalOn={finalOn}
          onFinalOff={() => setFinalOn(false)}
          baseFit={props.baseFit}
        />
      ) : tab === 'mixer' ? (
        <Mixer {...props} bg={bg} />
      ) : (
        <OverlayTest groups={props.groups} bg={bg} />
      )}
    </div>
  );
}
