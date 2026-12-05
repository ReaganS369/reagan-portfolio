// Small helpers shared by build-v4.mjs: path maths, limb frames, a tiny SVG tree.

export const r1 = (n) => {
  const v = Math.round(n * 10) / 10;
  return Object.is(v, -0) ? 0 : v;
};

const ARGC = { M: 2, L: 2, C: 6, Q: 4, A: 7, Z: 0 };

/** Parse an absolute path string (M L C Q A Z only) into segments. */
export function parse(d) {
  const out = [];
  const re = /([MLCQAZ])([^MLCQAZ]*)/g;
  let m;
  while ((m = re.exec(d))) {
    const nums = m[2].trim() ? m[2].trim().split(/[\s,]+/).map(Number) : [];
    const n = ARGC[m[1]];
    if (n === 0) out.push([m[1]]);
    else for (let i = 0; i < nums.length; i += n) out.push([m[1], ...nums.slice(i, i + n)]);
  }
  return out;
}

export const fmt = (segs) => segs.map((s) => s[0] + s.slice(1).map(r1).join(' ')).join('');
export const norm = (d) => fmt(parse(d));
export const commands = (d) => parse(d).map((s) => s[0]).join('');

/** Map every point of a path through fn(x, y) -> [x, y]. */
export function mapPts(d, fn, flipSweep = false) {
  return fmt(
    parse(d).map((s) => {
      const c = s[0];
      if (c === 'Z') return s;
      if (c === 'A') {
        const [x, y] = fn(s[6], s[7]);
        return ['A', s[1], s[2], s[3], s[4], flipSweep ? 1 - s[5] : s[5], x, y];
      }
      const o = [c];
      for (let i = 1; i < s.length; i += 2) o.push(...fn(s[i], s[i + 1]));
      return o;
    }),
  );
}

export const mirror = (d, axis2) => mapPts(d, (x, y) => [axis2 - x, y], true);

export const poly = (pts) => pts.map((p, i) => (i ? 'L' : 'M') + r1(p[0]) + ' ' + r1(p[1])).join('') + 'Z';

/** Quadratic control point: chord midpoint pushed to the left of travel by k * chord length. */
function qc(a, b, k) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  return [(a[0] + b[0]) / 2 + dy * k, (a[1] + b[1]) / 2 - dx * k];
}

/** Crescent / lens between a and b: two arcs bulging by k1 and k2 (same sign = crescent). */
export function cres(a, b, k1, k2) {
  const c1 = qc(a, b, k1);
  const c2 = qc(a, b, k2);
  return `M${r1(a[0])} ${r1(a[1])}Q${r1(c1[0])} ${r1(c1[1])} ${r1(b[0])} ${r1(b[1])}Q${r1(c2[0])} ${r1(c2[1])} ${r1(a[0])} ${r1(a[1])}Z`;
}

/**
 * Bone-local frame from P0 to P1. pt(a, s): a = px along the bone from P0,
 * s = px across, positive toward the outer side of the body.
 * outer = +1 for screen-left limbs, -1 for screen-right limbs.
 */
export function frame(P0, P1, outer) {
  const dx = P1[0] - P0[0];
  const dy = P1[1] - P0[1];
  const L = Math.hypot(dx, dy);
  const u = [dx / L, dy / L];
  const n = [-u[1] * outer, u[0] * outer];
  const pt = (a, s) => [P0[0] + u[0] * a + n[0] * s, P0[1] + u[1] * a + n[1] * s];
  const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
  return { L, u, n, pt, outer, angle, P0, P1 };
}

/** Local outline -> path. Items are [a, s] points or ['arc', r, a, s]. */
export function lp(fr, spec) {
  let d = '';
  spec.forEach((it, i) => {
    if (it[0] === 'arc') {
      const [x, y] = fr.pt(it[2], it[3]);
      d += `A${it[1]} ${it[1]} 0 0 ${fr.outer === 1 ? 0 : 1} ${r1(x)} ${r1(y)}`;
    } else {
      const [x, y] = fr.pt(it[0], it[1]);
      d += (i ? 'L' : 'M') + r1(x) + ' ' + r1(y);
    }
  });
  return d + 'Z';
}

// ---------- tiny SVG tree ----------

export const el = (tag, attrs = {}, kids = []) => ({ tag, attrs, kids: kids.flat(Infinity).filter(Boolean) });
export const P = (d, fill, extra = {}) => el('path', { ...(fill ? { fill: `var(--${fill})` } : {}), d, ...extra });
export const G = (id, attrs, ...kids) => el('g', { ...(id ? { id } : {}), ...attrs }, kids);
/** Static art leaf (instanced with <use> on the sheets). */
export const A = (id, attrs, ...kids) => ({ ...G(id, attrs, ...kids), art: true });
/** Joint group: rotate about its pivot. */
export const J = (id, pivot, ...kids) => ({
  ...G(id, { 'data-pivot-x': pivot[0], 'data-pivot-y': pivot[1], transform: `rotate(0 ${pivot[0]} ${pivot[1]})` }, ...kids),
  joint: true,
  pivot,
});

const esc = (v) => String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

export function render(node, indent = '') {
  if (typeof node === 'string') return indent + node + '\n';
  const attrs = Object.entries(node.attrs)
    .filter(([, v]) => v !== undefined && v !== null && v !== false)
    .map(([k, v]) => ` ${k}="${esc(v)}"`)
    .join('');
  if (node.text !== undefined) return `${indent}<${node.tag}${attrs}>${node.text}</${node.tag}>\n`;
  if (!node.kids.length) return `${indent}<${node.tag}${attrs}/>\n`;
  return `${indent}<${node.tag}${attrs}>\n${node.kids.map((k) => render(k, indent + ' ')).join('')}${indent}</${node.tag}>\n`;
}

export function walk(node, fn, parents = []) {
  if (typeof node === 'string') return;
  fn(node, parents);
  for (const k of node.kids) walk(k, fn, [...parents, node]);
}

export function find(node, id) {
  let hit = null;
  walk(node, (n) => {
    if (n.attrs.id === id) hit = n;
  });
  return hit;
}
