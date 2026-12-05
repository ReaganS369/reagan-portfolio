// Outfit layers. Both outfits fill the same slots on the same skeleton, so the
// two rigs line up joint for joint. "left"/"right" are screen sides.
import { A, G, P, el, frame, lp, mirror, poly, r1 } from './lib.mjs';

/** Shared skeleton. v3 pivots are kept as they were; the foot joints are new. */
export const PV = {
  pelvis: [264, 993],
  torso: [266, 914],
  collar: [267, 453],
  neck: [265, 473],
  head: [267, 375],
  chest: [266, 900],
  shoulder: { left: [129, 509], right: [410, 509] },
  shoulderGroup: { left: [205, 470], right: [335, 470] },
  elbow: { left: [101, 743], right: [448, 741] },
  wrist: { left: [108, 915], right: [425, 915] },
  hip: { left: [178, 1017], right: [349, 1017] },
  knee: { left: [177, 1328], right: [352, 1328] },
  ankle: { left: [171, 1550], right: [365, 1550] },
  foot: { left: [172, 1694], right: [364, 1694] },
  lapel: { left: [188, 459], right: [348, 459] },
  tail: { left: [119, 1036], right: [420, 1036] },
  pocket: { left: [139, 902], right: [396, 905] },
};

export const SIDES = ['left', 'right'];
const out = (side) => (side === 'left' ? 1 : -1);
export const FR = Object.fromEntries(
  SIDES.map((s) => [
    s,
    {
      up: frame(PV.shoulder[s], PV.elbow[s], out(s)),
      fo: frame(PV.elbow[s], PV.wrist[s], out(s)),
      th: frame(PV.hip[s], PV.knee[s], out(s)),
      si: frame(PV.knee[s], PV.ankle[s], out(s)),
      an: frame(PV.ankle[s], PV.foot[s], out(s)),
    },
  ]),
);

const BODY2 = 540; // torso mirror axis * 2
export const FEET2 = 536; // feet mirror axis * 2
export const bySide = (side, d, axis2 = BODY2) => (side === 'left' ? d : mirror(d, axis2));
export const both = (d, axis2 = BODY2) => d + mirror(d, axis2);
export const pivotAttrs = (p) => ({ 'data-pivot-x': p[0], 'data-pivot-y': p[1] });

/** Thin strip hugging one edge of a limb: the edge points plus the same points pulled w toward the bone. */
export const rim = (fr, pts, w) => lp(fr, [...pts, ...pts.map(([a, v]) => [a, v - Math.sign(v) * w]).reverse()]);
/** The same for a round joint cap at distance a along the bone; dir +1 bulges away from the limb's start. */
function capRim(fr, a, r, w, dir) {
  const ring = (rad) => Array.from({ length: 9 }, (_, i) => [a + dir * rad * Math.sin((i * Math.PI) / 8), rad * Math.cos((i * Math.PI) / 8)]);
  return lp(fr, [...ring(r), ...ring(r - w).reverse()]);
}
/** Mirror a one-sided profile to the other side of the bone, reversed, for closing an outline. */
export const flip = (pts) => pts.map(([a, v]) => [a, -v]).reverse();

// =============================================================== FORMAL

export const FORMAL_VARS = {
  bg: '#FFFFFF',
  coat: '#0E0E11',
  'coat-shadow': '#1A1A1F',
  'coat-hi': '#2C2D33',
  shirt: '#17171A',
  'shirt-hi': '#222226',
  pants: '#121215',
  'pants-hi': '#1E1E23',
  boot: '#0B0B0D',
  'boot-hi': '#27282D',
  sole: '#1C1C20',
  lace: '#74787F',
  'coat-in': '#08080A',
  'coat-edge': '#3A3B43',
};

export function formal() {
  const s = {};

  // ---- coat back and tails (behind the legs)
  s.coatBackCenter = A(
    'coat-back-center',
    {},
    P(poly([[124, 900], [416, 900], [440, 1100], [448, 1513], [94, 1513], [100, 1100]]), 'coat-in'),
  );
  const TAIL = poly([[126, 928], [100, 990], [84, 1150], [70, 1300], [58, 1450], [52, 1535], [90, 1560], [94, 1513], [102, 1300], [110, 1100], [120, 960]]);
  const TAIL_PLANE = poly([[110, 1100], [102, 1300], [94, 1513], [90, 1560], [84, 1556], [93, 1300], [101, 1100]]);
  const TAIL_HI = poly([[92, 1070], [97, 1072], [77, 1400], [63, 1526], [58, 1523], [71, 1396]]) + poly([[52, 1535], [90, 1560], [91, 1553], [56, 1530]]);
  for (const side of SIDES) {
    s[`coatTail_${side}`] = A(`coat-tail-${side}`, {}, P(bySide(side, TAIL, 542), 'coat'), P(bySide(side, TAIL_PLANE, 542), 'coat-shadow'), P(bySide(side, TAIL_HI, 542), 'coat-hi'));
  }

  // ---- joggers and boots. Widths follow the reference: baggy at the hip, about 78 at the
  // knee, ballooning again above a tight cuff.
  s.pelvis = A('jogger-pelvis', {}, P('M134 884L400 884L408 950L407 1017A58 58 0 0 1 311 1061L262 1052L216 1061A58 58 0 0 1 120 1017L121 950Z', 'pants'));
  s.drawstring = A(
    'drawstring',
    {},
    P(poly([[244, 914], [250, 914], [249, 996], [243, 1000]]) + poly([[274, 914], [280, 914], [284, 998], [278, 1001]]), 'pants-hi'),
    P(poly([[243, 1000], [249, 996], [249, 1009], [244, 1011]]) + poly([[278, 1001], [284, 998], [285, 1011], [279, 1013]]), 'lace'),
  );
  const FOOT = 'M135 1694A37 37 0 0 1 209 1694L210 1730L200 1746L186 1752L182 1774L154 1782L108 1785L80 1779L74 1768L75 1749L82 1733L112 1703Z';
  const SOLE = 'M74 1768L80 1779L108 1785L154 1782L182 1774L186 1752L200 1746L210 1730L211 1741L203 1755L191 1761L187 1783L156 1791L107 1794L76 1788L70 1773Z';
  const TOE_HI = 'M84 1747L99 1727L127 1716L115 1729L102 1742L91 1758Z';
  for (const side of SIDES) {
    const { th, si, an } = FR[side];
    const TH = [[0, 58], [83, 57], [183, 46.5], [283, 38.5], [th.L, 38]];
    const SI = [[0, 38], [40, 40], [100, 43], [150, 46], [178, 48], [188, 44], [194, 38.5], [si.L + 8, 37.5]];
    s[`thigh_${side}`] = A(
      `${side}-jogger-thigh`,
      pivotAttrs(PV.hip[side]),
      P(lp(th, [...TH, ['arc', 38, th.L, -38], ...flip(TH).slice(1), ['arc', 58, 0, 58]]), 'pants'),
      P(lp(th, [[70, 30], [80, 18], [200, 16], [280, 20], [200, 28]]), 'pants-hi'),
    );
    s[`shin_${side}`] = A(
      `${side}-jogger-shin`,
      pivotAttrs(PV.knee[side]),
      P(lp(si, [...SI, ...flip(SI), ['arc', 38, 0, 38]]), 'pants'),
      P(lp(si, [[26, 24], [34, 14], [120, 18], [150, 26], [110, 30]]), 'pants-hi'),
      P(lp(si, [[154, -40], [178, -6], [186, 30], [180, 34], [172, -2], [148, -34]]), 'pants-hi'),
      P(lp(si, [[194, 38.5], [198, 38.4], [198, -38.4], [194, -38.5]]) + lp(si, [[si.L + 4, 37.6], [si.L + 8, 37.5], [si.L + 8, -37.5], [si.L + 4, -37.6]]), 'pants-hi'),
    );
    const laces = [];
    for (let a = 16; a <= 124; a += 21.5) {
      laces.push(lp(an, [[a - 8, -16], [a - 5.8, -16], [a + 8, 10], [a + 5.8, 10]]), lp(an, [[a - 8, 10], [a - 5.8, 10], [a + 8, -16], [a + 5.8, -16]]));
    }
    s[`boot_${side}`] = A(
      `boot-${side}`,
      pivotAttrs(PV.ankle[side]),
      P(lp(an, [[-14, 35.5], [an.L, 37], ['arc', 37, an.L, -37], [-14, -35.5]]), 'boot'),
      P(lp(an, [[4, -20], [4, 14], [130, 15], [130, -21]]), 'sole'),
      P(lp(an, [[10, 29], [16, 25.5], [118, 27.5], [126, 32], [60, 33.5]]), 'boot-hi'),
      P(laces.join(''), 'lace', { id: `laces-${side}` }),
    );
    s[`foot_${side}`] = A(
      `foot-${side}`,
      {},
      P(bySide(side, FOOT, FEET2), 'boot'),
      P(bySide(side, SOLE, FEET2), 'sole'),
      P(bySide(side, TOE_HI, FEET2), 'boot-hi'),
    );
  }

  // ---- torso
  s.collar = A(
    'collar',
    {},
    P('M141 409L208 342L332 342L399 409L361 441L342 500L198 500L179 441Z', 'coat'),
    P(both(poly([[149, 410], [206, 352], [215, 362], [215, 430], [197, 466], [181, 438]])), 'coat-shadow'),
    P(both(poly([[141, 409], [208, 342], [213, 348], [151, 410]])), 'coat-hi'),
  );
  s.tshirt = A(
    't-shirt',
    {},
    P('M196 452L222 468C240 486 298 486 318 468L344 452L380 480L380 700L382 800L394 880L394 918L262 926L146 918L146 880L158 800L160 700L160 480Z', 'shirt'),
    P('M222 468C240 486 298 486 318 468L323 473C300 494 238 494 217 473Z', 'shirt-hi'),
    P(poly([[188, 640], [193, 640], [199, 760], [194, 800]]) + poly([[347, 650], [352, 650], [346, 790], [341, 770]]), 'shirt-hi'),
    P('M146 918L262 926L394 918L392 909L262 916L148 909Z', 'shirt-hi'),
  );
  // Side of the coat in shadow (seen in the gap between sleeve and front panel), then the
  // front panels, which pinch in at the waist and flare over the hips.
  const UNDER = poly([[186, 446], [106, 482], [114, 524], [124, 700], [126, 840], [116, 940], [104, 986], [152, 986], [146, 900], [160, 700], [190, 510], [198, 470]]);
  const PANEL = poly([[186, 446], [108, 480], [118, 508], [137, 548], [146, 640], [149, 760], [143, 860], [126, 940], [112, 986], [152, 986], [146, 905], [154, 850], [176, 760], [184, 690], [190, 510], [198, 470]]);
  const PANEL_HI = poly([[184, 692], [188, 690], [180, 760], [158, 850], [150, 905], [156, 986], [152, 986], [146, 905], [154, 850], [176, 760]]);
  s.panels = [P(both(UNDER), 'coat-in'), P(both(PANEL), 'coat'), P(both(PANEL_HI), 'coat-hi')];
  const LAPEL = poly([[198, 468], [188, 452], [158, 500], [150, 518], [131, 529], [184, 692]]);
  const LAPEL_HI = poly([[131, 529], [184, 692], [185, 678], [139, 533]]) + poly([[188, 452], [158, 500], [150, 518], [154.5, 519.5], [162.5, 502], [190.5, 457]]);
  for (const side of SIDES) {
    s[`lapel_${side}`] = A(`${side}-lapel`, {}, P(bySide(side, LAPEL), 'coat-shadow'), P(bySide(side, LAPEL_HI), 'coat-hi'));
  }

  // ---- arms. The reference sleeve is about 50 wide and sits to the outside of the bone, so
  // the lapels stay visible; a thin lighter rim on both edges keeps the arm readable when it
  // crosses the coat.
  const W = 3.4;
  for (const side of SIDES) {
    const { up, fo } = FR[side];
    const L = up.L;
    const Lf = fo.L;
    const UP_OUT = [[-6, 35], [12, 34.2], [45, 32.5], [105, 30.5], [166, 28.5], [L, 28.5]];
    const UP_IN = [[30, -11], [92, -15], [192, -24], [L, -28.5]];
    const FO_OUT = [[0, 29], [14, 35.5], [46, 35.5], [76, 32], [106, 30], [136, 31.5], [Lf + 2, 28]];
    const FO_IN = [[0, -29], [46, -28], [106, -26], [Lf + 2, -25]];
    s[`sleeveUpper_${side}`] = A(
      `${side}-sleeve-upper`,
      pivotAttrs(PV.shoulder[side]),
      P(lp(up, [[-38, 2], [-27, 25], [-19, 32.5], ...UP_OUT, ['arc', 28.5, L, -28.5], ...UP_IN.slice(0, -1).reverse(), [-8, -4]]), 'coat'),
      P(rim(up, [[-19, 32.5], ...UP_OUT], W) + rim(up, UP_IN, W), 'coat-edge'),
      P(capRim(up, L, 28.5, 2.2, 1), 'coat-hi'),
    );
    s[`forearm_${side}`] = A(
      `${side}-sleeve-forearm`,
      pivotAttrs(PV.elbow[side]),
      P(lp(fo, [...FO_OUT, ...FO_IN.slice().reverse(), ['arc', 29, 0, 29]]), 'coat'),
      P(rim(fo, FO_OUT, W) + rim(fo, FO_IN, W), 'coat-edge'),
      P(capRim(fo, 0, 29, 2.2, -1) + lp(fo, [[62, -19], [78, -3], [75, 1], [58, -14]]), 'coat-hi'),
    );
    s[`sleeveTip_${side}`] = A(`${side}-sleeve-tip`, {}, P(lp(fo, [[Lf - 8, 28.6], [Lf + 3, 28], [Lf + 3, -25], [Lf - 8, -25.4]]), 'coat'));
    s[`cuff_${side}`] = A(
      `cuff-${side}`,
      {},
      P(lp(fo, [[Lf - 15, 30], [Lf + 9, 29.5], [Lf + 9, -26], [Lf - 15, -26.5]]), 'coat-shadow'),
      P(lp(fo, [[Lf - 15, 30], [Lf - 11, 30], [Lf - 11, -26.5], [Lf - 15, -26.5]]) + lp(fo, [[Lf + 5.5, 29.6], [Lf + 9, 29.5], [Lf + 9, -26], [Lf + 5.5, -26.1]]), 'coat-edge'),
    );
    // Pocket shape: back of the hand slipping into the pocket, with the sleeve bunched beside it.
    s[`pocketHand_${side}`] = A(
      `pocket-hand-${side}`,
      { 'data-shape': 'pocket' },
      P(lp(fo, [[Lf + 4, 9], [Lf + 4, -15], [Lf + 56, 4]]), 'skin'),
      P(lp(fo, [[Lf + 4, 9], [Lf + 4, 3], [Lf + 52, 4.4], [Lf + 56, 4]]), 'skin-hi'),
      P(lp(fo, [[Lf + 10, -4], [Lf + 12, -5.5], [Lf + 17, -2], [Lf + 15, -1]]) + lp(fo, [[Lf + 22, 0], [Lf + 24, -1.5], [Lf + 29, 2], [Lf + 27, 3]]), 'skin-shadow', { id: `hand-hair-${side}` }),
      P(lp(fo, [[Lf + 4, 31], [Lf + 4, 8], [Lf + 56, 5], [Lf + 52, 24], [Lf + 34, 31]]), 'coat'),
      P(lp(fo, [[Lf + 4, 31], [Lf + 34, 31], [Lf + 52, 24], [Lf + 50, 21], [Lf + 33, 27.5], [Lf + 4, 27.5]]), 'coat-edge'),
    );
  }

  // ---- pocket openings (drawn over the hands)
  const POCKET = poly([[127, 902], [142, 910], [138, 1000], [116, 1000], [104, 974]]);
  const POCKET_HI = poly([[127, 902], [104, 974], [108, 979], [131, 908]]);
  for (const side of SIDES) {
    s[`pocket_${side}`] = A(`${side}-pocket`, {}, P(bySide(side, POCKET, 533), 'pants'), P(bySide(side, POCKET_HI, 533), 'pants-hi'));
  }
  s.extraDefs = [];
  return s;
}

// =============================================================== CASUAL

export const CASUAL_VARS = {
  bg: '#FFFFFF',
  shirt: '#EE627E',
  'shirt-shadow': '#D04867',
  flower: '#FBE7D3',
  'flower-center': '#E8566F',
  leaf: '#3B7D66',
  'leaf-dark': '#2A5F4D',
  button: '#F6ECDA',
  shorts: '#F3D993',
  'shorts-shadow': '#DDB96C',
  string: '#F8EDD2',
  sandal: '#ECC53B',
  'sandal-shadow': '#C79C25',
};

function hibiscus() {
  const petal = [[0, 0], [-10, -8], [-12, -23], [0, -31], [12, -23], [10, -8]];
  let d = '';
  let star = '';
  for (let i = 0; i < 5; i++) {
    const a = (i * 72 * Math.PI) / 180;
    const rot = ([x, y]) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
    const p = petal.map(rot).map((v) => v.map(r1).join(' '));
    d += `M${p[0]}C${p[1]} ${p[2]} ${p[3]}C${p[4]} ${p[5]} ${p[0]}Z`;
    const s = [[0, 0], [-2.2, -6], [0, -15], [2.2, -6]].map(rot);
    star += poly(s);
  }
  return el('g', { id: 'hibiscus' }, [P(d, 'flower'), P(star, 'flower-center')]);
}

function frond() {
  let d = poly([[0, -1.2], [58, -0.6], [58, 0.6], [0, 1.2]]);
  for (let i = 0; i < 7; i++) {
    const x = 6 + i * 7.5;
    const h = 20 - Math.abs(i - 2.5) * 2.6;
    d += poly([[x, 0], [x + 11, -h], [x + 15, -h + 3], [x + 6, 0]]) + poly([[x, 0], [x + 11, h], [x + 15, h - 3], [x + 6, 0]]);
  }
  return el('g', { id: 'frond' }, [P(d, 'leaf')]);
}

const stamp = (href, x, y, rot = 0, sc = 1) => el('use', { href: `#${href}`, transform: `translate(${x} ${y})${rot ? ` rotate(${rot})` : ''}${sc !== 1 ? ` scale(${sc})` : ''}` });

export function casual() {
  const s = {};
  const empty = (id) => A(id, {});

  s.coatBackCenter = empty('coat-back-center');
  for (const side of SIDES) s[`coatTail_${side}`] = empty(`coat-tail-${side}`);

  // ---- shorts, legs, flip-flops
  s.pelvis = A(
    'jogger-pelvis',
    {},
    P('M106 884L410 884L424 960L426 1017L414 1072L300 1080L262 1058L226 1080L112 1072L100 1017L102 960Z', 'shorts'),
    P(poly([[260, 900], [267, 900], [266, 1058], [262, 1062]]), 'shorts-shadow'),
  );
  s.drawstring = A(
    'drawstring',
    {},
    P(poly([[240, 930], [245, 930], [244, 998], [239, 1000]]) + poly([[272, 930], [277, 930], [281, 998], [276, 1000]]), 'string'),
    P(poly([[239, 1000], [244, 998], [244, 1010], [240, 1011]]) + poly([[276, 1000], [281, 998], [282, 1010], [278, 1011]]), 'shorts-shadow'),
  );
  const SOLE = poly([[62, 1746], [68, 1762], [102, 1769], [150, 1765], [200, 1755], [229, 1741], [231, 1722], [222, 1706], [200, 1702], [120, 1722], [80, 1734]]);
  const SOLE_EDGE = poly([[62, 1746], [68, 1762], [102, 1769], [150, 1765], [200, 1755], [229, 1741], [230, 1751], [201, 1765], [150, 1775], [100, 1779], [64, 1771], [58, 1753]]);
  const FOOT = 'M145 1694A27 27 0 0 1 199 1694L214 1714L219 1730L205 1741L170 1749L130 1757L100 1761L76 1757L69 1747L80 1737L110 1721L132 1706Z';
  const FOOT_SH =
    poly([[199, 1694], [214, 1714], [219, 1730], [205, 1741], [170, 1749], [190, 1734], [192, 1712]]) +
    poly([[80, 1746], [86, 1739], [89, 1750]]) +
    poly([[93, 1751], [98, 1742], [102, 1753]]) +
    poly([[106, 1754], [111, 1745], [116, 1755]]);
  const FOOT_HI = poly([[150, 1700], [166, 1702], [150, 1722], [120, 1736], [108, 1734], [132, 1716]]);
  const STRAP = poly([[100, 1741], [108, 1747], [160, 1713], [152, 1705]]) + poly([[104, 1747], [106, 1738], [210, 1716], [212, 1726]]);
  for (const side of SIDES) {
    const { th, si, an } = FR[side];
    // Bare legs follow the reference: narrow knee (about 73), calf swelling to about 90,
    // then a thin lower shin (about 44) before the ankle bones.
    const CALF = [[0, 36.5], [30, 40], [72, 45], [132, 35.5], [192, 27.5], [si.L, 24.5]];
    const ANKLE = [[0, 24.5], [30, 22.5], [60, 21.5], [95, 26], [an.L, 27]];
    s[`thigh_${side}`] = A(
      `${side}-jogger-thigh`,
      pivotAttrs(PV.hip[side]),
      P(lp(th, [[200, 40], [260, 37.5], [th.L, 36.5], ['arc', 36.5, th.L, -36.5], [260, -37.5], [200, -40]]), 'skin'),
      P(lp(th, [[236, -38.5], [th.L, -36.5], [th.L + 12, -30], [th.L, -20], [236, -21]]), 'skin-shadow'),
      P(lp(th, [[th.L - 28, 16], [th.L - 20, 5], [th.L + 14, 7], [th.L + 20, 18], [th.L - 4, 23]]), 'skin-hi'),
      P(lp(th, [[0, 78], [228, 86], [234, -66], [60, -80], [0, -84], ['arc', 81, 0, 78]]), 'shorts'),
      P(lp(th, [[80, -68], [214, -54], [216, -67], [60, -80]]), 'shorts-shadow'),
      P(lp(th, [[214, 85.5], [228, 86], [234, -66], [220, -66.6]]), 'shorts-shadow'),
    );
    s[`shin_${side}`] = A(
      `${side}-jogger-shin`,
      pivotAttrs(PV.knee[side]),
      P(lp(si, [...CALF, ['arc', 24.5, si.L, -24.5], ...flip(CALF).slice(1), ['arc', 36.5, 0, 36.5]]), 'skin'),
      P(lp(si, [[20, -37], [72, -45], [132, -35.5], [192, -27.5], [si.L, -24.5], [si.L, -13], [192, -15], [132, -20], [72, -26], [20, -22]]), 'skin-shadow'),
      P(lp(si, [[28, 20], [40, 6], [140, 5], [196, 10], [140, 18]]), 'skin-hi'),
      P(lp(si, [[60, -6], [61, -8], [70, -3], [69, -1]]) + lp(si, [[92, 24], [93, 22], [102, 27], [101, 29]]) + lp(si, [[124, -4], [125, -6], [134, -1], [133, 1]]) + lp(si, [[160, 14], [161, 12], [170, 17], [169, 19]]), 'skin-shadow'),
    );
    s[`boot_${side}`] = A(
      `boot-${side}`,
      pivotAttrs(PV.ankle[side]),
      P(lp(an, [...ANKLE, ['arc', 27, an.L, -27], ...flip(ANKLE).slice(1), ['arc', 24.5, 0, 24.5]]), 'skin'),
      P(lp(an, [[0, -24.5], [30, -22.5], [60, -21.5], [95, -26], [an.L, -27], [an.L, -14], [95, -13], [60, -10], [0, -13]]), 'skin-shadow'),
    );
    s[`foot_${side}`] = A(
      `foot-${side}`,
      {},
      P(bySide(side, SOLE, FEET2), 'sandal'),
      P(bySide(side, SOLE_EDGE, FEET2), 'sandal-shadow'),
      P(bySide(side, FOOT, FEET2), 'skin'),
      P(bySide(side, FOOT_SH, FEET2), 'skin-shadow'),
      P(bySide(side, FOOT_HI, FEET2), 'skin-hi'),
      P(bySide(side, STRAP, FEET2), 'sandal', { id: `laces-${side}` }),
    );
  }

  // ---- shirt
  s.collar = A('collar', {}, P(poly([[214, 398], [324, 398], [330, 444], [208, 444]]), 'shirt-shadow'));
  s.tshirt = A(
    't-shirt',
    {},
    P(poly([[212, 438], [326, 438], [306, 560], [266, 630], [234, 560]]), 'skin'),
    P(poly([[263, 500], [268, 496], [272, 612], [266, 628]]) + poly([[226, 470], [262, 481], [262, 486], [228, 476]]) + poly([[312, 470], [276, 481], [276, 486], [310, 476]]), 'skin-shadow'),
  );
  // The shirt body is clearly narrower than the arm span: it pulls in under the sleeves so
  // background shows between arm and torso, then flares a little toward the hem.
  const PANEL_L = 'M228 404L104 473L108 520L122 600L138 660L141 720L140 790L129 836L116 880L114 905Q170 918 214 946L231 958L262 900L265 622Z';
  const PANEL_R = 'M310 404L436 473L432 520L418 600L401 660L398 720L399 790L402 836L404 880L404 895Q356 912 304 946L288 958L262 900L265 622Z';
  const flowersL = [
    stamp('frond', 156, 470, 35, 1.2),
    stamp('frond', 222, 656, 104, 1.7),
    stamp('frond', 162, 716, 68, 1.2),
    stamp('frond', 238, 800, 158, 1.4),
    stamp('frond', 222, 902, 118, 1.1),
    stamp('hibiscus', 176, 548, 10, 1.7),
    stamp('hibiscus', 180, 842, -20, 1.6),
    stamp('hibiscus', 236, 716, 30, 0.95),
    stamp('hibiscus', 132, 930, 40, 1),
  ];
  const flowersR = [
    stamp('frond', 416, 468, 150, 1.1),
    stamp('frond', 380, 566, -112, 1.7),
    stamp('frond', 300, 566, -28, 1.3),
    stamp('frond', 376, 792, 62, 1.6),
    stamp('frond', 312, 934, -100, 1.2),
    stamp('hibiscus', 350, 656, 30, 1.75),
    stamp('hibiscus', 366, 896, -10, 1.5),
    stamp('hibiscus', 322, 498, 50, 1),
    stamp('hibiscus', 304, 806, 15, 0.95),
  ];
  const buttons = [628, 686, 744, 802, 860].map((y) => el('circle', { cx: 265, cy: y, r: 4.2 }));
  s.panels = [
    P(PANEL_L + PANEL_R, 'shirt'),
    P(
      poly([[122, 600], [138, 660], [141, 720], [140, 790], [129, 836], [116, 880], [114, 905], [124, 908], [138, 838], [149, 790], [150, 720], [147, 662], [132, 606]]) +
        poly([[418, 600], [401, 660], [398, 720], [399, 790], [402, 836], [404, 895], [395, 899], [393, 836], [390, 790], [389, 720], [392, 662], [408, 606]]),
      'shirt-shadow',
    ),
    G(null, { 'clip-path': 'url(#shirt-left-clip)' }, ...flowersL),
    G(null, { 'clip-path': 'url(#shirt-right-clip)' }, ...flowersR),
    P(poly([[259, 622], [271, 622], [270, 888], [262, 900], [257, 884]]), 'shirt-shadow'),
    G(null, { fill: 'var(--button)' }, ...buttons),
  ];
  const WING = poly([[230, 404], [208, 395], [163, 493], [222, 472]]);
  const WING_SH = poly([[163, 493], [222, 472], [224, 478], [168, 498]]);
  const WING_EDGE = poly([[208, 395], [163, 493], [166.5, 491.5], [210, 397.5]]);
  for (const side of SIDES) {
    s[`lapel_${side}`] = A(`${side}-lapel`, {}, P(bySide(side, WING_SH, 538), 'shirt-shadow'), P(bySide(side, WING, 538), 'shirt'), P(bySide(side, WING_EDGE, 538), 'shirt-shadow'));
  }

  // ---- arms. Thin, like the reference: about 51 at the elbow, 37 at the wrist.
  const SLEEVE = [[-42, 6], [-36, 22], [-29, 32], [-15, 39], [6, 42.5], [60, 50], [192, 65], [205, -27], [88, -31], [29, -21], [-10, -4]];
  const clips = [el('clipPath', { id: 'shirt-left-clip' }, [el('path', { d: PANEL_L })]), el('clipPath', { id: 'shirt-right-clip' }, [el('path', { d: PANEL_R })])];
  for (const side of SIDES) {
    const { up, fo } = FR[side];
    const L = up.L;
    const Lf = fo.L;
    const sleeve = lp(up, SLEEVE);
    clips.push(el('clipPath', { id: `sleeve-${side}-clip` }, [el('path', { d: sleeve })]));
    const c = up.pt(110, 22);
    const f = up.pt(150, -6);
    const FORE = [[0, 25.5], [40, 26.5], [120, 21], [Lf, 18.5]];
    s[`sleeveUpper_${side}`] = A(
      `${side}-sleeve-upper`,
      pivotAttrs(PV.shoulder[side]),
      P(lp(up, [[150, 25.5], [L, 25.5], ['arc', 25.5, L, -25.5], [150, -25]]), 'skin'),
      P(lp(up, [[190, -25], [L, -25.5], [L + 10, -19], [L, -10], [190, -12]]), 'skin-shadow'),
      P(sleeve, 'shirt'),
      G(null, { 'clip-path': `url(#sleeve-${side}-clip)` }, stamp('hibiscus', r1(c[0]), r1(c[1]), side === 'left' ? 25 : -40, 1.15), stamp('frond', r1(f[0]), r1(f[1]), side === 'left' ? 150 : 40, 0.85)),
      P(lp(up, [[184, 64], [192, 65], [205, -27], [197, -28]]), 'shirt-shadow'),
    );
    s[`forearm_${side}`] = A(
      `${side}-sleeve-forearm`,
      pivotAttrs(PV.elbow[side]),
      P(lp(fo, [...FORE, ['arc', 18.5, Lf, -18.5], ...flip(FORE).slice(1), ['arc', 25.5, 0, 25.5]]), 'skin'),
      P(lp(fo, [[0, -25.5], [40, -26.5], [120, -21], [Lf, -18.5], [Lf, -8], [120, -10], [40, -13], [0, -11]]), 'skin-shadow'),
      P(lp(fo, [[14, 15], [26, 5], [120, 6], [146, 11], [110, 16]]), 'skin-hi'),
      P(lp(fo, [[70, -3], [71, -5], [80, 0], [79, 2]]) + lp(fo, [[104, 15], [105, 13], [114, 18], [113, 20]]), 'skin-shadow'),
    );
    s[`sleeveTip_${side}`] = empty(`${side}-sleeve-tip`);
    s[`cuff_${side}`] = empty(`cuff-${side}`);
    s[`pocketHand_${side}`] = A(
      `pocket-hand-${side}`,
      { 'data-shape': 'pocket' },
      P(lp(fo, [[Lf - 6, 18.6], [Lf + 46, 20], [Lf + 46, -19], [Lf - 6, -18.6]]), 'skin'),
      P(lp(fo, [[Lf - 6, -18.6], [Lf + 46, -19], [Lf + 46, -8], [Lf - 6, -8]]), 'skin-shadow'),
      P(lp(fo, [[Lf + 2, 4], [Lf + 3, 2], [Lf + 10, 6], [Lf + 9, 8]]), 'skin-shadow', { id: `hand-hair-${side}` }),
    );
  }
  const POCKET = poly([[126, 912], [140, 920], [128, 1000], [102, 1000], [101, 950]]);
  const POCKET_SH = poly([[126, 912], [101, 950], [102, 958], [129, 918]]);
  for (const side of SIDES) {
    s[`pocket_${side}`] = A(`${side}-pocket`, {}, P(bySide(side, POCKET, 528), 'shorts'), P(bySide(side, POCKET_SH, 528), 'shorts-shadow'));
  }
  s.extraDefs = [hibiscus(), frond(), ...clips];
  return s;
}
