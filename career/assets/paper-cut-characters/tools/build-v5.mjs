// Generates the v5 paper-cut character: the v3 artwork on the v4 rig.
//   formal/character-v5-rig.svg, formal/character-v5-expression-sheet.svg,
//   formal/character-v5-pose-sheet.svg, casual/character-v5-rig.svg
// Run: node career/assets/paper-cut-characters/tools/build-v5.mjs
//
// v5 has no pose data of its own: it is posed by formal/character-v4-poses.json, which
// this build reads and never writes. The build fails if the v5 rig stops matching v4's
// ids, joint pivots or the point structure of any morph target.
import { buildCharacter } from './build-rig.mjs';
import * as head from './head-v5.mjs';
import * as outfits from './outfits-v5.mjs';

// v3's colours. The glasses are v4's shape; since v3 (2026-12-15) their wire is
// the hero avatar's dark bronze (sampled from eyewear-round-clear) instead of
// v4's silver, so the paper-cut figure and the hero wear the same glasses.
const SHARED_VARS = {
  skin: '#D99469',
  'skin-hi': '#F0B487',
  'skin-shadow': '#C4835A',
  hair: '#08090D',
  'hair-mid': '#24262B',
  pupil: '#08090D',
  'eye-white': '#F0B487',
  lip: '#D99469',
  mouth: '#08090D',
  teeth: '#F3EDE3',
  wire: '#4A3326',
  lens: '#C9CDD2',
  glint: '#FFFFFF',
};

buildCharacter({ version: 5, head, outfits, sharedVars: SHARED_VARS, posesFrom: 'formal/character-v4-poses.json', sameRigAs: 'v4' });
