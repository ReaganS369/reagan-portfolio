// Shared head, face, morph targets, neck and hands (identical in both outfits).
import { A, G, J, P, cres, el, mapPts, mirror, norm, poly, r1 } from './lib.mjs';
import { HAIR_HOLES, HAIR_OUTER } from './traced.mjs';

export const CX = 268; // face centre line
const M2 = CX * 2;
const mir = (d) => mirror(d, M2);
const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));

export const EXPRESSIONS = ['sad', 'unsure', 'neutral', 'pleased', 'very-happy'];

// ---------------------------------------------------------------- morph parts
// Every variant of a part is produced from the same point list, so the command
// sequence and point count are identical by construction.

const BROW = [[254, 241], [253, 228.5], [243, 224], [232, 220], [221, 221], [213, 222], [207, 230], [201, 244], [208, 237], [213, 233], [220, 232.5], [232, 232.5], [244, 238], [254, 241]];
function brow(side, { raise = 0, inner = 0, outer = 0, arch = 0, dx = 0 } = {}) {
  const pts = BROW.map(([x, y]) => {
    const w = clamp((x - 201) / 53);
    return [x + dx, y + raise + inner * w + outer * (1 - w) - arch * Math.sin(Math.PI * w)];
  });
  const m = (side === 'right' ? pts.map(([x, y]) => [M2 - x, y]) : pts).map((p) => p.map(r1).join(' '));
  return `M${m[0]}L${m[1]}C${m[2]} ${m[3]} ${m[4]}C${m[5]} ${m[6]} ${m[7]}C${m[8]} ${m[9]} ${m[10]}C${m[11]} ${m[12]} ${m[13]}Z`;
}

// Upper lid: fixed top arc over the eye, movable lid margin underneath.
const LID = [[202.5, 275.5], [208, 262.5], [219, 257], [228, 257], [238, 257], [247, 263.5], [250.5, 276.5], [242, 273.6], [235, 273.2], [227, 273.6], [219, 274], [210, 274.8], [202.5, 275.5]];
function lid(side, { m = 0, outer = 0, inner = 0, arch = 0 } = {}) {
  const p = LID.map((q) => [...q]);
  p[0][1] += outer;
  p[12][1] += outer;
  p[6][1] += inner;
  p[7][1] += m * 0.8 + inner * 0.3 - arch * 0.6;
  p[8][1] += m - arch;
  p[9][1] += m - arch;
  p[10][1] += m + outer * 0.3 - arch;
  p[11][1] += m * 0.7 + outer * 0.7 - arch * 0.5;
  const q = (side === 'right' ? p.map(([x, y]) => [M2 - x, y]) : p).map((v) => v.map(r1).join(' '));
  return `M${q[0]}C${q[1]} ${q[2]} ${q[3]}C${q[4]} ${q[5]} ${q[6]}C${q[7]} ${q[8]} ${q[9]}C${q[10]} ${q[11]} ${q[12]}Z`;
}

const LOW = [[204.5, 277.5], [214, 284], [239, 284], [248.5, 278.5], [240, 289.5], [214, 289.5], [204.5, 277.5]];
function lowLid(side, { up = 0 } = {}) {
  const p = LOW.map((q) => [...q]);
  p[1][1] += up;
  p[2][1] += up;
  p[4][1] += up * 0.2;
  p[5][1] += up * 0.2;
  const q = (side === 'right' ? p.map(([x, y]) => [M2 - x, y]) : p).map((v) => v.map(r1).join(' '));
  return `M${q[0]}C${q[1]} ${q[2]} ${q[3]}C${q[4]} ${q[5]} ${q[6]}Z`;
}

const STACHE =
  'M268 329.5C264 324.5 254 323.5 245 328C235 332.5 226 339.5 215 340.5C208 341 203 337 203.5 328.5C198 336 201 346.5 212 347.5C223 348.5 238 344 250 340.5C257 338.5 263 338 268 341' +
  'C273 338 279 338.5 286 340.5C298 344 313 348.5 324 347.5C335 346.5 338 336 332.5 328.5C333 337 328 341 321 340.5C310 339.5 301 332.5 291 328C282 323.5 272 324.5 268 329.5Z';
// The mustache carries most of the mood at small sizes: the whole wing swings,
// not just the tip. tip > 0 droops both sides, skew > 0 drops the screen-right side,
// hook > 0 lets the curled tips hang instead of hooking up.
function stache({ tip = 0, spread = 0, mid = 0, skew = 0, hook = 0 } = {}) {
  return mapPts(STACHE, (x, y) => {
    const d = Math.abs(x - CX);
    const side = Math.sign(x - CX);
    const w = clamp((d - 10) / 58) ** 1.15;
    const isTip = d > 62 && y < 330;
    return [x + side * spread * w, y + (tip + skew * side) * w + mid * (1 - w) + (isTip ? hook : 0)];
  });
}

// Neutral is the reference look and must not change. The others are pushed far
// enough to read on a head about 150px tall.
const MOUTH = {
  sad: 'M250 352.5C259 342.5 277 342.5 286 352.5C277 346.5 259 346.5 250 352.5Z',
  unsure: 'M257 347C263 346.6 274 343.8 282 343C274 346.4 263 349.6 257 347Z',
  neutral: 'M254 345.2C260 343.8 276 343.8 282 345.2C276 347.6 260 347.6 254 345.2Z',
  pleased: 'M246 341C256 351 280 351 290 341C280 355 256 355 246 341Z',
  'very-happy': 'M239 338C252 343.5 284 343.5 297 338C286 357.5 250 357.5 239 338Z',
};
// Teeth only show in the open grin; every other target is a zero-height sliver on the mouth line.
const TEETH = {
  sad: 'M256 346C262 346 274 346 280 346C274 346 262 346 256 346Z',
  unsure: 'M258 346C263 346 273 345 279 345C273 345 263 346 258 346Z',
  neutral: 'M256 345.7C262 345.7 274 345.7 280 345.7C274 345.7 262 345.7 256 345.7Z',
  pleased: 'M254 347C262 349 274 349 282 347C274 349 262 349 254 347Z',
  'very-happy': 'M246 340.5C256 344.5 280 344.5 290 340.5C282 350 254 350 246 340.5Z',
};
const LIP = {
  sad: 'M254 354.5C261 348.5 275 348.5 282 354.5C276 361 260 361 254 354.5Z',
  unsure: 'M258.5 350.6C264 350.2 273 347.8 280 347C274.5 353.4 264 355.6 258.5 350.6Z',
  neutral: 'M256 348.6C262 347.6 274 347.6 280 348.6C275 354.4 261 354.4 256 348.6Z',
  pleased: 'M255 353.5C262 356.5 274 356.5 281 353.5C275 360.5 261 360.5 255 353.5Z',
  'very-happy': 'M252 355C260 358.5 276 358.5 284 355C277 362 259 362 252 355Z',
};

const PARAMS = {
  // sad: brows form a steep roof clear of the glasses, lids droop at the outer corners but the
  // eyes stay open with a downcast look, the mustache sags and its tips hang.
  sad: {
    browL: { raise: -5, inner: -21, outer: 5, dx: 3 },
    browR: { raise: -5, inner: -21, outer: 5, dx: 3 },
    lidL: { m: 1.2, outer: 5.5, inner: -2 },
    lidR: { m: 1.2, outer: 5.5, inner: -2 },
    lowL: { up: 1 },
    lowR: { up: 1 },
    stache: { tip: 17, spread: -3, mid: -2, hook: 9 },
    pupil: [-3, 3.2],
  },
  // unsure: one brow up, the other pressed down, a sideways glance and a lopsided mustache.
  unsure: {
    browL: { raise: -17, arch: 5, outer: 2 },
    browR: { raise: 5, inner: 5, arch: -1.6 },
    lidL: { m: -3.4 },
    lidR: { m: 1.4 },
    lowL: {},
    lowR: { up: -1.6 },
    stache: { tip: 1, skew: 8.5 },
    pupil: [7.5, -1],
  },
  neutral: { browL: {}, browR: {}, lidL: {}, lidR: {}, lowL: {}, lowR: {}, stache: {}, pupil: [0, 0] },
  // pleased: brows clearly lifted with a happy tilt, eyes open and awake (never the closed
  // crescents, which belong to very-happy), mustache wings turned up over a closed smile.
  pleased: {
    browL: { raise: -10, inner: 1, outer: -5, arch: 3.5 },
    browR: { raise: -10, inner: 1, outer: -5, arch: 3.5 },
    lidL: { m: -6 },
    lidR: { m: -6 },
    lowL: { up: -4.5 },
    lowR: { up: -4.5 },
    stache: { tip: -15, spread: 5, mid: 0 },
    pupil: [0, -0.5],
  },
  // very-happy: high arched brows, cheeks push the lower lids into smiling crescents,
  // mustache swept right up over an open grin with teeth.
  'very-happy': {
    browL: { raise: -15, arch: 5, outer: -2 },
    browR: { raise: -15, arch: 5, outer: -2 },
    lidL: { m: -5, arch: 4 },
    lidR: { m: -5, arch: 4 },
    lowL: { up: -13 },
    lowR: { up: -13 },
    stache: { tip: -18, spread: 7, mid: -1, hook: -3 },
    pupil: [0, -2],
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
  t['eyelid-left--closed'] = lid('left', { m: 10.4, outer: 1.6, inner: 1.4 });
  t['eyelid-right--closed'] = lid('right', { m: 10.4, outer: 1.6, inner: 1.4 });
  return t;
}
export const MORPH_PARTS = ['mouth', 'teeth', 'lower-lip', 'mustache', 'eyebrow-left', 'eyebrow-right', 'eyelid-left', 'eyelid-right', 'lower-lid-left', 'lower-lid-right'];
export const pupilOffsets = () => Object.fromEntries(EXPRESSIONS.map((e) => [e, PARAMS[e].pupil]));

// ---------------------------------------------------------------- static art

const FACE =
  'M268 162C302 162 332 172 338.5 204C342 230 342.5 262 340 290C337 318 329 341 315 359C303 375 286 389 268 391.5C250 389 233 375 221 359C207 341 199 318 196 290C193.5 262 194 230 197.5 204C204 172 234 162 268 162Z';

const EAR_L = 'M199 262C190 251 176 253 172.5 268C170 284 177 306 188 317.5C194 322.5 200 316 200 305Z';
const EAR_L_IN = 'M193.5 271C186 266 180 270 180 279C181 291 186 302 192 308C189.5 296 189.5 284 193.5 271Z';

// Big hair mass: silhouette traced from the reference (see traced.mjs), with
// the three gaps where the background shows through the locks.
const HAIR_BACK = HAIR_OUTER + HAIR_HOLES;

// Layered paper locks inside the mass (mid tone) and a few sharp sheen slivers.
const HAIR_MID = [
  cres([242, 142], [178, 86], -0.44, -0.08),
  cres([214, 170], [130, 118], -0.4, -0.06),
  cres([200, 206], [110, 190], -0.34, -0.04),
  cres([198, 246], [122, 266], -0.3, -0.04),
  cres([268, 144], [256, 60], 0.22, -0.16),
  cres([294, 142], [354, 82], 0.44, 0.08),
  cres([322, 168], [404, 110], 0.4, 0.06),
  cres([338, 202], [434, 182], 0.34, 0.04),
  cres([342, 244], [418, 262], 0.3, 0.04),
].join('');
const HAIR_HI = [
  cres([230, 126], [188, 88], -0.3, -0.16),
  cres([304, 126], [346, 86], 0.3, 0.16),
  cres([204, 164], [146, 128], -0.28, -0.16),
  cres([332, 164], [390, 122], 0.28, 0.16),
].join('');

// Front hair: fringe band with sideburns, the forehead tuft and the locks over the ears.
const HAIRLINE =
  'M186 268L184 232Q186 204 198 180Q208 166 228 160Q248 156 268 159Q290 155 312 160Q332 166 342 180Q352 204 354 236L350 268L342 264L342 238Q337 220 337 208Q337 195 330 183Q322 174 304 170.5L290 170Q287 168 281 169.5Q275 171 270 175Q262 171 249 170Q236 170 223 174Q215 178 209 185Q204 197 203.5 209Q203 219 198 230L198.5 250L196 264Z';
const TUFT = 'M256 165L284 165Q285 183 262 196Q270 185 262 178Q258 174 256 165Z';
const SIDE_L = 'M197 214Q176 226 170 256Q181 246 187 250Q178 264 181 284Q193 270 198 256Q203 236 197 214Z';

const BRAIN_WINDOW = 'M199 226C195 168 226 116 268 116C310 116 341 168 337 226C316 215 220 215 199 226Z';

export function headDefs() {
  return [
    el('clipPath', { id: 'face-pupil-left-clip' }, [el('use', { href: '#eye-white-left' })]),
    el('clipPath', { id: 'face-pupil-right-clip' }, [el('use', { href: '#eye-white-right' })]),
    el('clipPath', { id: 'brain-window' }, [el('path', { d: BRAIN_WINDOW })]),
    el('clipPath', { id: 'lens-clip' }, [el('circle', { cx: 225.5, cy: 279, r: 29.4 }), el('circle', { cx: 310.5, cy: 279, r: 29.4 })]),
  ];
}

export function neckArt() {
  return A(
    'neck',
    {},
    P('M232 350L304 350L305 440L324 470L268 498L212 470L231 440Z', 'skin'),
    P('M232 350L304 350L305 398L290 412L268 421L246 412L231 398Z', 'skin-shadow'),
    P('M293 398L305 392L305 440L324 470L302 482L297 436Z', 'skin-shadow'),
    P('M240 416L252 421L247 470L235 464Z', 'skin-hi'),
  );
}

export function headArt() {
  const T = morphTargets();
  const off = pupilOffsets();
  const pupilData = (side) => {
    const o = { id: `pupil-${side}`, 'data-pivot-x': side === 'left' ? 227 : 309, 'data-pivot-y': 274.5 };
    for (const e of EXPRESSIONS) {
      if (e === 'neutral') continue;
      o[`data-${e}-dx`] = off[e][0];
      o[`data-${e}-dy`] = off[e][1];
    }
    return o;
  };
  const pupil = (side) => {
    const cx = side === 'left' ? 227 : 309;
    return {
      ...el('g', pupilData(side), [el('circle', { cx, cy: 274.5, r: 8.4, fill: 'var(--iris)' }), el('circle', { cx, cy: 274.5, r: 3.8, fill: 'var(--pupil)' })]),
      pupil: side,
    };
  };
  const PIVOT = {
    'eyebrow-left': [228, 231],
    'eyebrow-right': [308, 231],
    'eyelid-left': [227, 264],
    'eyelid-right': [309, 264],
    'lower-lid-left': [227, 284],
    'lower-lid-right': [309, 284],
    mouth: [268, 345.5],
    teeth: [268, 345.5],
    'lower-lip': [268, 351],
    mustache: [268, 336],
  };
  const morph = (id, extra = {}) => ({
    ...el('path', { id, 'data-pivot-x': PIVOT[id][0], 'data-pivot-y': PIVOT[id][1], d: T[`${id}--neutral`], ...extra }),
    morph: id,
  });

  const EYE_W = 'M207 275.5C214 267.5 238 267 246.5 276.5C238 284 215 284 207 275.5Z';
  const SOCKET = 'M198 268C203 250 222 244 238 246C249 248 255 256 256 268C257 276 253 284 247 288C240 292 214 292 207 288C201 284 197 276 198 268Z';
  const GLINT_L = 'M199 276L222 250L228 252.5L203 281ZM206 286L232 256L234 257.5L208.5 288Z';

  return G(
    'head',
    {},
    G(
      'hair',
      {},
      A('hair-back', { 'data-pivot-x': CX, 'data-pivot-y': 190 }, P(HAIR_BACK, 'hair', { 'fill-rule': 'evenodd' }), P(HAIR_MID, 'hair-mid'), P(HAIR_HI, 'hair-hi')),
    ),
    A('ears', {}, P(EAR_L + mir(EAR_L), 'skin'), P(EAR_L_IN + mir(EAR_L_IN), 'skin-shadow')),
    A(
      'face',
      {},
      P(FACE, 'skin'),
      P('M338.5 204C342 230 342.5 262 340 290C337 318 329 341 315 359C303 375 286 389 268 391.5L280 378L300 357L315 328L323 292L326 252L329 204Z', 'skin-shadow'),
      P(poly([[216, 198], [250, 184], [288, 186], [304, 204], [292, 224], [252, 219], [222, 226]]), 'skin-hi'),
      P(poly([[203, 298], [230, 304], [242, 326], [226, 344], [210, 330]]), 'skin-hi'),
    ),
    G('brain-slot', { 'clip-path': 'url(#brain-window)', 'data-x': 196, 'data-y': 116, 'data-width': 144, 'data-height': 110 }),
    G(
      'face-features',
      { 'data-turn-max-x': 8, 'data-turn-max-y': 5 },
      A('eye-sockets', {}, P(SOCKET + mir(SOCKET), 'skin-shadow')),
      A(
        'nose',
        {},
        P(poly([[271, 250], [278, 256], [280, 298], [289, 312], [286, 323], [277, 314], [273, 300]]), 'skin-shadow'),
        P(poly([[265, 252], [270, 252], [272, 300], [276, 311], [272, 319], [265, 319], [261, 311], [264, 300]]), 'skin-hi'),
        P(poly([[251, 316], [257, 308], [259, 319], [254, 323]]), 'skin-shadow'),
        P('M252 322L260 318.5L268 324L276 318.5L285 322L281 328.5L274 324.5L268 330L262 324.5L255 328.5Z', 'skin-deep'),
      ),
      A('eye-whites', { fill: 'var(--eye-white)' }, el('path', { id: 'eye-white-left', d: norm(EYE_W) }), el('path', { id: 'eye-white-right', d: mir(EYE_W) })),
      G(
        'pupils',
        {},
        G(null, { 'clip-path': 'url(#face-pupil-left-clip)' }, pupil('left')),
        G(null, { 'clip-path': 'url(#face-pupil-right-clip)' }, pupil('right')),
      ),
      G(
        'lower-lids',
        { fill: 'var(--skin)' },
        { ...el('use', { href: '#lower-lid-left', y: -1.6, fill: 'var(--skin-shadow)' }), echo: 'lower-lid-left' },
        morph('lower-lid-left'),
        { ...el('use', { href: '#lower-lid-right', y: -1.6, fill: 'var(--skin-shadow)' }), echo: 'lower-lid-right' },
        morph('lower-lid-right'),
      ),
      G(
        'eyelids',
        { fill: 'var(--skin)' },
        { ...el('use', { href: '#eyelid-left', y: 2.5, fill: 'var(--lash)' }), echo: 'eyelid-left' },
        morph('eyelid-left'),
        { ...el('use', { href: '#eyelid-right', y: 2.5, fill: 'var(--lash)' }), echo: 'eyelid-right' },
        morph('eyelid-right'),
      ),
      morph('mouth', { fill: 'var(--mouth)' }),
      morph('teeth', { fill: 'var(--teeth)' }),
      morph('lower-lip', { fill: 'var(--lip)' }),
      morph('mustache', { fill: 'var(--hair)' }),
      A(
        'goatee',
        { 'data-pivot-x': CX, 'data-pivot-y': 356 },
        P('M264 353L272 353L273 366C278 373 286 377 293.5 376C294 386 290 395 285 403C280 411 274 419 268 427C262 419 256 411 251 403C246 395 242 386 242.5 376C250 377 258 373 263 366Z', 'hair'),
        P(poly([[273, 373], [284, 381], [283, 396], [270, 420], [276, 396], [275, 383]]), 'hair-mid'),
      ),
      G('eyebrows', { fill: 'var(--hair)' }, morph('eyebrow-left'), morph('eyebrow-right')),
      A(
        'glasses',
        { 'data-pivot-x': CX, 'data-pivot-y': 274, fill: 'none', stroke: 'var(--wire)', 'stroke-width': 2.2 },
        el('path', { id: 'frame-arm-left', d: 'M195.5 275L180 271' }),
        el('path', { id: 'frame-arm-right', d: 'M340.5 275L356 271' }),
        el('circle', { id: 'frame-left', cx: 225.5, cy: 279, r: 30.5, fill: 'var(--lens)', 'fill-opacity': 0.3 }),
        el('circle', { id: 'frame-right', cx: 310.5, cy: 279, r: 30.5, fill: 'var(--lens)', 'fill-opacity': 0.3 }),
        el('path', { id: 'frame-bridge', d: 'M255.4 274C260 265.5 276 265.5 280.6 274' }),
        G(
          'glasses-glint',
          { 'data-pivot-x': CX, 'data-pivot-y': 279, 'clip-path': 'url(#lens-clip)', fill: 'var(--glint)', 'fill-opacity': 0.34, stroke: 'none' },
          el('path', { id: 'glint-left', d: norm(GLINT_L) }),
          el('path', { id: 'glint-right', d: mapPts(GLINT_L, (x, y) => [x + 85, y]) }),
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

// ---------------------------------------------------------------- hands
// Hand art is in hand-local units: wrist at 0,0, fingers along +x, thumb at -y.
// Finger pivots are local too (same joints as the v3 T-pose cutouts).

const FINGERS = [
  ['thumb', [21, -12], 'M12 -11Q17 -20 24 -25L34 -35Q38 -38 41 -35Q44 -32 41 -28L36 -19Q29 -11 25 -7Z', 'M24 -24L34 -34Q37 -36 39 -34L34 -26L27 -19Z'],
  ['index', [44, -10], 'M40 -13L55 -17L71 -22Q76 -24 79 -20Q82 -16 77 -13L59 -6L44 -3Z', 'M56 -15L72 -21Q76 -22 78 -19L63 -13L52 -11Z'],
  ['middle', [47, -2], 'M45 -5L65 -9L81 -11Q86 -12 88 -8Q90 -4 84 -2L65 2L45 5Z', 'M61 -6L81 -10Q85 -11 87 -8L73 -5L61 -3Z'],
  ['ring', [47, 7], 'M44 4L64 2L78 1Q83 1 85 5Q86 9 81 11L64 13L44 14Z', 'M61 5L78 3Q82 2 83 5L69 7L61 8Z'],
  ['little', [42, 15], 'M39 13L56 14L69 16Q74 17 73 21Q72 25 67 24L53 22L39 20Z', 'M53 16L68 17Q71 18 71 20L60 19Z'],
];

export const HAND_SCALE = [1.42, 1.3];

/** Open hand with finger joints. flip = -1 for the screen-left hand (mirrors the thumb side). */
export function openHand(side, wrist, angle) {
  const flip = side === 'left' ? -1 : 1;
  return G(
    `hand-${side}`,
    {
      display: 'none',
      'data-joint': `joint-${side}-wrist`,
      'data-shape': 'open',
      transform: `translate(${wrist[0]} ${wrist[1]}) rotate(${r1(angle)}) scale(${HAND_SCALE[0]} ${HAND_SCALE[1] * flip})`,
    },
    ...FINGERS.map(([name, pivot, base, hi]) => J(`joint-${side}-${name}`, pivot, A(`${name}-${side}`, {}, P(base, 'skin'), P(hi, 'skin-hi')))),
    A(
      `palm-${side}`,
      {},
      P('M-10 -9L3 -9L18 -15L31 -16L43 -13Q49 -11 51 -5L53 6Q53 13 45 17L34 21L21 19L8 13L3 9L-10 9Z', 'skin'),
      P('M-8 -5.3L3 -5.3L8 -7L21 -12L33 -12L42 -8L44 1L40 12L33 16L22 14L13 10L6 6L-8 0Z', 'skin-hi'),
      P('M22 -11L28 -10L37 -3L40 6L36 8L31 1L24 -4L18 -6Z', 'skin'),
    ),
  );
}

/** Loose curled hand (no finger joints): chin rest, relaxed hang. */
export function curlHand(side, wrist, angle) {
  const flip = side === 'left' ? -1 : 1;
  return {
    ...G(
      `hand-${side}-curl`,
      {
        display: 'none',
        'data-joint': `joint-${side}-wrist`,
        'data-shape': 'curl',
        transform: `translate(${wrist[0]} ${wrist[1]}) rotate(${r1(angle)}) scale(${HAND_SCALE[0]} ${HAND_SCALE[1] * flip})`,
      },
      P('M-10 -9L4 -10L19 -17L35 -18L49 -13L56 -3L55 9L47 17L33 20L18 16L4 10L-10 9Z', 'skin'),
      P('M6 -6L20 -13L34 -14L45 -9L49 -1L38 -4L24 -3L10 0Z', 'skin-hi'),
      P('M44 -11L56 -3L55 9L47 17L41 16L48 8L49 0L41 -8Z', 'skin-shadow'),
      P('M33 20L47 17L43 11L31 13Z', 'skin-shadow'),
      P('M15 -15L27 -26Q32 -29 37 -26L43 -20Q46 -14 40 -10L30 -7L22 -8Z', 'skin'),
      P('M27 -24Q32 -27 36 -24L39 -20L31 -16Z', 'skin-hi'),
    ),
    art: true,
  };
}

// Relaxed hang, seen from the side: the palm faces the thigh, so the view is the back of
// the hand with the fingers loosely open and gently bent towards the thigh (+y) and the
// thumb lying forward along the index finger. No finger joints. Same wrist stub as the
// other hand shapes, so it seats in the cuff / on the bare forearm the same way.
const RELAXED_FINGERS = [
  // [base, shadow on the thigh side, highlight]
  ['M32 4L55 6L66 10Q71 12 71 16Q70 20 65 19L52 15L32 13Z', 'M32 10L53 12L65 16Q68 18 65 19L52 15L32 13Z', 'M36 6L54 8L64 12L52 10L36 9Z'],
  ['M32 -2L58 -1L71 4Q76 6 75 10Q74 14 69 12L55 8L32 6Z', 'M32 3L56 5L70 9Q73 11 69 12L55 8L32 6Z', 'M36 0L57 1L69 6L56 4L36 3Z'],
  ['M32 -9L55 -8L68 -4Q73 -2 72 2Q71 6 66 4L53 0L32 -1Z', 'M32 -4L54 -3L67 1Q70 3 66 4L53 0L32 -1Z', 'M36 -7L54 -6L66 -2L53 -4L36 -4.5Z'],
  ['M32 -15L50 -14L60 -11Q65 -9 64 -5Q63 -2 58 -3L48 -6L32 -7Z', 'M32 -10L49 -9L59 -6Q62 -4 58 -3L48 -6L32 -7Z', 'M36 -13L49 -12L58 -9L48 -10L36 -10.5Z'],
];

export function relaxedHand(side, wrist, angle) {
  const flip = side === 'left' ? -1 : 1;
  return {
    ...G(
      `hand-${side}-relaxed`,
      {
        display: 'none',
        'data-joint': `joint-${side}-wrist`,
        'data-shape': 'relaxed',
        transform: `translate(${wrist[0]} ${wrist[1]}) rotate(${r1(angle)}) scale(${HAND_SCALE[0]} ${HAND_SCALE[1] * flip})`,
      },
      ...RELAXED_FINGERS.flatMap(([base, shade, hi]) => [P(base, 'skin'), P(shade, 'skin-shadow'), P(hi, 'skin-hi')]),
      // back of the hand, over the finger roots
      P('M-10 -9L4 -10L20 -14L34 -16L40 -13L42 -4L42 8L38 13L22 12L4 9L-10 9Z', 'skin'),
      P('M6 -6L20 -10L33 -12L37 -8L25 -5L10 -1Z', 'skin-hi'),
      P('M38 -14L40 -13L42 -4L42 8L38 13L36 12L39 6L39 -5Z', 'skin-shadow'),
      // thumb, forward along the index finger
      P('M4 4L20 8L35 11L44 14Q49 17 48 21Q46 24 41 22L31 19L17 15L4 10Z', 'skin'),
      P('M10 6.5L21 9.5L35 13L43 16.5L33 14.5L19 11.5Z', 'skin-hi'),
    ),
    art: true,
  };
}
