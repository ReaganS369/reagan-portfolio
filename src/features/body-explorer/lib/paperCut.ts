/** @format */

import { RIG_MARKUP, RIG_POSES, RIG_VARS } from '@/src/features/paper-character/data/activeRig';
import { createRig, REST_FRAME, scopeRigMarkup } from '@/src/features/paper-character/lib/rig';

/**
 * Cuts the paper-cut character into flat paper layers for the 3D body.
 *
 * The rig (the active version, see paper-character/version.ts) is posed in
 * its T-pose in a hidden SVG, then each layer is drawn on its own: the whole
 * figure with every other branch of the rig switched off. Nothing in a layer
 * is masked, cropped through or retouched: each is a complete group of the
 * rig exactly as the build tools drew it, only placed at its own depth.
 *
 * Plain DOM, no three.js: the scene turns the canvases into textures.
 */

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface PaperLayer {
  id: string;
  /** Depth in world units, + toward the viewer. */
  z: number;
  /** Where the layer sits, in rig viewBox units (y down). */
  box: Box;
  canvas: HTMLCanvasElement;
}

export interface PaperFigure {
  layers: PaperLayer[];
  /** Named areas for hit targets and camera framing, in rig viewBox units. */
  areas: Record<string, Box>;
  /** Everything together. */
  bounds: Box;
}

interface LayerSpec {
  id: string;
  /** Rig element id the layer is made of. */
  el: string;
  z: number;
  /** Branches inside `el` that belong to another layer. */
  hide?: string[];
  /** Texture pixels per rig unit, relative to the base density. */
  detail?: number;
}

// Back to front, in the rig's own drawing order. The hands sit a little behind
// their sleeves: in the drawing the cuff overlaps the wrist.
const LAYERS: LayerSpec[] = [
  { id: 'coat-back', el: 'coat-back', z: -0.13 },
  { id: 'legs', el: 'joggers', z: -0.075 },
  { id: 'collar', el: 'joint-collar', z: -0.04 },
  { id: 'neck', el: 'neck', z: -0.025 },
  { id: 'head', el: 'joint-head', z: 0, detail: 2.2 },
  { id: 'chest', el: 'chest', z: 0.035 },
  { id: 'pockets', el: 'pocket-openings', z: 0.05 },
  { id: 'hand-left', el: 'joint-left-wrist', z: 0.06, detail: 1.5 },
  { id: 'hand-right', el: 'joint-right-wrist', z: 0.06, detail: 1.5 },
  { id: 'arm-left', el: 'shoulder-left', z: 0.07, hide: ['joint-left-wrist'] },
  { id: 'arm-right', el: 'shoulder-right', z: 0.07, hide: ['joint-right-wrist'] },
];

/** Extra areas measured for framing (not layers of their own). */
const AREAS: Record<string, string> = { eyes: 'eye-sockets', face: 'face-features' };

export const LAYER_COUNT = LAYERS.length;

const PREFIX = 'bx-';
/** Paper past the measured edge (strokes, antialiasing), in rig units. */
const PAD = 6;
const MAX_SIDE = 2048;
/** The hidden stage: room for the outstretched arms either side. */
const STAGE: Box = { x: -700, y: -100, w: 2300, h: 2000 };

let cached: Promise<PaperFigure> | null = null;

/** Builds the figure once per visit; later calls share the same result. */
export function cutPaperFigure(density: number, onProgress?: (done: number, total: number) => void) {
  cached ??= build(density, onProgress).catch((e) => {
    cached = null;
    throw e;
  });
  return cached;
}

const varValue = (name: string) => RIG_VARS[name] ?? '#000';
const resolveVars = (markup: string) => markup.replace(/var\((--[\w-]+)\)/g, (_, n: string) => varValue(n));

async function build(density: number, onProgress?: (done: number, total: number) => void): Promise<PaperFigure> {
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', `${STAGE.x} ${STAGE.y} ${STAGE.w} ${STAGE.h}`);
  svg.setAttribute('width', String(STAGE.w));
  svg.setAttribute('height', String(STAGE.h));
  svg.setAttribute('aria-hidden', 'true');
  svg.style.cssText = 'position:fixed;left:-99999px;top:0;visibility:hidden;pointer-events:none;contain:strict';
  const host = document.createElementNS(NS, 'g');
  svg.appendChild(host);
  document.body.appendChild(svg);

  try {
    host.innerHTML = scopeRigMarkup(RIG_MARKUP, PREFIX);
    const rig = createRig(host, PREFIX);
    rig.setPose(RIG_POSES['t-pose']);
    rig.draw({ ...REST_FRAME, expression: { pleased: 0.6 } });

    const find = (id: string) => host.querySelector<SVGGraphicsElement>(`[id="${PREFIX}${id}"]`);
    const character = find('character');
    if (!character) throw new Error('The character rig has no #character group.');

    const origin = svg.getBoundingClientRect();
    const measure = (el: Element): Box => {
      const r = el.getBoundingClientRect();
      return { x: r.left - origin.left + STAGE.x - PAD, y: r.top - origin.top + STAGE.y - PAD, w: r.width + PAD * 2, h: r.height + PAD * 2 };
    };

    const serializer = new XMLSerializer();
    const jobs: { spec: LayerSpec; box: Box; markup: string }[] = [];
    const areas: Record<string, Box> = {};

    for (const spec of LAYERS) {
      const el = find(spec.el);
      if (!el) continue;
      // switch off everything that is not on the way to `el`, and its hidden branches
      const off: { el: Element; prev: string | null }[] = [];
      const hide = (node: Element) => {
        off.push({ el: node, prev: node.getAttribute('display') });
        node.setAttribute('display', 'none');
      };
      for (let child: Element = el, parent = el.parentElement; parent && child !== character; child = parent, parent = parent.parentElement) {
        for (const sib of Array.from(parent.children)) if (sib !== child) hide(sib);
      }
      for (const id of spec.hide ?? []) {
        const inner = find(id);
        if (inner) hide(inner);
      }
      const box = measure(el);
      areas[spec.id] = box;
      jobs.push({ spec, box, markup: serializer.serializeToString(host) });
      for (const { el: node, prev } of off.reverse()) {
        if (prev === null) node.removeAttribute('display');
        else node.setAttribute('display', prev);
      }
    }
    for (const [name, id] of Object.entries(AREAS)) {
      const el = find(id);
      if (el) areas[name] = measure(el);
    }

    let done = 0;
    onProgress?.(0, jobs.length);
    const layers = await Promise.all(
      jobs.map(async ({ spec, box, markup }) => {
        const scale = Math.min(density * (spec.detail ?? 1), MAX_SIDE / Math.max(box.w, box.h));
        const pw = Math.max(1, Math.round(box.w * scale));
        const ph = Math.max(1, Math.round(box.h * scale));
        const text =
          `<svg xmlns="${NS}" viewBox="${box.x} ${box.y} ${box.w} ${box.h}" width="${pw}" height="${ph}">` +
          resolveVars(markup) +
          '</svg>';
        const url = URL.createObjectURL(new Blob([text], { type: 'image/svg+xml' }));
        try {
          const img = new Image();
          img.src = url;
          await img.decode();
          const canvas = document.createElement('canvas');
          canvas.width = pw;
          canvas.height = ph;
          canvas.getContext('2d')!.drawImage(img, 0, 0, pw, ph);
          onProgress?.(++done, jobs.length);
          return { id: spec.id, z: spec.z, box, canvas } satisfies PaperLayer;
        } finally {
          URL.revokeObjectURL(url);
        }
      }),
    );

    const x0 = Math.min(...layers.map((l) => l.box.x));
    const y0 = Math.min(...layers.map((l) => l.box.y));
    const x1 = Math.max(...layers.map((l) => l.box.x + l.box.w));
    const y1 = Math.max(...layers.map((l) => l.box.y + l.box.h));
    return { layers, areas, bounds: { x: x0, y: y0, w: x1 - x0, h: y1 - y0 } };
  } finally {
    svg.remove();
  }
}
