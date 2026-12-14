// The character build shared by every rig version: assembles the rig tree from a
// head module and an outfit module, writes the rigs and the sheets, and runs the
// validation. build-v4.mjs and build-v5.mjs each call it with their own art.
//
// For one version it writes:
//   formal/character-v{n}-rig.svg, formal/character-v{n}-expression-sheet.svg,
//   formal/character-v{n}-pose-sheet.svg, casual/character-v{n}-rig.svg
// and, when the version owns its pose data, formal/character-v{n}-poses.json.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { A, G, J, commands, el, find, r1, render, walk } from './lib.mjs';
import { buildPoses } from './poses.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const VIEW = [920, 1840];
const ORIGIN = [192, 15]; // #character translate, same as v3

const pivotAttrs = (p) => ({ 'data-pivot-x': p[0], 'data-pivot-y': p[1] });
const styleVars = (vars) =>
  Object.entries(vars)
    .map(([k, v]) => `--${k}:${v}`)
    .join(';');
const sideOf = (id) => (id.includes('left') ? 'left' : 'right');

/**
 * @param {object} cfg
 * @param {number} cfg.version       4, 5 ...: names the files and the titles
 * @param {object} cfg.head          head module: EXPRESSIONS, MORPH_PARTS, headArt, headDefs, morphTargets, openHand, curlHand, relaxedHand, pupilOffsets,
 *                                   and neckArt unless every outfit brings its own `neck`
 * @param {object} cfg.outfits       outfit module: PV, FR, FORMAL_VARS, CASUAL_VARS, formal, casual
 * @param {object} cfg.sharedVars    colours both outfits share (skin, hair, face)
 * @param {string} [cfg.posesFrom]   use this existing pose file unchanged instead of writing one for this version
 * @param {string} [cfg.sameRigAs]   version tag of a rig this one must match id for id and pivot for pivot (e.g. 'v4')
 * @param {string[]} [cfg.argv]
 */
export function buildCharacter({ version, head, outfits, sharedVars, posesFrom, sameRigAs, argv = process.argv }) {
  const { EXPRESSIONS, MORPH_PARTS, curlHand, headArt, headDefs, morphTargets, neckArt, openHand, pupilOffsets, relaxedHand } = head;
  const { CASUAL_VARS, FORMAL_VARS, FR, PV, casual, formal } = outfits;
  const V = `V${version}`;
  const tag = `v${version}`;
  const file = (kind) => `character-${tag}-${kind}`;

  // ---------------------------------------------------------------- rig tree

  function characterTree(o) {
    const meta = {
      ...el('metadata', { id: 'face-rig-metadata' }),
      text: JSON.stringify({
        headPivot: PV.head,
        expressions: EXPRESSIONS,
        morphParts: MORPH_PARTS,
        targetId: '{part}--{expression}',
        blink: ['eyelid-left--closed', 'eyelid-right--closed'],
        eyePupils: ['pupil-left', 'pupil-right'],
        eyeApertures: ['eye-white-left', 'eye-white-right'],
        turn: 'slide #face-features within data-turn-max-x/y; slide #hair-front by about 0.6 of that',
      }),
    };
    const arm = (sd) =>
      G(
        `shoulder-${sd}`,
        pivotAttrs(PV.shoulderGroup[sd]),
        J(
          `joint-${sd}-shoulder`,
          PV.shoulder[sd],
          o[`sleeveUpper_${sd}`],
          J(
            `joint-${sd}-elbow`,
            PV.elbow[sd],
            o[`forearm_${sd}`],
            o[`sleeveTip_${sd}`],
            J(`joint-${sd}-wrist`, PV.wrist[sd], o[`pocketHand_${sd}`], openHand(sd, PV.wrist[sd], FR[sd].fo.angle), curlHand(sd, PV.wrist[sd], FR[sd].fo.angle), relaxedHand(sd, PV.wrist[sd], FR[sd].fo.angle)),
            o[`cuff_${sd}`],
          ),
        ),
      );
    const leg = (sd) =>
      J(
        `joint-${sd}-hip`,
        PV.hip[sd],
        J(`joint-${sd}-knee`, PV.knee[sd], J(`joint-${sd}-ankle`, PV.ankle[sd], o[`boot_${sd}`], J(`joint-${sd}-foot`, PV.foot[sd], o[`foot_${sd}`])), o[`shin_${sd}`]),
        o[`thigh_${sd}`],
      );
    return G(
      'character',
      { transform: `translate(${ORIGIN[0]} ${ORIGIN[1]})` },
      J(
        'joint-pelvis',
        PV.pelvis,
        G('coat-back', {}, o.coatBackCenter, J('joint-coat-tail-left', PV.tail.left, o.coatTail_left), J('joint-coat-tail-right', PV.tail.right, o.coatTail_right)),
        G('joggers', {}, leg('left'), leg('right'), o.pelvis, o.drawstring),
        J(
          'joint-torso',
          PV.torso,
          J('joint-collar', PV.collar, o.collar),
          J('joint-neck', PV.neck, o.neck ?? neckArt(), J('joint-head', PV.head, meta, headArt())),
          G(
            'chest',
            pivotAttrs(PV.chest),
            o.tshirt,
            G('coat-front', {}, G('coat-front-panels', {}, A('coat-panels', {}, ...o.panels), J('joint-left-lapel', PV.lapel.left, o.lapel_left), J('joint-right-lapel', PV.lapel.right, o.lapel_right))),
          ),
          arm('left'),
          arm('right'),
        ),
        G('pocket-openings', {}, J('joint-left-pocket', PV.pocket.left, o.pocket_left), J('joint-right-pocket', PV.pocket.right, o.pocket_right)),
      ),
    );
  }

  function morphDefs(only) {
    const T = morphTargets();
    return G(
      'morph-targets',
      {},
      ...Object.entries(T)
        .filter(([id]) => !only || only.some((e) => id.endsWith(`--${e}`)))
        .map(([id, d]) => el('path', { id, d })),
    );
  }

  function rigSvg(name, outfit, vars) {
    const tree = characterTree(outfit);
    const svg = el(
      'svg',
      {
        xmlns: 'http://www.w3.org/2000/svg',
        width: VIEW[0],
        height: VIEW[1],
        viewBox: `0 0 ${VIEW[0]} ${VIEW[1]}`,
        role: 'img',
        'aria-labelledby': 'character-title character-description',
        style: styleVars({ ...vars, ...sharedVars }),
      },
      [
        { ...el('title', { id: 'character-title' }), text: `${name} paper-cut character ${V} rig` },
        {
          ...el('desc', { id: 'character-description' }),
          text: `${name} outfit on the shared ${V} rig: joints carry data-pivot-x/y, expression morph targets are in defs, hands rest in the pockets. Left and right refer to the screen.`,
        },
        el('defs', {}, [...headDefs(), ...outfit.extraDefs, morphDefs()]),
        el('rect', { id: 'background', width: VIEW[0], height: VIEW[1], fill: 'var(--bg)' }),
        tree,
      ],
    );
    return { svg, tree, outfit, text: render(svg) };
  }

  // ---------------------------------------------------------------- instancing (sheets)

  function jointTransform(node, pose) {
    const j = pose.joints?.[node.attrs.id];
    const [px, py] = node.pivot;
    if (!j) return '';
    const t = j.x || j.y ? `translate(${r1(j.x || 0)} ${r1(j.y || 0)}) ` : '';
    return `${t}rotate(${r1(j.rotate || 0)} ${px} ${py})`;
  }

  /** Render one posed / expressive copy of the rig, static leaves as <use>. */
  function instance(node, ctx) {
    if (typeof node === 'string' || node.tag === 'metadata') return '';
    const id = node.attrs.id;
    if (ctx.skip?.has(id)) return '';
    const shape = node.attrs['data-shape'];
    if (shape && (ctx.pose.hands?.[sideOf(id)] ?? 'pocket') !== shape) return '';
    if (node.morph) return `<use href="#${node.morph}--${ctx.expr}"${node.attrs.fill ? ` fill="${node.attrs.fill}"` : ''}/>`;
    if (node.echo) return `<use href="#${node.echo}--${ctx.expr}" y="${node.attrs.y}" fill="${node.attrs.fill}"/>`;
    if (node.pupil) {
      ctx.leaves.set(id, node);
      const [dx, dy] = pupilOffsets()[ctx.expr];
      return `<use href="#${id}"${dx || dy ? ` transform="translate(${dx} ${dy})"` : ''}/>`;
    }
    if (node.art) {
      if (!node.kids.length) return '';
      ctx.leaves.set(id, node);
      const seg = ctx.pose.segments?.[id];
      let tf = '';
      if (seg?.scaleY !== undefined) {
        const py = +node.attrs['data-pivot-y'];
        tf = ` transform="translate(0 ${r1(py * (1 - seg.scaleY))}) scale(1 ${seg.scaleY})"`;
      }
      return `<use href="#${id}"${tf}/>`;
    }
    const kids = node.kids.map((k) => instance(k, ctx)).join('');
    if (node.joint) {
      const tf = jointTransform(node, ctx.pose);
      return tf ? `<g transform="${tf}">${kids}</g>` : kids;
    }
    const keep = Object.entries(node.attrs)
      .filter(([k]) => k !== 'id' && k !== 'display' && !k.startsWith('data-'))
      .map(([k, v]) => ` ${k}="${v}"`)
      .join('');
    if (node.tag === 'g' && !keep) return kids;
    return node.kids.length ? `<${node.tag}${keep}>${kids}</${node.tag}>` : `<${node.tag}${keep}/>`;
  }

  function leafDefs(leaves) {
    // a leaf that is hidden in the rig (display="none") must be visible as a <use> source
    return [...leaves.values()].map((n) => ({ ...n, attrs: { ...n.attrs, display: undefined } }));
  }

  function sheetSvg({ title, desc, width, height, vars, cells, leaves, morphOnly, labelY, extraDefs = [] }) {
    const svg = el(
      'svg',
      { xmlns: 'http://www.w3.org/2000/svg', width, height, viewBox: `0 0 ${width} ${height}`, role: 'img', 'aria-labelledby': 'sheet-title sheet-description', style: styleVars({ ...vars, ...sharedVars }) },
      [
        { ...el('title', { id: 'sheet-title' }), text: title },
        { ...el('desc', { id: 'sheet-description' }), text: desc },
        el('defs', {}, [...headDefs(), ...extraDefs, ...leafDefs(leaves), morphDefs(morphOnly)]),
        el('rect', { id: 'background', width, height, fill: 'var(--bg)' }),
        ...cells.map((c) => c.markup),
        G(
          'labels',
          { 'font-family': 'ui-monospace, Menlo, Consolas, monospace', 'font-size': labelY.size, fill: '#55585F', 'text-anchor': 'middle' },
          ...cells.map((c) => ({ ...el('text', { x: c.cx, y: labelY.y }), text: c.label })),
        ),
      ],
    );
    return render(svg);
  }

  // ---------------------------------------------------------------- build

  const formalOutfit = formal();
  const casualOutfit = casual();
  const formalRig = rigSvg('Formal', formalOutfit, FORMAL_VARS);
  const casualRig = rigSvg('Casual', casualOutfit, CASUAL_VARS);

  // poses: data first, then the sheet is rendered from the JSON that is on disk
  let posesRel = `formal/${file('poses.json')}`;
  if (posesFrom) {
    posesRel = posesFrom;
  } else {
    fs.writeFileSync(path.join(ROOT, posesRel), JSON.stringify(buildPoses(formalRig.tree), null, 2) + '\n');
  }
  const posesPath = path.join(ROOT, posesRel);
  const POSES = JSON.parse(fs.readFileSync(posesPath, 'utf8')).poses;
  const posesName = path.basename(posesRel);

  function poseSheet(rig, vars, names, title) {
    const leaves = new Map();
    const W = 1000;
    const cells = names.map((name, i) => {
      const inner = instance(rig.tree, { pose: POSES[name], expr: 'neutral', leaves });
      return {
        label: name,
        cx: i * W + W / 2,
        markup: { ...el('svg', { id: `pose-${name}`, x: i * W, y: 0, width: W, height: VIEW[1], viewBox: `-40 0 ${W} ${VIEW[1]}` }), text: `\n${inner}\n` },
      };
    });
    return sheetSvg({
      title,
      desc: `Each pose is the ${V} rig with ${posesName} applied: translate(x y) rotate(deg pivot) per joint, scaleY on the listed sleeve segments, hand shapes switched. Left and right refer to the screen.`,
      width: W * names.length,
      height: VIEW[1] + 60,
      vars,
      cells,
      leaves,
      morphOnly: ['neutral'],
      extraDefs: rig.outfit.extraDefs,
      labelY: { y: VIEW[1] + 40, size: 34 },
    });
  }

  function expressionSheet(rig, vars) {
    const leaves = new Map();
    const W = 470;
    const H = 640;
    const skip = new Set(['coat-back', 'joggers', 'pocket-openings']);
    const cells = EXPRESSIONS.map((expr, i) => {
      const inner = instance(rig.tree, { pose: POSES.idle, expr, leaves, skip });
      return {
        label: expr,
        cx: i * W + W / 2,
        markup: { ...el('svg', { id: `expression-${expr}`, x: i * W, y: 0, width: W, height: H, viewBox: `${ORIGIN[0] + 33} ${ORIGIN[1]} ${W} ${H}` }), text: `\n${inner}\n` },
      };
    });
    return sheetSvg({
      title: `Formal paper-cut character ${V} expression sheet`,
      desc: `Five portraits built from the ${V} rig by swapping in the morph target paths (mouth, lower lip, mustache, eyebrows, upper and lower lids) and the per-expression pupil offsets.`,
      width: W * EXPRESSIONS.length,
      height: H + 50,
      vars,
      cells,
      leaves,
      extraDefs: rig.outfit.extraDefs,
      labelY: { y: H + 34, size: 24 },
    });
  }

  const POSE_NAMES = ['idle', 'thinking', 'listening', 'presenting', 'wave', 'relaxed', 'leaning'];
  const outputs = {
    [`formal/${file('rig.svg')}`]: formalRig.text,
    [`casual/${file('rig.svg')}`]: casualRig.text,
    [`formal/${file('expression-sheet.svg')}`]: expressionSheet(formalRig, FORMAL_VARS),
    [`formal/${file('pose-sheet.svg')}`]: poseSheet(formalRig, FORMAL_VARS, POSE_NAMES, `Formal paper-cut character ${V} pose sheet`),
  };
  for (const [rel, text] of Object.entries(outputs)) fs.writeFileSync(path.join(ROOT, rel), text);

  // Extra check sheets (not deliverables): the same pose data on the casual rig.
  if (argv.includes('--check')) {
    const dir = argv[argv.indexOf('--check') + 1];
    fs.writeFileSync(path.join(dir, 'casual-pose-sheet.svg'), poseSheet(casualRig, CASUAL_VARS, POSE_NAMES, 'Casual pose check'));
  }

  // ---------------------------------------------------------------- validation

  const problems = [];
  const idsOf = (text) => [...text.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const dupes = (ids) => [...new Set(ids.filter((v, i) => ids.indexOf(v) !== i))];

  for (const [rel, text] of Object.entries(outputs)) {
    const kb = Buffer.byteLength(text) / 1024;
    if (rel.endsWith('rig.svg') && kb >= 90) problems.push(`${rel} is ${kb.toFixed(1)} KB (limit 90)`);
    for (const bad of ['<script', '<foreignObject', '<image', '<filter', 'Gradient', 'xlink:href', 'url(http', 'href="http']) {
      if (text.includes(bad)) problems.push(`${rel} contains ${bad}`);
    }
    const d = dupes(idsOf(text));
    if (d.length) problems.push(`${rel} duplicate ids: ${d.join(', ')}`);
    for (const m of text.matchAll(/url\(#([^)]+)\)|href="#([^"]+)"/g)) {
      const ref = m[1] || m[2];
      if (!text.includes(`id="${ref}"`)) problems.push(`${rel} dangling reference #${ref}`);
    }
  }

  // morph targets: identical command sequence per part
  const T = morphTargets();
  for (const part of MORPH_PARTS) {
    const seqs = Object.entries(T).filter(([id]) => id.startsWith(`${part}--`));
    const first = commands(seqs[0][1]);
    for (const [id, d] of seqs) if (commands(d) !== first) problems.push(`morph ${id}: ${commands(d)} != ${first}`);
    const visible = find(formalRig.tree, part);
    if (!visible || visible.attrs.d !== T[`${part}--neutral`]) problems.push(`visible ${part} is not the neutral target`);
  }

  // v3 ids and pivots carried over
  const v3 = fs.readFileSync(path.join(ROOT, 'formal', 'character-v3-body-rig.svg'), 'utf8');
  const formalIds = new Set(idsOf(formalRig.text));
  const casualIds = new Set(idsOf(casualRig.text));
  const missingV3 = [...new Set(idsOf(v3))].filter((id) => !formalIds.has(id));
  for (const m of v3.matchAll(/id="(joint-[^"]+)" data-pivot-x="([^"]+)" data-pivot-y="([^"]+)"/g)) {
    const n = find(formalRig.tree, m[1]);
    if (!n || String(n.pivot[0]) !== m[2] || String(n.pivot[1]) !== m[3]) problems.push(`pivot changed for ${m[1]}`);
  }
  const rigIds = (tree) => {
    const ids = [];
    walk(tree, (n) => {
      if (n.attrs.id) ids.push(n.attrs.id);
    });
    return ids;
  };
  const casualRigIds = new Set(rigIds(casualRig.tree));
  const notInCasual = rigIds(formalRig.tree).filter((id) => !casualRigIds.has(id));
  const casualOnly = [...casualIds].filter((id) => !formalIds.has(id));
  if (notInCasual.length) problems.push(`ids missing from casual: ${notInCasual.join(', ')}`);

  // joints and pivots identical in both rigs
  const joints = (tree) => {
    const o = {};
    walk(tree, (n) => {
      if (n.joint) o[n.attrs.id] = `${n.attrs['data-pivot-x']},${n.attrs['data-pivot-y']}`;
    });
    return o;
  };
  const pivoted = (tree) => {
    const o = {};
    walk(tree, (n) => {
      if (n.attrs['data-pivot-x'] !== undefined) o[n.attrs.id] = `${n.attrs['data-pivot-x']},${n.attrs['data-pivot-y']}`;
    });
    return o;
  };
  const jf = pivoted(formalRig.tree);
  const jc = pivoted(casualRig.tree);
  for (const id of Object.keys(jf)) if (jf[id] !== jc[id]) problems.push(`pivot mismatch formal/casual: ${id}`);

  // the poses on disk only name joints and segments this rig has
  for (const [name, pose] of Object.entries(POSES)) {
    for (const id of [...Object.keys(pose.joints ?? {}), ...Object.keys(pose.segments ?? {})]) {
      if (!formalIds.has(id)) problems.push(`pose ${name} refers to #${id}, which this rig does not have`);
    }
  }

  // a rig that reuses another version's pose data and site code must match it part for part
  const extra = [];
  if (sameRigAs) {
    for (const outfit of ['formal', 'casual']) {
      const otherRel = `${outfit}/character-${sameRigAs}-rig.svg`;
      const other = fs.readFileSync(path.join(ROOT, otherRel), 'utf8');
      const mine = outfit === 'formal' ? formalRig : casualRig;
      const mineIds = new Set(rigIds(mine.tree));
      const otherIds = [...new Set(idsOf(other.slice(other.indexOf('<g id="character"'))))];
      const lost = otherIds.filter((id) => !mineIds.has(id));
      if (lost.length) problems.push(`${outfit}: ids of ${sameRigAs} missing here: ${lost.join(', ')}`);
      const added = [...mineIds].filter((id) => !otherIds.includes(id));
      extra.push(`${outfit} ids not in ${sameRigAs} (${added.length}): ${added.join(', ') || 'none'}`);
      const mineJoints = joints(mine.tree);
      for (const m of other.matchAll(/<g id="(joint-[^"]+)" data-pivot-x="([^"]+)" data-pivot-y="([^"]+)"/g)) {
        if (mineJoints[m[1]] !== `${m[2]},${m[3]}`) problems.push(`${outfit}: pivot of ${m[1]} differs from ${sameRigAs}`);
      }
      for (const part of MORPH_PARTS) {
        for (const m of other.matchAll(new RegExp(`<path id="(${part}--[a-z-]+)" d="([^"]+)"`, 'g'))) {
          if (!T[m[1]]) problems.push(`${outfit}: morph target ${m[1]} of ${sameRigAs} is missing here`);
          else if (commands(T[m[1]]) !== commands(m[2])) problems.push(`${outfit}: ${m[1]} has a different point structure from ${sameRigAs}`);
        }
      }
    }
  }

  console.log('files:');
  const listed = { ...outputs };
  if (!posesFrom) listed[posesRel] = fs.readFileSync(posesPath, 'utf8');
  for (const [rel, text] of Object.entries(listed)) {
    console.log(`  ${rel.padEnd(46)} ${(Buffer.byteLength(text) / 1024).toFixed(1)} KB`);
  }
  if (posesFrom) console.log(`poses: ${posesRel} (used unchanged)`);
  console.log(`v3 ids not carried over (${missingV3.length}): ${missingV3.join(', ') || 'none'}`);
  console.log(`casual-only ids (${casualOnly.length}): ${casualOnly.join(', ') || 'none'}`);
  for (const line of extra) console.log(line);
  console.log(`pivoted groups: ${Object.keys(jf).length}`);
  console.log(problems.length ? `PROBLEMS:\n  ${problems.join('\n  ')}` : 'validation: ok');
  if (problems.length) process.exitCode = 1;
  return { formalRig, casualRig, problems };
}
