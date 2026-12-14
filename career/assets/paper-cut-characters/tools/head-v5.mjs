// v5 head: the v3 low-poly face and hair on the v4 rig. Groups, ids and the point
// structure of every morph part match head.mjs, so the same poses and the same site
// code drive both. What comes from where:
//   v3: hair silhouette and facets, face, ears, nose, eye shapes, brows, mustache, goatee
//   v4: silver wire glasses with tint and glint, the five expressions (with teeth), the hands
import { A, G, P, el, mapPts, mirror, norm, r1 } from './lib.mjs';

export { HAND_SCALE, curlHand, openHand, relaxedHand } from './head.mjs';

export const CX = 267; // v3's face centre line
const M2 = CX * 2;
const mir = (d) => mirror(d, M2);
const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));

export const EXPRESSIONS = ['sad', 'unsure', 'neutral', 'pleased', 'very-happy'];

// ---------------------------------------------------------------- morph parts
// Every variant of a part is produced from the same point list, so the command
// sequence and point count are identical by construction, and identical to v4's.

// v3's slab brow (a seven-point polygon) written as M L C C C C: the straight edges are
// cubics with their control points on the line, the underside is one shallow curve.
const BROW = [[253, 232], [251, 221], [241, 221.7], [231, 222.3], [221, 223], [217.3, 224.3], [213.7, 225.7], [210, 227], [206.7, 231.3], [203.3, 235.7], [200, 240], [212, 234.6], [226, 232.6], [253, 232]];
function brow(side, { raise = 0, inner = 0, outer = 0, arch = 0, dx = 0 } = {}) {
  const pts = BROW.map(([x, y]) => {
    const w = clamp((x - 200) / 53);
    return [x + dx, y + raise + inner * w + outer * (1 - w) - arch * Math.sin(Math.PI * w)];
  });
  const m = (side === 'right' ? pts.map(([x, y]) => [M2 - x, y]) : pts).map((p) => p.map(r1).join(' '));
  return `M${m[0]}L${m[1]}C${m[2]} ${m[3]} ${m[4]}C${m[5]} ${m[6]} ${m[7]}C${m[8]} ${m[9]} ${m[10]}C${m[11]} ${m[12]} ${m[13]}Z`;
}

// Upper lid: v3's heavy lid, its lower edge split in two so it has v4's four curves.
// The top arc stays put; the margin underneath moves.
const LID = [[198, 262], [205, 249], [213, 244], [226, 244], [238, 245], [246, 251], [251, 262], [245.5, 265], [235.3, 266.5], [224.9, 266.5], [214.5, 266.5], [204, 265], [198, 262]];
function lid(side, { m = 0, outer = 0, inner = 0, arch = 0 } = {}) {
  const p = LID.map((q) => [...q]);
  p[0][1] += outer;
  p[12][1] += outer;
  p[6][1] += inner;
  p[7][1] += m * 0.8 + inner * 0.4 - arch * 0.6;
  p[8][1] += m - arch;
  p[9][1] += m - arch;
  p[10][1] += m + outer * 0.3 - arch;
  p[11][1] += m * 0.75 + outer * 0.7 - arch * 0.5;
  const q = (side === 'right' ? p.map(([x, y]) => [M2 - x, y]) : p).map((v) => v.map(r1).join(' '));
  return `M${q[0]}C${q[1]} ${q[2]} ${q[3]}C${q[4]} ${q[5]} ${q[6]}C${q[7]} ${q[8]} ${q[9]}C${q[10]} ${q[11]} ${q[12]}Z`;
}

// Lower lid: v3 has none, so at rest it sits on the bottom edge of the eye, in the eye's
// own colour and clipped to it, and cannot be seen. A smile pushes it up over the pupil.
const LOW = [[200, 270], [212, 286], [238, 286], [249, 270], [240, 292], [210, 292], [200, 270]];
function lowLid(side, { up = 0 } = {}) {
  const p = LOW.map((q) => [...q]);
  p[1][1] += up;
  p[2][1] += up;
  const q = (side === 'right' ? p.map(([x, y]) => [M2 - x, y]) : p).map((v) => v.map(r1).join(' '));
  return `M${q[0]}C${q[1]} ${q[2]} ${q[3]}C${q[4]} ${q[5]} ${q[6]}Z`;
}

// v3's handlebar, its fourteen segments regrouped into v4's twelve curves (straight runs
// are cubics with collinear control points; the two short runs under each wing are one).
const STACHE =
  'M267 332C260 321 248 323 237 330C232.7 332.7 228.3 335.3 224 338C217 343 209 340 205 331C204 341 214 348 225 346C236.3 343.3 247.7 340.7 259 338C261.7 338.7 264.3 339.3 267 340' +
  'C269.7 339.3 272.3 338.7 275 338C286.3 340.7 297.7 343.3 309 346C320 348 330 341 329 331C325 340 317 343 310 338C305.7 335.3 301.3 332.7 297 330C286 323 274 321 267 332Z';
// The mustache carries most of the mood at small sizes: the whole wing swings, not just
// the tip. tip > 0 droops both sides, skew > 0 drops the screen-right side, hook > 0 lets
// the curled tips hang instead of hooking up.
function stache({ tip = 0, spread = 0, mid = 0, skew = 0, hook = 0 } = {}) {
  return mapPts(STACHE, (x, y) => {
    const d = Math.abs(x - CX);
    const side = Math.sign(x - CX);
    const w = clamp((d - 8) / 54) ** 1.15;
    const isTip = d > 60 && y < 336;
    return [x + side * spread * w, y + (tip + skew * side) * w + mid * (1 - w) + (isTip ? hook : 0)];
  });
}

// v3's mouths were five-point polygons; here each is two curves, kept pointed by
// pulling both control points toward the same place. Neutral is v3's thin line.
const MOUTH = {
  sad: 'M245 358C255 344.5 279 344.5 289 358C279 350 255 350 245 358Z',
  unsure: 'M248 354C258 349.5 274 346.5 288 347C276 350.5 260 355.5 248 354Z',
  neutral: 'M251 348C259 346.6 275 346.6 283 348C277 351.8 257 351.8 251 348Z',
  pleased: 'M242 345C254 354 280 354 292 345C282 360 252 360 242 345Z',
  'very-happy': 'M237 343C250 349.5 284 349.5 297 343C287 366 247 366 237 343Z',
};
// Teeth only show in the open grin; every other target is a zero-height sliver inside the mouth.
const TEETH = {
  sad: 'M257 351.4C262 350 272 350 277 351.4C272 350 262 350 257 351.4Z',
  unsure: 'M258 352.2C263 351.4 271 350 276 349.4C271 350 263 351.4 258 352.2Z',
  neutral: 'M257 349.2C262 349.2 272 349.2 277 349.2C272 349.2 262 349.2 257 349.2Z',
  pleased: 'M255 353.8C262 355.4 272 355.4 279 353.8C272 355.4 262 355.4 255 353.8Z',
  'very-happy': 'M244.5 346.5C256 350.8 278 350.8 289.5 346.5C281 356.5 253 356.5 244.5 346.5Z',
};
// v3 has no lower lip: neutral is a sliver hidden in the mouth line. The other moods
// let a small skin facet show under the mouth.
const LIP = {
  sad: 'M254 357C261 352.5 273 352.5 280 357C275 362.5 259 362.5 254 357Z',
  unsure: 'M256 356C262 355.4 271 352.4 278 351.4C273 357 262 359.4 256 356Z',
  neutral: 'M257 350.6C262 350.6 272 350.6 277 350.6C272 350.6 262 350.6 257 350.6Z',
  pleased: 'M254 359.2C262 361.4 272 361.4 280 359.2C274 364.6 260 364.6 254 359.2Z',
  'very-happy': 'M250 362.4C259 365.4 275 365.4 284 362.4C277 369 257 369 250 362.4Z',
};

const PARAMS = {
  // sad: brows form a steep roof, lids droop at the outer corners over a downcast look,
  // the handlebar sags and its tips hang.
  sad: {
    browL: { raise: -4, inner: -20, outer: 6, dx: 2 },
    browR: { raise: -4, inner: -20, outer: 6, dx: 2 },
    lidL: { m: 1.5, outer: 6.5, inner: -3 },
    lidR: { m: 1.5, outer: 6.5, inner: -3 },
    lowL: { up: -2 },
    lowR: { up: -2 },
    stache: { tip: 17, spread: -3, mid: -1, hook: 9 },
    pupil: [-2.5, 2.4],
  },
  // unsure: one brow up, the other pressed down, a sideways glance and a lopsided handlebar.
  unsure: {
    browL: { raise: -16, arch: 4, outer: 2 },
    browR: { raise: 6, inner: 5, arch: -1.5 },
    lidL: { m: -6.5 },
    lidR: { m: 2.5, inner: 1.5 },
    lowL: {},
    lowR: { up: -6 },
    stache: { tip: 1, skew: 8.5 },
    pupil: [7, -0.5],
  },
  neutral: { browL: {}, browR: {}, lidL: {}, lidR: {}, lowL: {}, lowR: {}, stache: {}, pupil: [0, 0] },
  // pleased: brows lifted with a happy tilt, the heavy lids open so the eyes are round and
  // awake, the wings of the handlebar turn up over a closed smile.
  pleased: {
    browL: { raise: -10, inner: 1, outer: -5, arch: 3 },
    browR: { raise: -10, inner: 1, outer: -5, arch: 3 },
    lidL: { m: -8 },
    lidR: { m: -8 },
    lowL: { up: -9 },
    lowR: { up: -9 },
    stache: { tip: -15, spread: 5 },
    pupil: [0, -0.5],
  },
  // very-happy: high arched brows, cheeks push the lower lids up so the eyes become domes,
  // the handlebar sweeps right up over an open grin with teeth.
  'very-happy': {
    browL: { raise: -15, arch: 5, outer: -2 },
    browR: { raise: -15, arch: 5, outer: -2 },
    lidL: { m: -11, arch: 2 },
    lidR: { m: -11, arch: 2 },
    lowL: { up: -25 },
    lowR: { up: -25 },
    stache: { tip: -19, spread: 7, mid: -1, hook: -3 },
    pupil: [0, -1.2],
  },
};

/** { 'mouth--sad': d, ... } for every morph part and expression (plus blink lids). */
export function morphTargets() {
  const t = {};
  for (const e of EXPRESSIONS) {
    const p = PARAMS[e];
    t[`mouth--${e}`] = norm(MOUTH[e]);
    t[`teeth--${e}`] = norm(TEETH[e]);
    t[`lower-lip--${e}`] = norm(LIP[e]);
    t[`mustache--${e}`] = stache(p.stache);
    t[`eyebrow-left--${e}`] = brow('left', p.browL);
    t[`eyebrow-right--${e}`] = brow('right', p.browR);
    t[`eyelid-left--${e}`] = lid('left', p.lidL);
    t[`eyelid-right--${e}`] = lid('right', p.lidR);
    t[`lower-lid-left--${e}`] = lowLid('left', p.lowL);
    t[`lower-lid-right--${e}`] = lowLid('right', p.lowR);
  }
  t['eyelid-left--closed'] = lid('left', { m: 14, outer: 1.5, inner: 1.5 });
  t['eyelid-right--closed'] = lid('right', { m: 14, outer: 1.5, inner: 1.5 });
  return t;
}
export const MORPH_PARTS = ['mouth', 'teeth', 'lower-lip', 'mustache', 'eyebrow-left', 'eyebrow-right', 'eyelid-left', 'eyelid-right', 'lower-lid-left', 'lower-lid-right'];
export const pupilOffsets = () => Object.fromEntries(EXPRESSIONS.map((e) => [e, PARAMS[e].pupil]));

// ---------------------------------------------------------------- static art (v3)

const HAIR =
  'M199 339L169 345L180 326L154 327L136 317Q150 312 160 304Q123 299 104 272L125 271L133 259Q104 255 94 236L123 235Q102 220 103 197L84 171L103 178L121 174L102 155Q91 140 96 125L113 96Q109 118 121 135Q134 145 152 151L141 133L145 100Q157 108 166 129L173 132L156 89Q175 101 195 120Q167 81 170 57L187 30Q177 57 198 79Q197 52 222 37L218 60Q220 74 232 80L241 64L254 59L267 65L278 81Q279 62 266 51L237 40L263 34L289 47L302 29L320 20Q306 43 318 61L334 79Q343 93 338 106L357 94Q374 73 365 55L350 46L367 49L383 72Q384 91 371 120L390 109L400 91L403 116L394 136L415 141L422 151L401 153Q421 172 437 150L447 137Q451 170 421 195L441 182Q441 203 421 215Q429 225 423 237Q415 251 399 259Q410 257 421 252Q416 271 401 281L378 295L400 293Q386 306 364 311Q377 310 383 323L365 330L347 329L351 344L326 342L312 306L214 309Z';
const HAIR_FACETS =
  'M178 80L196 91L219 99L238 123L254 166L231 147L214 125L195 112L184 99Z' +
  'M300 53L314 72L323 97L318 118L303 138L283 154L294 129L300 104L294 79Z' +
  'M112 167L137 174L155 166L176 154L195 154L214 166L229 183L204 172L182 176L154 187L133 183Z' +
  'M419 169L406 186L380 198L359 194L331 190L352 177L374 179L397 180Z';

const EAR_L = 'M199 269C188 259 175 259 171 272C167 288 177 310 190 315C198 318 205 309 207 299Z';
const FACE = 'M194 208L200 184L219 175L236 173L261 179L282 174L311 172L329 183L338 208L342 256L338 302L326 333L308 358L282 382L267 394L250 383L226 363L209 338L198 307L190 270Z';
const FACE_LIGHT = 'M214 187L235 175L261 179L282 174L311 172L329 183L337 211L334 251L336 283L325 313L310 331L309 352L279 379L265 380L242 358L227 331L214 294L207 259L209 224Z';
const NOSE = 'M259 268L268 258L265 289L259 307L269 315L284 313L277 322L261 324L248 316L249 307Z';
const SOCKET = 'M196 256C203 244 236 242 252 257C254 273 243 288 224 290C207 290 198 277 196 256Z';
const EYE = 'M198 257C210 249 238 249 250 258C249 272 239 282 225 283C212 283 202 274 198 257Z';
const GOATEE = 'M261 359L273 359L274 368L270 373C275 377 282 379 288 385C291 396 278 409 267 420C259 409 247 402 245 389C245 380 254 379 261 373L259 365Z';

// Front hair: v3's fringe band. The band is one piece; the tuft and the side locks are
// the middle and the two ends of it again, so every id v4 has is a real shape here too.
const HAIRLINE =
  'M191 175C212 151 236 149 264 167C281 153 312 151 333 173L338 203C329 195 329 184 317 178C304 172 284 174 270 180C263 182 256 179 249 178C233 173 218 171 208 184C203 191 202 201 196 207Z';
const TUFT = 'M254 166L264 167L278 160L282 174L270 180L256 179Z';
const SIDE_L = 'M191 175L204 164L208 184L196 207Z';

const LENS = { left: [223.5, 276.5], right: [310.5, 276.5], r: 30.3 };
const BRAIN_WINDOW = 'M198 226C194 168 225 116 267 116C309 116 340 168 336 226C315 215 219 215 198 226Z';

export function headDefs() {
  return [
    el('clipPath', { id: 'face-pupil-left-clip' }, [el('use', { href: '#eye-white-left' })]),
    el('clipPath', { id: 'face-pupil-right-clip' }, [el('use', { href: '#eye-white-right' })]),
    el('clipPath', { id: 'brain-window' }, [el('path', { d: BRAIN_WINDOW })]),
    el('clipPath', { id: 'lens-clip' }, [el('circle', { cx: LENS.left[0], cy: LENS.left[1], r: LENS.r - 1.1 }), el('circle', { cx: LENS.right[0], cy: LENS.right[1], r: LENS.r - 1.1 })]),
    el('clipPath', { id: 'eye-clip' }, [el('use', { href: '#eye-white-left' }), el('use', { href: '#eye-white-right' })]),
  ];
}

// The neck is the outfit's (v3 drew one per outfit), see outfits-v5.mjs.

export function headArt() {
  const T = morphTargets();
  const off = pupilOffsets();
  const eyeX = { left: 225, right: 309 };
  const pupilData = (side) => {
    const o = { id: `pupil-${side}`, 'data-pivot-x': eyeX[side], 'data-pivot-y': 266 };
    for (const e of EXPRESSIONS) {
      if (e === 'neutral') continue;
      o[`data-${e}-dx`] = off[e][0];
      o[`data-${e}-dy`] = off[e][1];
    }
    return o;
  };
  // v3's eye: one solid dark oval, no iris and no white
  const pupil = (side) => ({
    ...el('g', pupilData(side), [el('ellipse', { cx: eyeX[side], cy: 266, rx: 8.8, ry: 10, fill: 'var(--pupil)' })]),
    pupil: side,
  });
  const PIVOT = {
    'eyebrow-left': [227, 229],
    'eyebrow-right': [307, 229],
    'eyelid-left': [225, 256],
    'eyelid-right': [309, 256],
    'lower-lid-left': [225, 280],
    'lower-lid-right': [309, 280],
    mouth: [267, 349],
    teeth: [267, 349],
    'lower-lip': [267, 354],
    mustache: [267, 336],
  };
  const morph = (id, extra = {}) => ({
    ...el('path', { id, 'data-pivot-x': PIVOT[id][0], 'data-pivot-y': PIVOT[id][1], d: T[`${id}--neutral`], ...extra }),
    morph: id,
  });

  // v4's glint, moved with the lens
  const GLINT_L = 'M197 273.5L220 247.5L226 250L201 278.5ZM204 283.5L230 253.5L232 255L206.5 285.5Z';
  const lensRing = (id, [cx, cy]) => el('circle', { id, cx, cy, r: LENS.r, fill: 'var(--lens)', 'fill-opacity': 0.22 });

  return G(
    'head',
    {},
    G('hair', {}, A('hair-back', { 'data-pivot-x': CX, 'data-pivot-y': 190 }, P(HAIR, 'hair'), P(HAIR_FACETS, 'hair-mid'))),
    A('ears', {}, P(EAR_L + mir(EAR_L), 'skin')),
    A('face', {}, P(FACE, 'skin'), P(FACE_LIGHT, 'skin-hi')),
    // kept so the ids stay stable; the site draws nothing into it any more
    G('brain-slot', { 'clip-path': 'url(#brain-window)', 'data-x': 195, 'data-y': 116, 'data-width': 144, 'data-height': 110 }),
    G(
      'face-features',
      { 'data-turn-max-x': 8, 'data-turn-max-y': 5 },
      A('eye-sockets', {}, P(SOCKET + mir(SOCKET), 'skin')),
      A('nose', {}, P(NOSE, 'skin')),
      A('eye-whites', { fill: 'var(--eye-white)' }, el('path', { id: 'eye-white-left', d: norm(EYE) }), el('path', { id: 'eye-white-right', d: mir(EYE) })),
      G(
        'pupils',
        {},
        G(null, { 'clip-path': 'url(#face-pupil-left-clip)' }, pupil('left')),
        G(null, { 'clip-path': 'url(#face-pupil-right-clip)' }, pupil('right')),
      ),
      G('lower-lids', { fill: 'var(--eye-white)', 'clip-path': 'url(#eye-clip)' }, morph('lower-lid-left'), morph('lower-lid-right')),
      G('eyelids', { fill: 'var(--skin)' }, morph('eyelid-left'), morph('eyelid-right')),
      morph('mouth', { fill: 'var(--mouth)' }),
      morph('teeth', { fill: 'var(--teeth)' }),
      morph('lower-lip', { fill: 'var(--lip)' }),
      morph('mustache', { fill: 'var(--hair)' }),
      A('goatee', { 'data-pivot-x': CX, 'data-pivot-y': 359 }, P(GOATEE, 'hair')),
      G('eyebrows', { fill: 'var(--hair)' }, morph('eyebrow-left'), morph('eyebrow-right')),
      A(
        'glasses',
        { 'data-pivot-x': CX, 'data-pivot-y': LENS.left[1], fill: 'none', stroke: 'var(--wire)', 'stroke-width': 2.2 },
        el('path', { id: 'frame-arm-left', d: 'M193.4 271.5L177 274.5' }),
        el('path', { id: 'frame-arm-right', d: 'M340.6 271.5L357 274.5' }),
        lensRing('frame-left', LENS.left),
        lensRing('frame-right', LENS.right),
        el('path', { id: 'frame-bridge', d: 'M253.6 273.5C258 265.5 276 265.5 280.4 273.5' }),
        G(
          'glasses-glint',
          { 'data-pivot-x': CX, 'data-pivot-y': LENS.left[1], 'clip-path': 'url(#lens-clip)', fill: 'var(--glint)', 'fill-opacity': 0.34, stroke: 'none' },
          el('path', { id: 'glint-left', d: norm(GLINT_L) }),
          el('path', { id: 'glint-right', d: mapPts(GLINT_L, (x, y) => [x + LENS.right[0] - LENS.left[0], y]) }),
        ),
      ),
    ),
    A(
      'hair-front',
      { 'data-pivot-x': CX, 'data-pivot-y': 150 },
      P(norm(SIDE_L) + mir(SIDE_L), 'hair', { id: 'hair-sides' }),
      P(norm(HAIRLINE), 'hair', { id: 'hairline' }),
      P(norm(TUFT), 'hair', { id: 'hair-tuft' }),
    ),
  );
}
