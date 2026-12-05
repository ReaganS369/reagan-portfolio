// Generates the v4 paper-cut character files from one shared rig description:
//   formal/character-v4-rig.svg, formal/character-v4-expression-sheet.svg,
//   formal/character-v4-poses.json, formal/character-v4-pose-sheet.svg,
//   casual/character-v4-rig.svg
// Run: node career/assets/paper-cut-characters/tools/build-v4.mjs
//
// The rig tree, the sheets and the validation live in build-rig.mjs, which
// build-v5.mjs shares. v4 owns the pose data: character-v4-poses.json is written here.
import { buildCharacter } from './build-rig.mjs';
import * as head from './head.mjs';
import * as outfits from './outfits.mjs';

const SHARED_VARS = {
  skin: '#DC9B6E',
  'skin-hi': '#F0B990',
  'skin-shadow': '#BC7A52',
  'skin-deep': '#8F5437',
  hair: '#0B0B0E',
  'hair-mid': '#1F2026',
  'hair-hi': '#3A3C44',
  iris: '#3A2418',
  pupil: '#0B0B0E',
  'eye-white': '#DAD3C9',
  lash: '#1B1210',
  lip: '#B46E5A',
  mouth: '#3A1C18',
  teeth: '#F3EDE3',
  wire: '#9AA0A6',
  lens: '#C9CDD2',
  glint: '#FFFFFF',
};

buildCharacter({ version: 4, head, outfits, sharedVars: SHARED_VARS });
