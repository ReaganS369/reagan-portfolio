/** @format */

import { CHARACTER_VERSION } from '../version';
import * as v4 from './rig.generated';
import * as v5 from './rig-v5.generated';

/**
 * The rig of the character version chosen in ../version.ts. Everything on the
 * site reads the rig from here, never from a generated file directly, so the
 * switch reaches every copy of him.
 */
interface RigModule {
  RIG_SIZE: { width: number; height: number };
  RIG_ORIGIN: { x: number; y: number };
  RIG_VARS: Record<string, string>;
  RIG_EXPRESSIONS: typeof v4.RIG_EXPRESSIONS;
  RIG_MORPH_PARTS: typeof v4.RIG_MORPH_PARTS;
  RIG_TURN_MAX: { x: number; y: number };
  RIG_POSES: typeof v4.RIG_POSES;
  RIG_MARKUP: string;
}
const rig: RigModule = CHARACTER_VERSION === 'v5' ? v5 : v4;

export type { RigHandShape, RigPose, RigPoseName } from './rig.generated';

export const RIG_SIZE = rig.RIG_SIZE;
export const RIG_ORIGIN = rig.RIG_ORIGIN;
export const RIG_VARS = rig.RIG_VARS;
export const RIG_EXPRESSIONS = rig.RIG_EXPRESSIONS;
export const RIG_MORPH_PARTS = rig.RIG_MORPH_PARTS;
export const RIG_TURN_MAX = rig.RIG_TURN_MAX;
export const RIG_POSES = rig.RIG_POSES;
export const RIG_MARKUP = rig.RIG_MARKUP;

/** The casual outfit of the same version, loaded when a page is about to show it. */
export function loadCasualRig(): Promise<{ markup: string; vars: Record<string, string> }> {
  const load = CHARACTER_VERSION === 'v5' ? import('./rig-casual-v5.generated') : import('./rig-casual.generated');
  return load.then((m) => ({ markup: m.CASUAL_RIG_MARKUP, vars: m.CASUAL_RIG_VARS }));
}
