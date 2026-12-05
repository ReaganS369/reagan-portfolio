// Draws the paper-cut brain and writes, from one description:
//   career/assets/brain/brain-v1.svg                  (the art)
//   src/features/brain-skills/data/brainRegions.ts    (the same shapes for the site)
// Run: node career/assets/brain/tools/build-brain.mjs
//
// The left hemisphere is drawn as a planar map: scalloped outer contour, five
// sulci that split it into six regions, then the folds cut into each region.
// Neighbouring regions are built from the very same boundary curves, so they
// tile exactly. The right hemisphere is the mirror image.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ASSET_DIR = path.resolve(HERE, '..');
const REPO = path.resolve(HERE, '../../../..');
const SVG_OUT = path.join(ASSET_DIR, 'brain-v1.svg');
const DATA_OUT = path.join(REPO, 'src/features/brain-skills/data/brainRegions.ts');

const W = 460;
const H = 540;
/** How far the darker paper edge sits under each region (light from the top left). */
const CUT = [3.5, 5];
/** Width of the lit paper edge on the side facing the light, as an offset. */
const LIGHT = [1.7, 2.3];
/** The same for the far lip of a fold, and the shadow a raised crown drops. */
const LIP = [1.1, 1.5];

// ---------------------------------------------------------------- vectors

const r1 = (n) => {
  const v = Math.round(n * 10) / 10;
  return Object.is(v, -0) ? 0 : v;
};
const rp = (p) => [r1(p[0]), r1(p[1])];
const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const mul = (a, k) => [a[0] * k, a[1] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const unit = (v) => {
  const l = Math.hypot(v[0], v[1]) || 1;
  return [v[0] / l, v[1] / l];
};
const bez = ([a, b, c, d], t) => {
  const u = 1 - t;
  const k0 = u * u * u;
  const k1 = 3 * u * u * t;
  const k2 = 3 * u * t * t;
  const k3 = t * t * t;
  return [a[0] * k0 + b[0] * k1 + c[0] * k2 + d[0] * k3, a[1] * k0 + b[1] * k1 + c[1] * k2 + d[1] * k3];
};

// ---------------------------------------------------------------- curves

/**
 * Smooth curve through the points as cubic segments [p0, c1, c2, p1].
 * Chord-scaled Catmull-Rom, so uneven spacing does not overshoot. An open
 * curve's end tangents mirror their neighbour's across the chord, which makes
 * a three-point curve a clean symmetric arc (the scallops rely on this).
 */
function spline(points, closed = false) {
  const n = points.length;
  const at = (i) => points[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
  const inner = (i) => {
    const a = at(i - 1);
    const b = at(i);
    const c = at(i + 1);
    const d1 = dist(a, b) || 1;
    const d2 = dist(b, c) || 1;
    return unit(add(mul(sub(b, a), d2 / d1), mul(sub(c, b), d1 / d2)));
  };
  const tangents = points.map((_, i) => (closed || (i > 0 && i < n - 1) ? inner(i) : null));
  if (!closed) {
    const reflect = (t, chord) => sub(mul(chord, 2 * dot(t, chord)), t);
    const c0 = unit(sub(points[1], points[0]));
    const c1 = unit(sub(points[n - 1], points[n - 2]));
    tangents[0] = n > 2 ? reflect(tangents[1], c0) : c0;
    tangents[n - 1] = n > 2 ? reflect(tangents[n - 2], c1) : c1;
  }
  const segs = [];
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const p0 = at(i);
    const p1 = at(i + 1);
    const k = dist(p0, p1) / 3;
    segs.push([rp(p0), rp(add(p0, mul(tangents[i], k))), rp(sub(p1, mul(tangents[(i + 1) % n], k))), rp(p1)]);
  }
  return segs;
}

const reversed = (segs) =>
  segs
    .slice()
    .reverse()
    .map(([a, b, c, d]) => [d, c, b, a]);

function flatten(segs, steps = 14) {
  const pts = [segs[0][0]];
  for (const s of segs) for (let i = 1; i <= steps; i++) pts.push(bez(s, i / steps));
  return pts;
}

const fmt = (p) => `${r1(p[0])} ${r1(p[1])}`;
const curves = (segs) => segs.map(([, c1, c2, p1]) => `C${fmt(c1)} ${fmt(c2)} ${fmt(p1)}`).join('');
const toPath = (segs, close = true) => `M${fmt(segs[0][0])}${curves(segs)}${close ? 'Z' : ''}`;

const mirrorPoint = ([x, y]) => [r1(W - x), y];
const mirrorSegs = (segs) => segs.map((s) => s.map(mirrorPoint));

// ---------------------------------------------------------------- polygons

function signedArea(poly) {
  let s = 0;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    s += a[0] * b[1] - b[0] * a[1];
  }
  return s / 2;
}

function inside(poly, x, y) {
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}

/** Distance to the polygon's edge, positive inside. */
function edgeDistance(poly, x, y) {
  let best = Infinity;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[j];
    const b = poly[i];
    const ab = sub(b, a);
    const t = Math.max(0, Math.min(1, dot(sub([x, y], a), ab) / (dot(ab, ab) || 1)));
    best = Math.min(best, dist([x, y], add(a, mul(ab, t))));
  }
  return inside(poly, x, y) ? best : -best;
}

/**
 * Visual centre: the point inside the polygon that is furthest from its edge
 * (pole of inaccessibility). A centroid can fall outside a curved region.
 */
function visualCentre(poly, precision = 0.25) {
  const xs = poly.map((p) => p[0]);
  const ys = poly.map((p) => p[1]);
  const minX = Math.min(...xs);
  const minY = Math.min(...ys);
  const maxX = Math.max(...xs);
  const maxY = Math.max(...ys);
  const size = Math.min(maxX - minX, maxY - minY);
  const cell = (x, y, h) => {
    const d = edgeDistance(poly, x, y);
    return { x, y, h, d, max: d + h * Math.SQRT2 };
  };
  let queue = [];
  for (let x = minX; x < maxX; x += size) for (let y = minY; y < maxY; y += size) queue.push(cell(x + size / 2, y + size / 2, size / 2));
  let best = queue.reduce((a, b) => (b.d > a.d ? b : a));
  while (queue.length) {
    queue.sort((a, b) => a.max - b.max);
    const c = queue.pop();
    if (c.d > best.d) best = c;
    if (c.max - best.d <= precision) continue;
    const h = c.h / 2;
    queue = queue.concat([cell(c.x - h, c.y - h, h), cell(c.x + h, c.y - h, h), cell(c.x - h, c.y + h, h), cell(c.x + h, c.y + h, h)]);
  }
  return [best.x, best.y];
}

// ---------------------------------------------------------------- the art (left hemisphere)

// Egg-shaped base contour: narrow frontal pole at the top, widest two thirds
// of the way back, flat along the central fissure.
const BASE = [
  [224, 62], [217, 43], [199, 32], [173, 32], [145, 44], [117, 66], [93, 98], [73, 140], [57, 190], [45, 244],
  [38, 300], [41, 356], [55, 408], [81, 452], [117, 486], [157, 506], [192, 511], [214, 503], [224, 483],
  [224.5, 430], [224, 360], [223.5, 290], [224, 220], [224.5, 150], [224.5, 100],
];

// Where sulci reach the edge the paper is nicked inward; between two nicks the
// edge bulges out as one gyrus. `rise` is the bulge that follows the nick.
// The six two-letter nicks are where the big sulci (region boundaries) end.
const NICKS = [
  { id: 'f1', near: [184, 31], depth: 4, rise: 5.5 },
  { id: 'f2', near: [140, 47], depth: 4.5, rise: 5 },
  { id: 'f3', near: [103, 83], depth: 4, rise: 5.5 },
  { id: 'aL', near: [69, 150], depth: 5.5, rise: 6 },
  { id: 'l1', near: [52, 207], depth: 4, rise: 6 },
  { id: 'bL', near: [42, 262], depth: 6, rise: 5.5 },
  { id: 'l3', near: [38, 318], depth: 4, rise: 5.5 },
  { id: 'l4', near: [47, 376], depth: 4, rise: 5 },
  { id: 'cL', near: [63, 424], depth: 5.5, rise: 5.5 },
  { id: 'b1', near: [97, 469], depth: 4, rise: 5.5 },
  { id: 'b2', near: [142, 500], depth: 4.5, rise: 5 },
  { id: 'b3', near: [196, 511], depth: 3.5, rise: 2 },
  { id: 'cM', near: [224.4, 404], depth: 2.2, rise: 1.6 },
  { id: 'bM', near: [223.6, 318], depth: 2.4, rise: 1.6 },
  { id: 'aM', near: [224.5, 124], depth: 2.2, rise: 2 },
];

// The five big sulci, as points the curve passes through. A, B and C run from
// the outer edge to the fissure (B is the central sulcus: further back at the
// fissure than at the side); D and E run front to back between them.
// Names ending in T / B are the junctions where D and E meet the others.
const SULCI = {
  A: ['aL', [100, 146], [126, 151], 'dT', [176, 139], [202, 129], 'aM'],
  B: ['bL', [72, 263], [98, 275], 'eT', [140, 285], 'dB', [184, 300], [204, 305], 'bM'],
  C: ['cL', [90, 418], [114, 428], 'eB', [166, 425], [196, 412], 'cM'],
  D: ['dT', [160, 176], [150, 214], [160, 252], 'dB'],
  E: ['eT', [130, 308], [120, 344], [132, 382], 'eB'],
};
const JUNCTIONS = { dT: [150, 141], dB: [160, 287], eT: [120, 272], eB: [140, 418] };
const SULCUS_WIDTH = { A: 6.5, B: 7.5, C: 6.5, D: 5.5, E: 5.5 };

// Folds cut into each region: [width, ...centre line]. Tapered slits, like knife cuts.
const FOLDS = {
  1: [
    [5.5, [197, 54], [189, 82], [194, 108]],
    [5.5, [161, 52], [149, 80], [154, 108], [143, 124]],
    [5, [125, 74], [112, 98], [100, 122]],
    [3.5, [213, 78], [209, 101]],
  ],
  2: [
    [6, [106, 162], [94, 187], [104, 213], [92, 241]],
    [5, [134, 160], [140, 188], [130, 217], [138, 246]],
    [5, [64, 217], [77, 234], [71, 251]],
    [3.5, [79, 168], [85, 191]],
  ],
  3: [
    [5.5, [192, 150], [199, 186], [187, 224], [196, 260], [190, 290]],
    [4.5, [172, 164], [176, 198], [170, 232]],
    [3.5, [212, 198], [215, 228]],
  ],
  4: [
    [5.5, [138, 301], [164, 307], [188, 321], [210, 333]],
    [5.5, [180, 343], [164, 367], [178, 395]],
    [4, [208, 351], [203, 376], [210, 396]],
    [4, [148, 339], [144, 366], [152, 393]],
  ],
  5: [
    [5, [56, 287], [80, 283], [104, 295]],
    [5.5, [58, 319], [82, 331], [92, 358], [80, 385]],
    [4, [104, 319], [109, 346], [103, 372]],
    [3.5, [55, 353], [66, 373], [63, 396]],
    [3.5, [88, 399], [108, 406]],
  ],
  6: [
    [5.5, [104, 443], [122, 467], [150, 485]],
    [5, [156, 441], [170, 465], [166, 493]],
    [4.5, [192, 433], [202, 463], [196, 493]],
    [3.5, [84, 439], [96, 459]],
    [3, [214, 429], [216, 457]],
  ],
};

// Raised gyrus crowns (a lighter tone step): [width, ...centre line], blunt beans between the folds.
const CROWNS = {
  1: [
    [12, [178, 56], [169, 82], [174, 110]],
    [11, [141, 66], [130, 90], [124, 116]],
  ],
  2: [
    [12, [120, 164], [117, 192], [118, 222], [114, 248]],
    [9, [73, 174], [67, 194], [69, 208]],
  ],
  3: [
    [9, [209, 144], [213, 166], [211, 186]],
    [10, [176, 246], [178, 274]],
  ],
  4: [[10, [194, 352], [186, 376], [194, 398]]],
  5: [[9, [58, 303], [76, 304], [94, 311]]],
  6: [
    [10, [130, 441], [146, 463]],
    [9, [182, 446], [186, 474]],
  ],
};

// ---------------------------------------------------------------- outer contour

function buildContour() {
  const segs = spline(BASE, true);
  const pts = [];
  for (const s of segs) for (let i = 0; i < 40; i++) pts.push(bez(s, i / 40));
  const n = pts.length;
  const sign = signedArea(pts) > 0 ? 1 : -1;
  const outward = (i) => {
    const t = unit(sub(pts[(i + 1) % n], pts[(i - 1 + n) % n]));
    return [t[1] * sign, -t[0] * sign];
  };
  const length = [0];
  for (let i = 1; i <= n; i++) length.push(length[i - 1] + dist(pts[i - 1], pts[i % n]));
  const nearest = (p) => pts.reduce((best, q, i) => (dist(q, p) < dist(pts[best], p) ? i : best), 0);
  const pushed = (i, by) => add(pts[i % n], mul(outward(i % n), by));
  const indexAt = (len) => {
    let i = 0;
    while (i < n && length[i + 1] <= len % length[n]) i++;
    return i;
  };
  return { length, nearest, pushed, indexAt, total: length[n] };
}

function buildScallops() {
  const c = buildContour();
  const index = NICKS.map((k) => c.nearest(k.near));
  for (let k = 1; k < index.length; k++) if (index[k] <= index[k - 1]) throw new Error(`nick ${NICKS[k].id} is out of order`);
  const node = Object.fromEntries(NICKS.map((k, i) => [k.id, rp(c.pushed(index[i], -k.depth))]));
  const piece = {};
  NICKS.forEach((k, i) => {
    const next = NICKS[(i + 1) % NICKS.length];
    const from = c.length[index[i]];
    const to = c.length[index[(i + 1) % NICKS.length]] + (i + 1 === NICKS.length ? c.total : 0);
    const count = Math.max(2, Math.round((to - from) / 36));
    const through = [node[k.id]];
    for (let j = 1; j <= count; j++) {
      const u = j / (count + 1);
      through.push(c.pushed(c.indexAt(from + (to - from) * u), k.rise * Math.sin(Math.PI * u) ** 0.7));
    }
    through.push(node[next.id]);
    piece[k.id] = spline(through);
  });
  return { node, piece };
}

// ---------------------------------------------------------------- map

function buildHemisphere() {
  const { node, piece } = buildScallops();
  const nodes = { ...node, ...JUNCTIONS };
  const resolve = (p) => (typeof p === 'string' ? nodes[p] : p);

  // each sulcus as one smooth curve, then cut at its junctions into edges
  const edge = {};
  const centre = {};
  for (const [name, spec] of Object.entries(SULCI)) {
    const segs = spline(spec.map(resolve));
    centre[name] = segs;
    let run = [];
    let part = 1;
    spec.forEach((p, i) => {
      if (i === 0) return;
      run.push(segs[i - 1]);
      if (typeof p === 'string') {
        edge[`${name}${part++}`] = run;
        run = [];
      }
    });
  }
  const outer = (...ids) => ids.flatMap((id) => piece[id]);
  const O = {
    1: outer('aM', 'f1', 'f2', 'f3'),
    2: outer('aL', 'l1'),
    5: outer('bL', 'l3', 'l4'),
    6: outer('cL', 'b1', 'b2', 'b3'),
    4: outer('cM'),
    3: outer('bM'),
  };
  const rev = reversed;
  const ring = {
    1: [O[1], edge.A1, edge.A2],
    2: [O[2], edge.B1, edge.B2, rev(edge.D1), rev(edge.A1)],
    3: [O[3], rev(edge.A2), edge.D1, edge.B3],
    4: [O[4], rev(edge.B3), rev(edge.B2), edge.E1, edge.C2],
    5: [O[5], edge.C1, rev(edge.E1), rev(edge.B1)],
    6: [O[6], rev(edge.C2), rev(edge.C1)],
  };
  // which regions meet along which piece of a big sulcus
  const shared = { A1: [1, 2], A2: [1, 3], B1: [2, 5], B2: [2, 4], B3: [3, 4], C1: [5, 6], C2: [4, 6], D1: [2, 3], E1: [4, 5] };

  const regions = {};
  for (const [n, parts] of Object.entries(ring)) {
    const segs = parts.flat();
    segs.forEach((s, i) => {
      const next = segs[(i + 1) % segs.length];
      if (dist(s[3], next[0]) > 0.01) throw new Error(`region ${n} is not closed at segment ${i}`);
    });
    regions[n] = segs;
  }
  return { regions, shared, centre, resolve, outline: outer(...NICKS.map((k) => k.id)) };
}

// ---------------------------------------------------------------- folds

/**
 * Tapered slit along a centre line: pointed at both ends, widest in the middle.
 * `spacing` is the distance between the stations the two sides are drawn through.
 */
function slit(width, points, taper = 0.62, spacing = 22) {
  const centre = flatten(spline(points), 16);
  const length = [0];
  for (let i = 1; i < centre.length; i++) length.push(length[i - 1] + dist(centre[i - 1], centre[i]));
  const total = length[length.length - 1];
  const stations = Math.max(3, Math.round(total / spacing));
  const left = [];
  const right = [];
  for (let j = 1; j < stations; j++) {
    const u = j / stations;
    let i = 1;
    while (i < centre.length - 1 && length[i] < total * u) i++;
    const t = unit(sub(centre[Math.min(centre.length - 1, i + 1)], centre[i - 1]));
    const half = (width / 2) * Math.sin(Math.PI * u) ** taper;
    left.push(add(centre[i], [t[1] * half, -t[0] * half]));
    right.push(sub(centre[i], [t[1] * half, -t[0] * half]));
  }
  const a = centre[0];
  const b = centre[centre.length - 1];
  return [...spline([a, ...left, b]), ...spline([b, ...right.reverse(), a])];
}

/**
 * The lit paper edge of a shape: slivers between its outline and the same
 * outline shifted by the light offset, wherever that shift moves inward.
 * They taper to nothing by themselves where the edge runs along the light.
 */
function litRim(segs, offset) {
  const sign = signedArea(flatten(segs)) > 0 ? 1 : -1;
  const facing = segs.map((s) => {
    const t = sub(bez(s, 0.55), bez(s, 0.45));
    return dot([-t[1] * sign, t[0] * sign], offset) > 0;
  });
  if (facing.every(Boolean) || !facing.some(Boolean)) return '';
  const n = segs.length;
  let start = 0;
  while (facing[start] || !facing[(start + 1) % n]) start++;
  let d = '';
  let run = [];
  for (let k = 1; k <= n; k++) {
    const i = (start + k) % n;
    if (facing[i]) run.push(segs[i]);
    if ((!facing[i] || k === n) && run.length) {
      const back = reversed(run).map((s) => s.map((p) => rp(add(p, offset))));
      d += `M${fmt(run[0][0])}${curves(run)}L${fmt(back[0][0])}${curves(back)}Z`;
      run = [];
    }
  }
  return d;
}

// ---------------------------------------------------------------- assemble

const hemi = buildHemisphere();
const ORDER = [1, 2, 3, 4, 5, 6];
const same = (segs) => segs;

function describe(side) {
  const m = side === 'r' ? mirrorSegs : same;
  return ORDER.map((n) => {
    const segs = m(hemi.regions[n]);
    const poly = flatten(segs);
    const [cx, cy] = visualCentre(poly);
    const xs = poly.map((p) => p[0]);
    const ys = poly.map((p) => p[1]);
    return {
      id: `${side}-${n}`,
      n,
      hemisphere: side === 'l' ? 'left' : 'right',
      d: toPath(segs),
      poly,
      area: Math.abs(signedArea(poly)),
      anchor: { x: r1(cx), y: r1(cy) },
      box: [Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)].map(r1),
      folds: FOLDS[n].map(([w, ...pts]) => toPath(slit(w, pts))).join(''),
      rim: litRim(segs, LIGHT),
      crowns: CROWNS[n].map(([w, ...pts]) => toPath(slit(w, pts, 0.42, 14))).join(''),
      neighbours: Object.values(hemi.shared)
        .filter((pair) => pair.includes(n))
        .map((pair) => `${side}-${pair.find((v) => v !== n)}`),
    };
  });
}

const regions = [...describe('l'), ...describe('r')];
const totalArea = regions.reduce((s, r) => s + r.area, 0);
const outlineSegs = { l: hemi.outline, r: mirrorSegs(hemi.outline) };
const OUTLINE_D = toPath(outlineSegs.l) + toPath(outlineSegs.r);

// the big sulci as slits along the region boundaries, and as bare centre lines for the sparks
const SULCUS_NAMES = Object.keys(SULCI);
const SULCI_LEFT_D = SULCUS_NAMES.map((n) => toPath(slit(SULCUS_WIDTH[n], SULCI[n].map(hemi.resolve), 0.3, 13))).join('');
const SPARKS = [same, mirrorSegs].flatMap((m) => SULCUS_NAMES.map((n) => toPath(m(hemi.centre[n]), false)));
/** Maps the left hemisphere onto the right one. */
const MIRROR = `matrix(-1 0 0 1 ${W} 0)`;

// ---------------------------------------------------------------- brain-v1.svg

const PALETTE = {
  back: '#3A1C0E',
  edge: '#8A4A1C',
  'paper-a': '#E9A24E',
  'paper-b': '#DD8F3B',
  'paper-c': '#F0B466',
  shade: '#C97A2C',
  crown: '#F6C580',
  lit: '#FDE2B0',
  fold: '#7A3E16',
};
// three paper tones, so touching regions never share one
const TONE = { 1: 'a', 2: 'b', 3: 'c', 4: 'a', 5: 'c', 6: 'b' };

function buildSvg() {
  const style = Object.entries(PALETTE)
    .map(([k, v]) => `--${k}:${v}`)
    .join(';');
  const left = regions.filter((r) => r.hemisphere === 'left');
  const byTone = (t) =>
    regions
      .filter((r) => TONE[r.n] === t)
      .map((r) => `   <path id="${r.id}" d="${r.d}"/>`)
      .join('\n');
  // drawn once for the left hemisphere, then mirrored: a mirrored <use> keeps the two sides identical
  const sided = (prefix, key) =>
    [
      ...left.filter((r) => r[key]).map((r) => `    <path id="${prefix}-${r.id}" d="${r[key]}"/>`),
      ...left.filter((r) => r[key]).map((r) => `    <use id="${prefix}-r-${r.n}" href="#${prefix}-${r.id}" transform="${MIRROR}"/>`),
    ].join('\n');
  const shift = (v) => `translate(${v[0]} ${v[1]})`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Paper-cut brain seen from above, front at the top" style="${style}">
 <g id="outline" fill="var(--back)" stroke="var(--back)" stroke-width="9" stroke-linejoin="round">
  <path id="outline-shape" d="${OUTLINE_D}"/>
 </g>
 <g id="cut-edge" fill="var(--edge)" transform="${shift(CUT)}">
${regions.map((r) => `  <use id="cut-edge-${r.id}" href="#${r.id}"/>`).join('\n')}
 </g>
 <g id="regions">
  <g fill="var(--paper-a)">
${byTone('a')}
  </g>
  <g fill="var(--paper-b)">
${byTone('b')}
  </g>
  <g fill="var(--paper-c)">
${byTone('c')}
  </g>
 </g>
 <g id="folds" pointer-events="none">
  <g id="lit-edges" fill="var(--lit)">
${regions.map((r) => `   <path id="rim-${r.id}" d="${r.rim}"/>`).join('\n')}
   <use id="fold-lips" href="#sulci" transform="${shift(LIP)}"/>
  </g>
  <use id="crown-shadows" href="#crowns" fill="var(--shade)" transform="${shift(LIP)}"/>
  <g id="gyri" fill="var(--crown)">
   <g id="crowns">
${sided('crown', 'crowns')}
   </g>
  </g>
  <g fill="var(--fold)">
   <g id="sulci">
    <path id="sulci-l" d="${SULCI_LEFT_D}"/>
    <use id="sulci-r" href="#sulci-l" transform="${MIRROR}"/>
${sided('fold', 'folds')}
   </g>
  </g>
 </g>
</svg>
`;
}

// ---------------------------------------------------------------- brainRegions.ts

function buildData() {
  const q = (v) => `'${v}'`;
  const left = regions.filter((r) => r.hemisphere === 'left');
  const region = (r) => `  {
    id: ${q(r.id)},
    hemisphere: ${q(r.hemisphere)},
    anchor: { x: ${r.anchor.x}, y: ${r.anchor.y} },
    box: [${r.box.join(', ')}],
    area: ${(r.area / totalArea).toFixed(4)},
    neighbours: [${r.neighbours.map(q).join(', ')}],
    d: ${q(r.d)},
    rim: ${q(r.rim)},
    folds: FOLDS_${r.n},
    crowns: CROWNS_${r.n},
    mirrored: ${r.hemisphere === 'right'},
  },`;
  return `/** @format */

/**
 * GENERATED by career/assets/brain/tools/build-brain.mjs, from the same
 * description as career/assets/brain/brain-v1.svg. Do not edit by hand:
 * change the tool and run it again.
 *
 * The paper-cut brain seen from above, front at the top: twelve regions, six
 * per hemisphere, that tile each hemisphere exactly and mirror each other.
 *
 * \`ALLOCATION_ORDER\` is left hemisphere first, then right, each front to back
 * along a path where every region touches the next one. So any run of slots
 * is one connected piece of brain, and six evenly rated areas land as three
 * per hemisphere.
 */

export type Hemisphere = 'left' | 'right';

export interface BrainRegion {
  id: string;
  hemisphere: Hemisphere;
  /** Visual centre in viewBox units: the point furthest from the region's edge. */
  anchor: { x: number; y: number };
  /** Bounding box in viewBox units: x, y, width, height. */
  box: [number, number, number, number];
  /** This region's part of the whole brain's area, 0 to 1. */
  area: number;
  /** Regions that share an edge with this one. */
  neighbours: string[];
  /** The region itself: a closed path. */
  d: string;
  /** The lit paper edge on the side of the region that faces the light. */
  rim: string;
  /** Folds cut into the region (closed slits). Left-hemisphere coordinates: see \`mirrored\`. */
  folds: string;
  /** Raised gyrus crowns on the region (closed shapes). Left-hemisphere coordinates: see \`mirrored\`. */
  crowns: string;
  /** True on the right hemisphere: draw \`folds\` and \`crowns\` with \`BRAIN_MIRROR\`. */
  mirrored: boolean;
}

export const BRAIN_SIZE = { width: ${W}, height: ${H} };
export const BRAIN_VIEWBOX = '0 0 ${W} ${H}';

/** SVG transform that maps the left hemisphere onto the right one. */
export const BRAIN_MIRROR = '${MIRROR}';

/** Offset of the darker paper edge under each region, in viewBox units. */
export const BRAIN_CUT_OFFSET = { x: ${CUT[0]}, y: ${CUT[1]} };

/** Offset of a fold's lit far lip, and of the shadow under a crown, in viewBox units. */
export const BRAIN_LIP_OFFSET = { x: ${LIP[0]}, y: ${LIP[1]} };

${left.map((r) => `const FOLDS_${r.n} =\n  ${q(r.folds)};`).join('\n')}

${left.map((r) => `const CROWNS_${r.n} =\n  ${q(r.crowns)};`).join('\n')}

export const BRAIN_REGIONS: BrainRegion[] = [
${regions.map(region).join('\n')}
];

/** Silhouette of both hemispheres (two closed paths). */
export const BRAIN_OUTLINE_D =
  ${q(OUTLINE_D)};

/** The big sulci along the region boundaries, as cut slits. Left hemisphere only: draw it again with \`BRAIN_MIRROR\`. */
export const BRAIN_SULCI_D =
  ${q(SULCI_LEFT_D)};

/** Centre lines of the big sulci (open paths, both hemispheres), for sparks to travel along. */
export const BRAIN_SPARK_PATHS: string[] = [
${SPARKS.map((d) => `  ${q(d)},`).join('\n')}
];

/** Left hemisphere first, front to back; each region touches the next. */
export const ALLOCATION_ORDER: string[] = [
${regions.map((r) => `  ${q(r.id)},`).join('\n')}
];

export const REGION_BY_ID = new Map(BRAIN_REGIONS.map((r) => [r.id, r]));

export const REGION_SLOTS = ALLOCATION_ORDER.length;
`;
}

// ---------------------------------------------------------------- validation

const problems = [];

// every sample point inside a hemisphere belongs to exactly one region, and none outside
for (const side of ['l', 'r']) {
  const outline = flatten(outlineSegs[side]);
  const mine = regions.filter((r) => r.id.startsWith(side));
  let gaps = 0;
  let overlaps = 0;
  let stray = 0;
  for (let x = 0.37; x < W; x += 1.5) {
    for (let y = 0.41; y < H; y += 1.5) {
      const hits = mine.filter((r) => inside(r.poly, x, y)).length;
      const inOutline = inside(outline, x, y);
      if (inOutline && hits === 0) gaps++;
      if (hits > 1) overlaps++;
      if (!inOutline && hits > 0) stray++;
    }
  }
  if (gaps || overlaps || stray) problems.push(`${side} hemisphere: ${gaps} gap samples, ${overlaps} overlap samples, ${stray} outside the outline`);
}

// mirror symmetry and anchors
for (const r of regions.filter((v) => v.id.startsWith('l'))) {
  const twin = regions.find((v) => v.id === r.id.replace('l', 'r'));
  if (Math.abs(r.area - twin.area) > 0.5) problems.push(`${r.id} and ${twin.id} differ in area`);
  if (Math.abs(r.anchor.x + twin.anchor.x - W) > 0.3 || Math.abs(r.anchor.y - twin.anchor.y) > 0.3) problems.push(`${r.id} and ${twin.id} anchors are not mirrored`);
}
for (const r of regions) if (!inside(r.poly, r.anchor.x, r.anchor.y)) problems.push(`${r.id} anchor is outside its region`);

// folds and crowns stay inside their own region
for (const r of regions.filter((v) => v.id.startsWith('l'))) {
  FOLDS[r.n].forEach(([w, ...pts], i) => {
    const worst = Math.min(...flatten(slit(w, pts)).map((p) => edgeDistance(r.poly, p[0], p[1])));
    if (worst < 3) problems.push(`fold ${r.n}.${i + 1} comes within ${worst.toFixed(1)} of the edge of ${r.id}`);
  });
  CROWNS[r.n].forEach(([cw, ...cpts], i) => {
    const crown = flatten(slit(cw, cpts, 0.42, 14));
    const worst = Math.min(...crown.map((p) => edgeDistance(r.poly, p[0], p[1])));
    if (worst < 3) problems.push(`crown ${r.n}.${i + 1} comes within ${worst.toFixed(1)} of the edge of ${r.id}`);
    FOLDS[r.n].forEach(([w, ...pts], k) => {
      const fold = flatten(slit(w, pts));
      const gap = Math.min(...crown.map((p) => -edgeDistance(fold, p[0], p[1])));
      if (gap < 2.5) problems.push(`crown ${r.n}.${i + 1} comes within ${gap.toFixed(1)} of fold ${r.n}.${k + 1}`);
    });
  });
}

// allocation order: each region touches the next one within a hemisphere
regions.forEach((r, i) => {
  const next = regions[i + 1];
  if (next && next.hemisphere === r.hemisphere && !r.neighbours.includes(next.id)) problems.push(`${r.id} does not touch ${next.id}`);
});

const svg = buildSvg();
const data = buildData();
for (const bad of ['<script', '<text', '<image', '<foreignObject', '<filter', 'Gradient', 'xlink:href', 'url(http', 'href="http']) {
  if (svg.includes(bad)) problems.push(`brain-v1.svg contains ${bad}`);
}
const ids = [...svg.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
const dupes = [...new Set(ids.filter((v, i) => ids.indexOf(v) !== i))];
if (dupes.length) problems.push(`duplicate ids: ${dupes.join(', ')}`);
for (const m of svg.matchAll(/href="#([^"]+)"/g)) if (!ids.includes(m[1])) problems.push(`dangling reference #${m[1]}`);
const kb = Buffer.byteLength(svg) / 1024;
if (kb >= 40) problems.push(`brain-v1.svg is ${kb.toFixed(1)} KB (limit 40)`);

fs.writeFileSync(SVG_OUT, svg);
fs.mkdirSync(path.dirname(DATA_OUT), { recursive: true });
fs.writeFileSync(DATA_OUT, data);

console.log(`brain-v1.svg      ${kb.toFixed(1)} KB`);
console.log(`brainRegions.ts   ${(Buffer.byteLength(data) / 1024).toFixed(1)} KB`);
for (const r of regions.filter((v) => v.id.startsWith('l'))) {
  console.log(`  ${r.id}  area ${((r.area / totalArea) * 100).toFixed(1)}%  anchor ${r.anchor.x}, ${r.anchor.y}  touches ${r.neighbours.join(' ')}`);
}
console.log(problems.length ? `PROBLEMS:\n  ${problems.join('\n  ')}` : 'validation: ok');
if (problems.length) process.exitCode = 1;
