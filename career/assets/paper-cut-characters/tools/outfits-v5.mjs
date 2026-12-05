// v5 outfits: the v3 artwork itself, cut into the v4 rig's pieces.
//
// v3 drew each outfit as a few whole-body shapes and clipped them into rigid pieces.
// v5 keeps those shapes exactly as they are and only changes where they are cut: at the
// v4 rig's joints, with a round overlap at every joint that bends, so a pose does not
// open a gap. The arms are the exception: they come from v3's T-pose cutouts, where each
// sleeve, forearm and cuff was drawn as its own straight piece, and are seated on the
// rig's arm bones, so they stay clean in any pose. Every colour is a variable, and v3's
// plum blacks are neutral. Slots and ids match outfits.mjs.
import { A, G, P, el } from './lib.mjs';
import { FR, PV, pivotAttrs } from './outfits.mjs';

export { FR, PV };

const clip = (id, ...shapes) => el('clipPath', { id }, shapes);
const box = (x, y, w, h) => el('rect', { x, y, width: w, height: h });
const disc = ([cx, cy], r) => el('circle', { cx, cy, r });
const outline = (d, extra = {}) => el('path', { d, ...extra });
/** Children shown only inside the clip with this id. */
const cut = (id, ...kids) => G(null, { 'clip-path': `url(#${id})` }, ...kids);
const use = (id) => el('use', { href: `#${id}` });
const empty = (id, attrs = {}) => A(id, attrs);
const r2 = (n) => Math.round(n * 100) / 100;

/**
 * Seat a piece of T-pose arm art on a rig bone. In the T-pose the arm lies along y = 510
 * from `from` (x of the joint nearer the body) to `to`; the art is turned onto the bone
 * and stretched along it so both joints land on the rig's.
 */
function seat(side, bone, from, to, ...kids) {
  const fr = FR[side][bone];
  const turn = side === 'left' ? fr.angle - 180 : fr.angle;
  const stretch = fr.L / Math.abs(to - from);
  return G(null, { transform: `translate(${fr.P0[0]} ${fr.P0[1]}) rotate(${r2(turn)}) scale(${r2(stretch)} 1) translate(${-from} -510)` }, ...kids);
}

// =============================================================== FORMAL

export const FORMAL_VARS = {
  bg: '#FFFFFF',
  coat: '#1B1B1F',
  'coat-shadow': '#111114',
  'coat-hi': '#2D2D32',
  'coat-edge': '#3A3B43',
  shirt: '#353638',
  'shirt-shadow': '#24262B',
  'shirt-hi': '#414244',
  pants: '#1B1B1F',
  'pants-shadow': '#111114',
  'pants-hi': '#25252A',
  boot: '#111114',
  'boot-hi': '#25252A',
  'boot-toe': '#2D2D32',
  sole: '#4B4B4F',
  lace: '#4B4B4F',
  'body-hair': '#2D2D32',
};

/** v3's T-pose arms (formal): [base, underside, highlight] per piece, and the x of shoulder, elbow, wrist. */
const T_FORMAL = {
  left: {
    joints: [129, -83, -270],
    upper: ['M153 463L125 466L92 474L28 476L-99 475L-100 544L-22 546L33 548L89 553L114 562L136 574L153 553Z', 'M-99 526L-33 527L30 531L76 535L113 534L135 550L136 574L114 562L89 553L33 548L-22 546L-100 544Z', 'M147 471L121 474L92 483L45 485L-7 484L-29 490L-66 486L-83 480L-29 482L23 479L78 478L120 469Z'],
    fore: ['M-79 475L-106 475L-128 481L-171 481L-208 485L-252 488L-253 532L-212 535L-176 537L-143 542L-106 543L-78 546L-71 534L-73 487Z', 'M-251 522L-215 524L-183 526L-145 530L-123 527L-100 531L-78 526L-71 534L-78 546L-106 543L-143 542L-176 537L-212 535L-253 532Z', 'M-247 490L-203 487L-169 484L-136 485L-104 478L-83 481L-113 486L-138 493L-173 489L-204 492Z'],
    cuff: ['M-244 487L-268 488L-273 491L-273 529L-268 532L-244 534L-238 528L-239 493Z', 'M-244 488L-240 492L-239 529L-244 534L-248 531L-247 491Z', 'M-271 492L-267 489L-251 490L-249 493L-266 494L-269 498L-269 521L-272 527Z'],
  },
  right: {
    joints: [410, 617, 804],
    upper: ['M381 463L409 466L442 474L506 476L633 475L634 544L556 546L501 548L445 553L420 562L398 574L381 553Z', 'M633 526L567 527L504 531L458 535L421 534L399 550L398 574L420 562L445 553L501 548L556 546L634 544Z', 'M387 471L413 474L442 483L489 485L541 484L563 490L600 486L617 480L563 482L511 479L456 478L414 469Z'],
    fore: ['M613 475L640 475L662 481L705 481L742 485L786 488L787 532L746 535L710 537L677 542L640 543L612 546L605 534L607 487Z', 'M785 522L749 524L717 526L679 530L657 527L634 531L612 526L605 534L612 546L640 543L677 542L710 537L746 535L787 532Z', 'M781 490L737 487L703 484L670 485L638 478L617 481L647 486L672 493L707 489L738 492Z'],
    cuff: ['M778 487L802 488L807 491L807 529L802 532L778 534L772 528L773 493Z', 'M778 488L774 492L773 529L778 534L782 531L781 491Z', 'M805 492L801 489L785 490L783 493L800 494L803 498L803 521L806 527Z'],
  },
};
const tones = ([base, dark, light]) => [P(base, 'coat'), P(dark, 'coat-shadow'), P(light, 'coat-hi')];

const F = {
  coatBack: 'M119 598H401L438 855L457 1100L473 1348L492 1540L443 1561L438 1527L340 1513L262 1510L128 1518L91 1533L90 1561L51 1539L69 1347L80 1141L98 897Z',
  coatBackSides: 'M101 926L125 932L105 1182L90 1561L51 1539L69 1347L80 1141ZM412 922H446L457 1100L473 1348L492 1540L443 1561L434 1363Z',
  joggers:
    'M123 887L153 878L266 885L388 878L416 897L423 944L421 996L413 1054L405 1147L402 1229L397 1325L399 1422L411 1495L397 1527L391 1554L361 1562L327 1553L319 1528L301 1507L299 1436L290 1326L279 1229L272 1125L259 1054L249 1111L242 1223L231 1327L217 1427V1501L206 1525L203 1552L170 1561L134 1554L130 1524L116 1502L126 1405L127 1326L118 1214L112 1098L104 1001L107 940Z',
  joggersDark:
    'M234 1015L261 1030L284 1023L281 1071L290 1219L312 1329V1421L332 1529L319 1528L301 1507L299 1436L279 1229L272 1125L259 1054L249 1111L242 1223L217 1427V1501L206 1525L188 1530L199 1431L213 1322L224 1200L228 1103ZM130 1524L159 1534L206 1525L203 1552L170 1561L134 1554ZM319 1528L351 1535L397 1527L391 1554L361 1562L327 1553Z',
  joggersLight: 'M141 1026L175 1047L212 1043L199 1100L194 1222L168 1272L150 1234ZM145 1340L174 1359L194 1345L178 1455L151 1484L144 1428ZM311 1044L344 1049L385 1023L376 1187L351 1270L326 1220ZM334 1345L356 1360L380 1340L384 1449L370 1485L348 1452Z',
  drawstring: 'M244 915L251 916L248 996L241 1000ZM271 916L278 915L283 999L276 1001Z',
  boot: 'M135 1536L207 1537L210 1568L204 1605L207 1660L202 1686L213 1703L216 1739L202 1751L184 1754L180 1774L154 1783L107 1786L76 1780L70 1769L71 1748L77 1732L110 1701L126 1655L129 1629L127 1594Z',
  bootBody: 'M138 1549L182 1555L202 1548L194 1621L199 1658L194 1686L206 1708L207 1733L185 1744L177 1761L148 1768L103 1769L79 1761V1748L90 1730L118 1707L131 1682L136 1656V1627L133 1594Z',
  bootTongue: 'M144 1575L180 1585V1621L174 1666L155 1700L134 1704L143 1662L144 1625L138 1596Z',
  bootToe: 'M92 1731L120 1717L147 1713L169 1722L177 1740L155 1736L130 1734L105 1740L83 1751Z',
  bootSole: 'M75 1763L104 1773L148 1771L174 1765L171 1770L149 1776L104 1778L77 1770Z',
  laces:
    'M144 1591L178 1604L177 1610L144 1597ZM175 1591L178 1597L145 1610L143 1604ZM146 1614L177 1627L176 1633L145 1620ZM175 1614L177 1620L145 1633L144 1627ZM145 1637L175 1650L173 1656L144 1643ZM173 1637L175 1643L144 1656L143 1650ZM143 1660L170 1673L167 1679L141 1666ZM169 1660L171 1666L140 1679L138 1673Z',
  collar: 'M139 410L168 390L205 366L224 359L268 381L306 360L330 363L364 385L401 411L358 452L337 516L198 515L179 449Z',
  collarDark: 'M151 412L219 367L240 407L220 460L193 484L178 446ZM310 365L392 412L359 447L341 485L316 459L295 411Z',
  collarLight: 'M139 410L205 366L224 359L222 368L175 394L151 412L176 440ZM306 360L330 363L401 411L360 449L389 411L343 383L309 369Z',
  neck: 'M215 342L233 353L266 378L303 352L322 340L309 380L308 412L314 448L326 464L319 477L292 490L249 500L222 485L206 465L218 445L226 410L225 378Z',
  neckLight: 'M294 382L284 426L268 462L264 484L240 490L250 459L271 424Z',
  shirt: 'M200 447L222 470L243 480L267 486L294 482L314 474L332 451L361 475L362 663L365 792L399 878L376 901L325 917L261 924L192 920L151 907L134 887L166 800L163 623L170 486Z',
  shirtDark:
    'M200 447L222 470L243 480L267 486L294 482L314 474L332 451L345 464L328 488L306 498L265 505L228 499L209 484L193 466ZM166 801L206 852L262 881L321 885L365 873L386 863L399 878L376 901L325 917L261 924L192 920L151 907L134 887Z',
  shirtLight: 'M213 520L239 535L272 539L314 523L292 551L257 563L229 549ZM196 753L227 787L266 800L300 798L329 777L309 809L268 827L230 815Z',
  coatFront:
    'M184 441L207 462L210 502L195 553L194 650L185 750L168 836L143 899L130 944L108 967L86 956L76 944L75 916L71 877L69 839L65 809L63 764L68 739L77 699L83 617L87 547L92 496L101 479L123 466L151 456ZM350 441L378 452L415 465L439 474L452 490L459 536L465 606L472 683L476 723L485 749L483 796L477 835L466 884L464 920L451 949L434 964L409 959L393 925L382 892L358 838L343 768L334 670L332 560L326 500L330 467Z',
  coatFrontDark:
    'M92 496L104 560L96 693L81 744L93 767L80 800L98 882L77 918L71 877L65 809L63 764L77 699ZM163 569L190 590L185 713L175 802L150 872L130 914L104 933L130 828ZM365 566L390 549L400 687L409 762L430 867L445 934L420 932L399 886L379 826L363 758L348 669ZM452 490L465 606L476 723L485 749L477 835L464 920L451 947L443 933L457 836L462 795L454 766L466 744L447 708L443 580Z',
  coatFrontLight:
    'M99 498L113 482L164 465L133 489L117 520L98 603ZM84 689L94 650L92 724L82 746L108 762L87 780L103 805L84 821L90 803L74 782L89 763L74 750ZM369 464L404 472L435 483L446 499V555L433 517L413 500ZM451 667L454 711L443 727L474 755L460 768L470 782L460 803L444 816L455 784L441 768L460 751L433 732Z',
  lapel: {
    left: ['M186 434L209 456L208 501L197 581L178 699L168 635L134 531L139 520L159 510L151 472Z', 'M186 442L197 468L195 502L177 519L149 534L178 638L177 681L164 625L134 531L139 520L159 510L151 472Z'],
    right: ['M350 434L377 469L376 510L408 529L397 559L367 636L355 709L341 629L330 540L326 496L330 460Z', 'M351 444L343 476L345 505L365 519L394 534L358 643L356 688L370 629L408 529L376 510L377 469Z'],
  },
  hand: {
    left: ['M93 907L123 898L134 916L121 950L113 963L100 953L91 935Z', 'M105 917L126 908L116 930L109 945L101 930Z', 'M107 924L110 925L109 929L108 929ZM113 922L115 923L113 927L112 927Z'],
    right: ['M405 898L435 905L445 926L439 950L423 965L414 954L400 921Z', 'M408 908L428 917L435 930L428 946L418 928Z', 'M421 923L423 922L425 927L424 927ZM427 925L429 924L430 930L429 929Z'],
  },
  cuff: {
    left: ['M76 909L94 900L123 894L136 902L137 911L123 907L107 915L101 926L103 944L113 963L94 962L83 954L77 942Z', 'M82 919L89 907L113 900L127 899L113 905L95 917L86 942Z'],
    right: ['M459 904L442 900L416 893L398 900L395 911L408 907L426 914L436 925L433 945L422 964L440 965L454 952L462 933Z', 'M448 919L439 907L419 902L408 900L423 906L439 918L447 936Z'],
  },
  pocket: {
    left: 'M128 909L144 884L155 895L137 929L125 962L115 974L110 958L117 934Z',
    right: 'M408 911L391 887L379 897L396 934L406 959L422 973L425 958L416 935Z',
  },
};

export function formal() {
  const s = {};
  const { hip, knee, ankle, foot, shoulder, elbow } = PV;

  // ---- coat back and tails: v3's own three cuts
  s.coatBackCenter = A('coat-back-center', {}, cut('cut-coat-back', use('art-coat-back')));
  s.coatTail_left = A('coat-tail-left', {}, cut('cut-coat-tail-left', use('art-coat-back')));
  s.coatTail_right = A('coat-tail-right', {}, cut('cut-coat-tail-right', use('art-coat-back')));

  // ---- joggers: cut at the rig's hips and knees, round at both
  s.pelvis = A('jogger-pelvis', {}, cut('cut-jogger-pelvis', use('art-joggers')));
  s.drawstring = A('drawstring', {}, P(F.drawstring, 'coat-hi'));
  for (const side of ['left', 'right']) {
    s[`thigh_${side}`] = A(`${side}-jogger-thigh`, pivotAttrs(hip[side]), cut(`cut-jogger-thigh-${side}`, use('art-joggers')));
    s[`shin_${side}`] = A(`${side}-jogger-shin`, pivotAttrs(knee[side]), cut(`cut-jogger-shin-${side}`, use('art-joggers')));
  }

  // ---- boots: v3 drew one boot and mirrored it; the rig also bends it at the foot
  const FLIP = 'translate(516 0) scale(-1 1)';
  const bootArt = (side) => (side === 'left' ? use('art-boot') : G(null, { transform: FLIP }, use('art-boot')));
  for (const side of ['left', 'right']) {
    const laces = P(F.laces, 'lace', { id: `laces-${side}` });
    s[`boot_${side}`] = A(`boot-${side}`, pivotAttrs(ankle[side]), cut(`cut-boot-${side}`, bootArt(side)), side === 'left' ? laces : G(null, { transform: FLIP }, laces));
    s[`foot_${side}`] = A(`foot-${side}`, {}, cut(`cut-foot-${side}`, bootArt(side)));
  }

  // ---- torso
  s.collar = A('collar', {}, P(F.collar, 'coat'), P(F.collarDark, 'coat-shadow'), P(F.collarLight, 'coat-hi'));
  s.neck = A('neck', {}, P(F.neck, 'skin'), P(F.neckLight, 'skin-hi'));
  s.tshirt = A('t-shirt', {}, P(F.shirt, 'shirt'), P(F.shirtDark, 'shirt-shadow'), P(F.shirtLight, 'shirt-hi'));
  s.panels = [cut('cut-coat-panels', use('art-coat-front'))];
  for (const side of ['left', 'right']) {
    s[`lapel_${side}`] = A(`${side}-lapel`, {}, P(F.lapel[side][0], 'coat-shadow'), P(F.lapel[side][1], 'coat-hi'));
  }

  // ---- arms: v3's T-pose sleeve, forearm and cuff on the rig's bones, round at the elbow.
  // The pocket shape adds v3's hand slipping into the pocket.
  for (const side of ['left', 'right']) {
    const t = T_FORMAL[side];
    const [sh, elb, wr] = t.joints;
    // the T-pose shoulder was shaped for a raised arm: the sleeve starts at the joint instead, under a round cap
    s[`sleeveUpper_${side}`] = A(
      `${side}-sleeve-upper`,
      pivotAttrs(shoulder[side]),
      el('circle', { cx: shoulder[side][0], cy: shoulder[side][1], r: 37.5, fill: 'var(--coat)' }),
      seat(side, 'up', sh, elb, cut(`cut-sleeve-${side}`, ...tones(t.upper))),
    );
    s[`forearm_${side}`] = A(
      `${side}-sleeve-forearm`,
      pivotAttrs(elbow[side]),
      el('circle', { cx: elbow[side][0], cy: elbow[side][1], r: 34, fill: 'var(--coat)' }),
      seat(side, 'fo', elb, wr, ...tones(t.fore)),
    );
    s[`sleeveTip_${side}`] = empty(`${side}-sleeve-tip`);
    s[`pocketHand_${side}`] = A(
      `pocket-hand-${side}`,
      { 'data-shape': 'pocket' },
      P(F.hand[side][0], 'skin'),
      P(F.hand[side][1], 'skin-hi'),
      P(F.hand[side][2], 'body-hair', { id: `hand-hair-${side}` }),
    );
    s[`cuff_${side}`] = A(`cuff-${side}`, {}, seat(side, 'fo', elb, wr, ...tones(t.cuff)));
    s[`pocket_${side}`] = A(`${side}-pocket`, {}, P(F.pocket[side], 'pants'));
  }

  s.extraDefs = [
    G('art-coat-back', {}, P(F.coatBack, 'coat-shadow'), P(F.coatBackSides, 'coat')),
    G('art-joggers', {}, P(F.joggers, 'pants'), P(F.joggersDark, 'pants-shadow'), P(F.joggersLight, 'pants-hi')),
    G('art-boot', {}, P(F.boot, 'boot'), P(F.bootBody, 'boot-hi'), P(F.bootTongue, 'boot'), P(F.bootToe, 'boot-toe'), P(F.bootSole, 'sole')),
    G('art-coat-front', {}, P(F.coatFront, 'coat'), P(F.coatFrontDark, 'coat-shadow'), P(F.coatFrontLight, 'coat-hi')),
    // v3's cuts
    clip('cut-coat-back', outline('M0 0H540V1051H400L437 1570H106L139 1051H0Z')),
    clip('cut-coat-tail-left', outline('M0 1028H148L114 1580H0Z')),
    clip('cut-coat-tail-right', outline('M393 1028H540V1580H428Z')),
    clip('cut-coat-panels', outline('M135 424H404L410 513L419 591L420 675L416 753L414 826L426 912L433 981H106L112 909L123 826L126 748L125 668L127 584L132 510Z')),
    // joggers: waist band with a round hip either side, legs split at the knee
    clip('cut-jogger-pelvis', box(95, 870, 340, 159), disc(hip.left, 76), disc(hip.right, 76), box(236, 1010, 48, 56)),
    clip('cut-jogger-thigh-left', box(95, 997, 168, 331), disc(knee.left, 52)),
    clip('cut-jogger-thigh-right', box(259, 997, 176, 331), disc(knee.right, 58)),
    clip('cut-jogger-shin-left', box(95, 1328, 167, 245), disc(knee.left, 52)),
    clip('cut-jogger-shin-right', box(259, 1328, 176, 245), disc(knee.right, 58)),
    clip('cut-boot-left', box(40, 1520, 200, 178), disc(foot.left, 46)),
    clip('cut-boot-right', box(280, 1520, 200, 178), disc(foot.right, 46)),
    clip('cut-foot-left', box(40, 1694, 200, 120), disc(foot.left, 46)),
    clip('cut-foot-right', box(280, 1694, 200, 120), disc(foot.right, 46)),
    // T-pose sleeves, from the shoulder joint outward (in T-pose coordinates)
    clip('cut-sleeve-left', box(-110, 474, 239, 72)),
    clip('cut-sleeve-right', box(410, 474, 235, 72)),
  ];
  return s;
}

// =============================================================== CASUAL

export const CASUAL_VARS = {
  bg: '#FFFFFF',
  shirt: '#EF6379',
  'shirt-shadow': '#B84659',
  flower: '#F1DBB1',
  'flower-mid': '#F0B487',
  'flower-center': '#B84659',
  leaf: '#396D58',
  button: '#F1DBB1',
  shorts: '#F5DA99',
  'shorts-shadow': '#D6AE6E',
  sandal: '#ECC43D',
  'sandal-shadow': '#D6AE6E',
  'body-hair': '#D6AE6E',
};

/** v3's T-pose arms (casual). */
const T_CASUAL = {
  left: {
    joints: [143, -66, -270],
    upper: ['M47 476L9 478L-31 483L-58 486Q-68 488 -76 495Q-83 505 -79 519Q-76 530 -63 533L-36 534L6 538L42 544L51 529L53 499Z', 'M49 479L13 482L-26 487L-54 489L-66 494L-70 503L-48 500L-17 500L14 505L45 507Z'],
    sleeve: ['M155 448L119 450L68 453L24 456Q18 479 20 506L20 540Q21 556 29 565L64 568L108 566L149 566L155 537L160 490Z', 'M24 456L35 455L34 487L36 528L43 551L75 558L114 558L150 550L149 566L108 566L64 568L29 565Q21 556 20 540L20 506Q18 479 24 456Z'],
    print: [['frond', 119, 487, 54, 0.65], ['frond', 92, 546, 134, 0.68], ['hibiscus', 64, 510, -21, 0.68]],
    fore: ['M-58 490Q-68 484 -83 486L-111 484Q-130 483 -153 490L-215 495L-274 497L-274 523L-219 524L-155 531Q-126 540 -106 537L-83 535Q-69 536 -59 530Q-50 522 -51 507Q-51 497 -58 490Z', 'M-60 490Q-71 486 -84 489L-109 488L-149 495L-214 501L-274 502L-274 510L-213 508L-156 505L-112 503L-82 503L-62 508Z'],
  },
  right: {
    joints: [391, 600, 804],
    upper: ['M487 476L525 478L565 483L592 486Q602 488 610 495Q617 505 613 519Q610 530 597 533L570 534L528 538L492 544L483 529L481 499Z', 'M485 479L521 482L560 487L588 489L600 494L604 503L582 500L551 500L520 505L489 507Z'],
    sleeve: ['M379 448L415 450L466 453L510 456Q516 479 514 506L514 540Q513 556 505 565L470 568L426 566L385 566L379 537L374 490Z', 'M510 456L499 455L500 487L498 528L491 551L459 558L420 558L384 550L385 566L426 566L470 568L505 565Q513 556 514 540L514 506Q516 479 510 456Z'],
    print: [['frond', 441, 491, -68, 0.66], ['frond', 454, 553, 207, 0.68], ['hibiscus', 479, 513, 18, 0.67]],
    fore: ['M592 490Q602 484 617 486L645 484Q664 483 687 490L749 495L808 497L808 523L753 524L689 531Q660 540 640 537L617 535Q603 536 593 530Q584 522 585 507Q585 497 592 490Z', 'M594 490Q605 486 618 489L643 488L683 495L748 501L808 502L808 510L747 508L690 505L646 503L616 503L596 508Z'],
  },
};

const C = {
  shirt: 'M211 395L226 387L218 426L222 462L267 552L305 477L315 437L307 387L322 391L340 415L430 457L450 477L502 676L403 713L406 786L416 852L411 901L372 930L289 958L256 895L233 943L205 960L145 944L109 917L117 876L113 835L125 781L131 717L37 689L92 483L108 467L174 434Z',
  shirtSides: 'M107 587L118 648L132 703L131 717L106 713ZM437 586L420 657L404 713L391 716L407 642ZM129 771L137 817L132 862L146 928L109 917L117 876L113 835ZM405 786L416 852L411 901L372 930L388 889L395 835Z',
  peach:
    'M216 569L200 545L224 551L230 582L240 593L216 585L199 591L206 579ZM444 552L459 537L455 561L443 581L447 603L432 584L431 562ZM105 742L119 721L120 747L135 758L119 767L104 759ZM286 822L303 802L300 826L314 835L292 839L275 857L271 844ZM203 918L213 897L222 883L222 907L233 920L218 922L207 942Z',
  collarDark: 'M211 395L226 387L218 426L222 462L203 477L178 499L188 451ZM307 387L322 391L340 415L359 494L332 478L310 465L315 437ZM263 551L273 550L264 817L276 931L256 895L249 909L251 815Z',
  collarLight: 'M213 401L211 441L190 473L199 434ZM319 400L341 470L322 451L320 431Z',
  buttons: [[268, 618], [264, 681], [260, 744], [258, 807], [260, 869]],
  hibiscus: [
    'M0 -6L-19 -17L-34 -35L-25 -50L-8 -48L4 -29L16 -48L33 -44L43 -29L31 -14L15 -3L38 -5L55 9L49 26L33 31L13 13L19 35L11 52L-7 53L-21 39L-11 16L-33 28L-52 18L-49 0L-34 -10Z',
    'M-23 -28L2 -9L25 -27L12 -5L37 12L12 6L5 30L-2 8L-31 13L-10 1Z',
    'M-5 -2L3 -7L10 0L5 7L-3 6Z',
  ],
  frond:
    'M-3 7L4 -37L12 -75L23 -94L20 -69L9 -38L32 -66L58 -77L47 -55L13 -30L42 -45L65 -44L49 -29L10 -19L37 -23L54 -14L37 -7L7 -11L2 6ZM5 -33L-15 -52L-24 -78L-6 -64L8 -43ZM1 -21L-30 -35L-48 -59L-23 -49L2 -29ZM-1 -10L-29 -13L-53 -31L-29 -29L1 -17Z',
  // [stamp, x, y, rotate, scale], in v3's order
  print: [
    ['frond', 135, 452, 163, 0.7],
    ['frond', 371, 545, 67, 0.96],
    ['frond', 374, 549, -135, 0.77],
    ['frond', 169, 663, -16, 0.73],
    ['frond', 173, 666, 154, 0.89],
    ['frond', 246, 753, 60, 0.86],
    ['frond', 357, 800, 25, 0.92],
    ['frond', 350, 797, -135, 0.8],
    ['frond', 145, 864, -37, 0.69],
    ['frond', 141, 870, 152, 0.68],
    ['hibiscus', 157, 550, -12, 0.83],
    ['hibiscus', 389, 459, 27, 0.5],
    ['hibiscus', 78, 646, 32, 0.71],
    ['hibiscus', 339, 674, 15, 0.93],
    ['hibiscus', 183, 789, -21, 0.9],
    ['hibiscus', 340, 919, 14, 0.81],
    ['hibiscus', 475, 650, 22, 0.79],
  ],
  shorts: 'M136 887L201 881L265 878L359 881L396 903L417 940L426 988L422 1044L435 1173L452 1234L411 1251L367 1255L281 1248L275 1144L261 1062L249 1125L246 1248L170 1255L129 1252L90 1236L98 1182L105 1044L93 993L101 953Z',
  shortsShade:
    'M125 918L153 914L127 949L110 996L117 1043L104 1195L90 1236L98 1182L105 1044L93 993L101 953ZM219 973L251 993L271 985L305 969L275 1020L281 1098L261 1062L250 1130L247 1058L231 1022ZM399 918L417 940L426 988L422 1044L435 1173L452 1234L433 1241L419 1189L409 1056L410 988ZM92 1225L150 1244L210 1244L246 1236L246 1248L170 1255L129 1252L90 1236ZM282 1239L351 1244L406 1242L448 1225L452 1234L411 1251L367 1255L281 1248Z',
  pocketSlits: 'M123 932L128 932L119 944L112 961L106 963L112 948ZM409 932L414 932L424 949L429 964L422 961L416 945Z',
  drawstring: 'M242 918L249 921L237 997L231 997ZM268 923L274 924L278 997L272 997Z',
  neck: 'M215 342L266 378L322 340L309 381L316 419L324 454L311 485L265 583L247 565L207 471L212 437L218 403L225 376Z',
  neckLight: 'M293 387L289 430L276 468L291 473L268 538L263 563L249 526L252 486L275 435Z',
  arm: {
    left: ['M84 685L143 700L136 758L129 812L128 845L137 889L125 931L106 954L94 949L83 883L69 809L66 760L70 717Z', 'M82 720L103 722L92 770L87 811L94 886L79 839L71 788L72 749Z'],
    right: ['M393 698L450 682L462 711L470 750L466 801L448 879L429 946L419 960L397 941L388 899L401 843L405 783Z', 'M438 717L456 710L462 752L453 806L428 884L431 838L439 782Z'],
  },
  hand: {
    left: [
      'M94 922C103 922 109 917 115 915C123 913 128 915 131 919L138 921L140 926L137 931L129 932L122 926L115 931L123 938L121 945L113 947L111 954L105 956L99 948Z',
      'M99 926C109 926 115 919 124 919L135 922L137 926L134 929L127 928L122 924L115 931L120 937L117 944L111 945L109 951L104 950Z',
      'M107 932Q107 926 111 923L109 932ZM110 938Q110 932 114 930L112 938Z',
    ],
    right: [
      'M441 918C432 916 426 914 419 915C411 916 407 920 401 921L395 926L398 932L405 932L412 926L419 930L411 936L412 944L419 947L420 953L426 958L434 948Z',
      'M435 925C428 923 421 918 413 920L401 924L399 927L403 929L410 927L413 923L421 929L416 936L418 944L424 947L424 953L429 951Z',
      'M426 932L423 923Q427 926 428 932ZM425 938L422 930Q426 933 427 938Z',
    ],
  },
  leg: {
    left: [
      'M133 1204L231 1202L237 1246C230 1274 219 1307 225 1348C233 1383 235 1411 229 1441C220 1493 208 1552 204 1607C202 1626 207 1644 215 1663C222 1680 224 1696 215 1707C208 1717 193 1718 180 1718C157 1720 147 1733 131 1742C118 1750 103 1751 93 1745C86 1748 79 1747 75 1744C68 1747 62 1744 62 1739C62 1733 68 1728 74 1724C90 1715 105 1704 117 1690C135 1670 149 1655 154 1633C162 1603 155 1558 151 1536L142 1421C141 1390 147 1364 151 1329L149 1285Z',
      'M171 1253L212 1248L198 1292L184 1303L171 1287ZM178 1354L195 1329L208 1396L201 1451L182 1515C175 1557 174 1595 176 1622C179 1644 165 1672 142 1690C127 1702 112 1711 99 1718C114 1706 135 1684 150 1664C163 1646 166 1624 166 1606L170 1534L176 1458L175 1415ZM97 1733C101 1727 112 1723 121 1726C125 1728 123 1733 117 1737C108 1743 100 1741 96 1738ZM72 1733C75 1728 85 1725 88 1727C90 1731 83 1737 77 1738C73 1739 70 1737 72 1733Z',
    ],
    right: [
      'M291 1209L391 1215L387 1260C393 1299 399 1333 406 1363C414 1398 411 1428 404 1460C394 1505 389 1556 392 1606C393 1624 401 1635 401 1648C400 1663 408 1676 416 1690C425 1706 438 1714 450 1724C457 1730 460 1736 457 1742C455 1748 449 1751 443 1749C439 1755 432 1756 427 1753C424 1758 417 1759 411 1756C407 1761 397 1762 390 1758C378 1753 377 1742 370 1733C360 1735 348 1731 343 1725C336 1717 339 1703 343 1691C349 1672 352 1661 349 1643C347 1632 347 1616 347 1606C347 1592 341 1583 338 1567L327 1494C316 1450 311 1428 312 1389C313 1368 317 1355 318 1337L307 1289Z',
      'M315 1253L365 1255L363 1290L349 1304L327 1289ZM352 1350L372 1335L388 1387L386 1441L369 1507C364 1542 363 1588 367 1617C370 1639 383 1658 388 1676C394 1696 407 1710 419 1721C397 1712 377 1696 368 1673C359 1652 357 1629 355 1607L348 1526L340 1467L340 1400ZM385 1747C385 1741 395 1736 402 1740C407 1743 408 1750 404 1754C399 1759 386 1753 385 1747ZM418 1745C415 1739 416 1735 420 1735C424 1737 429 1745 426 1749C423 1752 420 1749 418 1745ZM434 1739C431 1732 433 1730 437 1733C441 1737 445 1743 441 1746C438 1748 435 1743 434 1739Z',
    ],
  },
  legHair: {
    left: 'M188 1372Q187 1362 192 1358Q191 1365 192 1374ZM183 1400Q177 1392 181 1385Q181 1392 186 1399ZM199 1419Q198 1409 203 1402Q203 1411 202 1420ZM178 1431Q172 1422 176 1416Q176 1423 181 1430ZM191 1450Q189 1441 195 1434Q193 1444 194 1450ZM177 1471Q174 1461 180 1455Q179 1464 180 1471ZM178 1496Q177 1487 182 1483Q181 1490 181 1497Z',
    right: 'M358 1365Q353 1356 358 1351Q358 1359 361 1365ZM371 1390Q369 1380 373 1374Q373 1383 374 1390ZM351 1409Q347 1400 351 1395Q351 1402 354 1408ZM378 1428Q376 1420 380 1413Q380 1422 381 1429ZM360 1442Q357 1432 362 1427Q361 1436 363 1442ZM372 1470Q368 1461 373 1455Q372 1465 375 1469ZM358 1490Q354 1483 357 1477Q357 1484 361 1489Z',
  },
  sole: {
    left: [
      'M58 1740C70 1734 94 1733 113 1727L193 1708C205 1705 217 1700 225 1706C230 1710 228 1719 223 1723C216 1728 205 1729 194 1732L158 1741C140 1746 131 1755 111 1761C91 1767 66 1766 58 1760C54 1757 54 1746 58 1740Z',
      'M57 1740C67 1734 93 1731 112 1724L190 1705C204 1701 217 1698 225 1703C230 1706 229 1713 224 1716C218 1721 205 1723 193 1726L157 1735C137 1740 130 1750 110 1755C90 1761 68 1760 59 1755C53 1752 53 1744 57 1740Z',
    ],
    right: [
      'M334 1717C335 1710 349 1707 362 1712L389 1729C415 1737 446 1740 460 1749C466 1754 465 1763 461 1768C451 1776 417 1778 397 1771C379 1766 375 1759 363 1750L342 1738C336 1734 332 1725 334 1717Z',
      'M335 1712C341 1705 352 1705 364 1709L391 1724C418 1736 446 1735 460 1746C466 1750 466 1757 461 1761C451 1770 419 1771 400 1765C383 1759 376 1753 364 1743L342 1732C336 1728 332 1719 335 1712Z',
    ],
  },
  strap: {
    left: [
      'M97 1705Q102 1695 112 1695Q111 1712 114 1721C126 1700 145 1695 160 1698C172 1700 181 1707 188 1717L180 1721C171 1711 160 1706 149 1707C131 1709 121 1720 116 1731L111 1740L106 1739L108 1730Q101 1719 97 1705Z',
      'M116 1730C126 1715 135 1709 149 1707C160 1706 171 1711 180 1721L177 1722C166 1712 157 1710 149 1711C132 1713 123 1724 118 1732L113 1740L111 1740Z',
    ],
    right: [
      'M348 1728C354 1712 367 1701 383 1704C396 1705 408 1714 414 1724C421 1715 431 1708 437 1707L443 1713C434 1719 422 1726 417 1734L415 1746L410 1747L409 1734C403 1722 393 1717 382 1715C371 1713 360 1721 356 1733Z',
      'M356 1733C360 1721 371 1713 382 1715C393 1717 403 1722 409 1734L410 1747L408 1746L406 1735C399 1724 390 1720 382 1718C372 1717 363 1724 358 1735Z',
    ],
  },
};

const stamp = ([href, x, y, rot, sc]) => el('use', { href: `#${href}`, transform: `translate(${x} ${y}) rotate(${rot}) scale(${sc})` });

export function casual() {
  const s = {};
  const { hip, knee, ankle, foot, shoulder, elbow } = PV;

  s.coatBackCenter = empty('coat-back-center');
  for (const side of ['left', 'right']) s[`coatTail_${side}`] = empty(`coat-tail-${side}`);

  // ---- shorts, legs, sandals. The shorts hide the hips, so the legs turn inside them.
  s.pelvis = A('jogger-pelvis', {}, cut('cut-shorts-waist', use('art-shorts')), P(C.pocketSlits, 'shorts-shadow'));
  s.drawstring = A('drawstring', {}, P(C.drawstring, 'shorts-shadow'));
  for (const side of ['left', 'right']) {
    s[`thigh_${side}`] = A(
      `${side}-jogger-thigh`,
      pivotAttrs(hip[side]),
      cut(`cut-thigh-${side}`, use(`art-leg-${side}`)),
      cut(`cut-shorts-${side}`, use('art-shorts')),
    );
    s[`shin_${side}`] = A(`${side}-jogger-shin`, pivotAttrs(knee[side]), cut(`cut-shin-${side}`, use(`art-leg-${side}`)), P(C.legHair[side], 'body-hair'));
    // the rig's ankle joint is the top of a boot: bare, it is only the lower shin
    s[`boot_${side}`] = A(`boot-${side}`, pivotAttrs(ankle[side]), cut(`cut-ankle-${side}`, use(`art-leg-${side}`)));
    s[`foot_${side}`] = A(
      `foot-${side}`,
      {},
      P(C.sole[side][0], 'sandal-shadow'),
      P(C.sole[side][1], 'sandal'),
      cut(`cut-foot-${side}`, use(`art-leg-${side}`)),
      P(C.strap[side][0], 'sandal', { id: `laces-${side}` }),
      P(C.strap[side][1], 'sandal-shadow'),
    );
  }

  // ---- shirt. Collar, placket and print are all part of v3's one shirt drawing.
  s.collar = empty('collar');
  s.neck = A('neck', {}, P(C.neck, 'skin'), P(C.neckLight, 'skin-hi'));
  s.tshirt = empty('t-shirt');
  s.panels = [cut('cut-shirt-body', use('art-shirt'))];
  for (const side of ['left', 'right']) s[`lapel_${side}`] = empty(`${side}-lapel`);

  // ---- arms: v3's T-pose short sleeve, upper arm and forearm on the rig's bones
  for (const side of ['left', 'right']) {
    const t = T_CASUAL[side];
    const [sh, elb, wr] = t.joints;
    s[`sleeveUpper_${side}`] = A(
      `${side}-sleeve-upper`,
      pivotAttrs(shoulder[side]),
      seat(
        side,
        'up',
        sh,
        elb,
        cut(
          `cut-sleeve-${side}`,
          P(t.upper[0], 'skin'),
          P(t.upper[1], 'skin-hi'),
          P(t.sleeve[0], 'shirt'),
          G(null, { 'clip-path': `url(#sleeve-${side}-clip)` }, ...t.print.map(stamp)),
          P(t.sleeve[1], 'shirt-shadow'),
        ),
      ),
    );
    s[`forearm_${side}`] = A(`${side}-sleeve-forearm`, pivotAttrs(elbow[side]), seat(side, 'fo', elb, wr, P(t.fore[0], 'skin'), P(t.fore[1], 'skin-hi')));
    s[`sleeveTip_${side}`] = empty(`${side}-sleeve-tip`);
    s[`cuff_${side}`] = empty(`cuff-${side}`);
    s[`pocketHand_${side}`] = A(
      `pocket-hand-${side}`,
      { 'data-shape': 'pocket' },
      P(C.hand[side][0], 'skin'),
      P(C.hand[side][1], 'skin-hi'),
      P(C.hand[side][2], 'body-hair', { id: `hand-hair-${side}` }),
    );
    s[`pocket_${side}`] = empty(`${side}-pocket`);
  }

  s.extraDefs = [
    G('hibiscus', {}, P(C.hibiscus[0], 'flower'), P(C.hibiscus[1], 'flower-mid'), P(C.hibiscus[2], 'flower-center')),
    P(C.frond, 'leaf', { id: 'frond' }),
    clip('shirt-clip', outline(C.shirt)),
    clip('sleeve-left-clip', outline(T_CASUAL.left.sleeve[0])),
    clip('sleeve-right-clip', outline(T_CASUAL.right.sleeve[0])),
    // T-pose sleeves with a round top where the square shoulder end was (in T-pose coordinates)
    clip('cut-sleeve-left', box(-90, 440, 185, 135), disc([95, 508], 60)),
    clip('cut-sleeve-right', box(439, 440, 185, 135), disc([439, 508], 60)),
    G(
      'art-shirt',
      {},
      P(C.shirt, 'shirt'),
      P(C.shirtSides, 'shirt-shadow'),
      G('botanical-print', { 'clip-path': 'url(#shirt-clip)' }, ...C.print.map(stamp), P(C.peach, 'flower-mid')),
      P(C.collarDark, 'shirt-shadow'),
      P(C.collarLight, 'shirt'),
      G(null, { fill: 'var(--button)' }, ...C.buttons.map(([cx, cy]) => el('circle', { cx, cy, r: 5 }))),
    ),
    G('art-shorts', {}, P(C.shorts, 'shorts'), P(C.shortsShade, 'shorts-shadow')),
    G('art-leg-left', {}, P(C.leg.left[0], 'skin'), P(C.leg.left[1], 'skin-hi')),
    G('art-leg-right', {}, P(C.leg.right[0], 'skin'), P(C.leg.right[1], 'skin-hi')),
    // v3's cuts for the shirt
    // (the body keeps a round shoulder under each sleeve, so a raised arm leaves no hole)
    clip('cut-shirt-body', outline('M147 350H396V448L389 492L395 552L400 620L401 718L450 784V990H85V775L133 717L139 610L146 547L155 489L147 448Z'), disc(shoulder.left, 62), disc(shoulder.right, 62)),
    // shorts: v3's waist piece, and a leg either side that is round at the hip
    clip('cut-shorts-waist', outline('M15 860H525V989L385 1003L328 1024L261 1062L195 1024L141 1003L15 989Z')),
    clip('cut-shorts-left', box(15, 1017, 246.3, 251), disc(hip.left, 83)),
    clip('cut-shorts-right', box(260.7, 1017, 262, 251), disc(hip.right, 86)),
    // legs: split at the rig's knee, at the height of its boot top and at its foot joint
    clip('cut-thigh-left', box(40, 1180, 228, 148), disc(knee.left, 46)),
    clip('cut-thigh-right', box(268, 1180, 228, 148), disc(knee.right, 50)),
    clip('cut-shin-left', box(40, 1328, 228, 226), disc(knee.left, 46)),
    clip('cut-shin-right', box(268, 1328, 228, 226), disc(knee.right, 50)),
    clip('cut-ankle-left', box(40, 1550, 228, 148)),
    clip('cut-ankle-right', box(268, 1550, 228, 148)),
    clip('cut-foot-left', box(40, 1694, 228, 120), disc(foot.left, 50)),
    clip('cut-foot-right', box(268, 1694, 228, 120), disc(foot.right, 50)),
  ];
  return s;
}
