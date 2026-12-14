// Copies the built characters into the site as TypeScript modules:
//   src/features/paper-character/data/rig.generated.ts            v4 formal outfit, poses, rig facts
//   src/features/paper-character/data/rig-casual.generated.ts     v4 casual outfit (same rig, loaded on demand)
//   src/features/paper-character/data/rig-v5.generated.ts         v5, same exports as rig.generated.ts
//   src/features/paper-character/data/rig-casual-v5.generated.ts  v5 casual outfit
// It reads the rig files and formal/character-v4-poses.json (which poses both
// versions) as build-v4.mjs and build-v5.mjs wrote them and changes nothing
// about the art: each markup is the rig file's own <defs> and #character group,
// with whitespace between tags removed and the <metadata> note dropped.
// src/features/paper-character/version.ts picks which version the site shows.
// Run (after the builds): node career/assets/paper-cut-characters/tools/export-site.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const REPO = path.resolve(HERE, '../../../..');
const OUT_DIR = path.join(REPO, 'src/features/paper-character/data');

const attr = (tag, name) => new RegExp(`\\s${name}="([^"]*)"`).exec(tag)?.[1];
const quote = (json) => json.replace(/"/g, "'");

/** One rig file -> its colours, its markup and the bits of metadata the site needs. */
function readRig(rel) {
  const svg = fs.readFileSync(path.join(ROOT, rel), 'utf8');
  const rootTag = /<svg[^>]*>/.exec(svg)[0];
  const [, , width, height] = attr(rootTag, 'viewBox').split(' ').map(Number);
  const vars = Object.fromEntries(
    attr(rootTag, 'style')
      .split(';')
      .filter(Boolean)
      .map((pair) => pair.split(':').map((v) => v.trim()))
      .filter(([k]) => k !== '--bg'),
  );
  const defs = /<defs>[\s\S]*<\/defs>/.exec(svg)[0];
  const character = svg.slice(svg.indexOf('<g id="character"'), svg.lastIndexOf('</svg>'));
  const metadata = JSON.parse(/<metadata[^>]*>([\s\S]*?)<\/metadata>/.exec(character)[1]);
  const markup = (defs + character)
    .replace(/<metadata[\s\S]*?<\/metadata>/, '')
    .replace(/>\s+</g, '><')
    .trim();
  const ids = new Set([...markup.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  const pivots = Object.fromEntries([...markup.matchAll(/\sid="([^"]+)" data-pivot-x="([^"]+)" data-pivot-y="([^"]+)"/g)].map((m) => [m[1], `${m[2]},${m[3]}`]));
  // the rig itself, without what an outfit keeps in <defs> for its own art
  const rigIds = [...character.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  return { rel, width, height, vars, character, metadata, markup, ids, rigIds, pivots };
}

const posesDoc = JSON.parse(fs.readFileSync(path.join(ROOT, 'formal/character-v4-poses.json'), 'utf8'));
const kb = (text) => `${(Buffer.byteLength(text) / 1024).toFixed(1)} KB`;
const allProblems = [];
const files = [];

/** One character version -> its two modules. `suffix` is '' for v4 (the original file names). */
function exportVersion(tag, suffix) {
const formal = readRig(`formal/character-${tag}-rig.svg`);
const casual = readRig(`casual/character-${tag}-rig.svg`);
const { metadata } = formal;

const origin = /<g id="character" transform="translate\(([\d.-]+) ([\d.-]+)\)"/.exec(formal.character);
const slot = /<g id="brain-slot"[^>]*>/.exec(formal.character)[0];
const features = /<g id="face-features"[^>]*>/.exec(formal.character)[0];

const problems = [];
for (const rig of [formal, casual]) {
  if (rig.markup.includes("'") || rig.markup.includes('\\') || rig.markup.includes('\n')) problems.push(`${rig.rel}: markup needs escaping for a single-quoted string`);
  for (const part of metadata.morphParts) {
    if (!rig.ids.has(part)) problems.push(`${rig.rel}: morph part #${part} is missing`);
    for (const e of metadata.expressions) if (!rig.ids.has(`${part}--${e}`)) problems.push(`${rig.rel}: morph target #${part}--${e} is missing`);
  }
  for (const [name, pose] of Object.entries(posesDoc.poses)) {
    for (const id of [...Object.keys(pose.joints), ...Object.keys(pose.segments)]) {
      if (!rig.ids.has(id)) problems.push(`${rig.rel}: pose ${name} refers to #${id}, which the rig does not have`);
    }
  }
}
// one runtime drives both outfits, so the casual rig must have every id and pivot the formal one has
for (const id of formal.rigIds) if (id !== 'face-rig-metadata' && !casual.ids.has(id)) problems.push(`casual rig is missing #${id}`);
for (const [id, pivot] of Object.entries(formal.pivots)) if (casual.pivots[id] !== pivot) problems.push(`pivot of #${id} differs between the outfits`);
if (casual.width !== formal.width || casual.height !== formal.height) problems.push('the two rigs have different viewBoxes');

const poses = Object.fromEntries(
  Object.entries(posesDoc.poses).map(([name, pose]) => [name, { joints: pose.joints, segments: pose.segments, hands: pose.hands, ...(pose.anchors ? { anchors: pose.anchors } : {}) }]),
);

const formalModule = `/** @format */

/**
 * GENERATED by career/assets/paper-cut-characters/tools/export-site.mjs from
 * formal/character-${tag}-rig.svg and formal/character-v4-poses.json (rig version
 * ${posesDoc.version}). Do not edit by hand: rebuild the character, then run the export again.
 */

/** The rig file's viewBox size. */
export const RIG_SIZE = { width: ${formal.width}, height: ${formal.height} };

/** Offset of #character inside the viewBox: character coordinates + origin = viewBox coordinates. */
export const RIG_ORIGIN = { x: ${origin[1]}, y: ${origin[2]} };

/** The rig's colours, as the CSS variables the art refers to. */
export const RIG_VARS: Record<string, string> = ${quote(JSON.stringify(formal.vars, null, 2))};

export const RIG_EXPRESSIONS = ${quote(JSON.stringify(metadata.expressions))} as const;

/** Paths whose \`d\` is blended between the \`{part}--{expression}\` targets in <defs>. */
export const RIG_MORPH_PARTS = ${quote(JSON.stringify(metadata.morphParts))} as const;

/** How far #face-features may slide to fake a head turn, in rig px. */
export const RIG_TURN_MAX = { x: ${attr(features, 'data-turn-max-x')}, y: ${attr(features, 'data-turn-max-y')} };

/** The brain window in his head (#brain-slot, clipped by #brain-window), in character coordinates. */
export const RIG_BRAIN_WINDOW = { x: ${attr(slot, 'data-x')}, y: ${attr(slot, 'data-y')}, width: ${attr(slot, 'data-width')}, height: ${attr(slot, 'data-height')} };

export type RigHandShape = 'pocket' | 'open' | 'curl' | 'relaxed';

export interface RigPose {
  /** Per joint id: translate(x y) then rotate(rotate) about the joint's pivot. */
  joints: Record<string, { rotate?: number; x?: number; y?: number }>;
  /** Per sleeve leaf id: scale its y about its own pivot (foreshortening). */
  segments: Record<string, { scaleY?: number }>;
  hands: { left: RigHandShape; right: RigHandShape };
  /** Points in rig viewBox units for lining a pose up with the page. */
  anchors?: Record<string, { x: number; y: number }>;
}

export type RigPoseName = ${Object.keys(poses).map((n) => `'${n}'`).join(' | ')};

export const RIG_POSES: Record<RigPoseName, RigPose> = ${quote(JSON.stringify(poses, null, 2))};

/** <defs> and the #character group of the formal rig file. */
export const RIG_MARKUP =
  '${formal.markup}';
`;

const casualModule = `/** @format */

/**
 * GENERATED by career/assets/paper-cut-characters/tools/export-site.mjs from
 * casual/character-${tag}-rig.svg (rig version ${posesDoc.version}). Do not edit by hand: rebuild the
 * character, then run the export again.
 *
 * The casual outfit on the same rig as rig${suffix}.generated.ts: same ids, joints and
 * pivots, so the same poses and the same runtime drive it. It is its own
 * module so pages can load it only when they are about to show it.
 */

/** The casual rig's colours, as the CSS variables its art refers to. */
export const CASUAL_RIG_VARS: Record<string, string> = ${quote(JSON.stringify(casual.vars, null, 2))};

/** <defs> and the #character group of the casual rig file. */
export const CASUAL_RIG_MARKUP =
  '${casual.markup}';
`;

allProblems.push(...problems);
files.push([`rig${suffix}.generated.ts`, formalModule, `(${Object.keys(poses).length} poses, ${metadata.morphParts.length} morph parts)`]);
files.push([`rig-casual${suffix}.generated.ts`, casualModule, `(${casual.ids.size - formal.ids.size} ids of its own)`]);
}

exportVersion('v4', '');
exportVersion('v5', '-v5');

if (allProblems.length) {
  console.log(`PROBLEMS:\n  ${allProblems.join('\n  ')}`);
  process.exitCode = 1;
} else {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  for (const [name, text, note] of files) {
    fs.writeFileSync(path.join(OUT_DIR, name), text);
    console.log(`${name.padEnd(30)} ${kb(text)}  ${note}`);
  }
}
