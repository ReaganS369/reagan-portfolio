/** @format */

import { CHARACTER_CROPS } from '@/src/features/paper-character/components/PaperCharacter';
import { RIG_ORIGIN, RIG_POSES } from '@/src/features/paper-character/data/activeRig';

/**
 * Where the paper-cut character stands on the homepage, as plain geometry.
 *
 * A placement says where the rig's viewBox origin is on screen and how many
 * pixels one rig unit is. Both the fixed SVG character (HomeCharacter) and the
 * 3D image (ScrollAvatar) read their How I Think spot from here, so the two
 * are exactly on top of each other when one turns into the other.
 */
export interface Placement {
  /** Screen x of the rig viewBox origin, px. */
  x: number;
  /** Screen y of the rig viewBox origin, px. */
  y: number;
  /** Pixels per rig unit. */
  u: number;
}

/** The figure's extents in rig viewBox units (measured from the art, idle pose). */
export const FIGURE = {
  hairTop: 24,
  soles: 1812,
  left: 244,
  right: 682,
  /** The furthest any pose reaches to screen left (an open hand, a leaning elbow). */
  reach: -120,
};

/** The reference render the rig was traced from is this many character units wide. */
const TRACE_WIDTH = 535;

/** Leaning: the point under his elbow that rests on the ledge, in rig viewBox units. */
export const LEDGE = RIG_POSES.leaning.anchors?.ledge ?? { x: 42, y: 688 };
/** Leaning: where the right end of the ledge sits under his forearm (just short of his coat). */
export const LEDGE_END = 205;

/**
 * Beside How I Think: half body standing on the bottom of the screen, on the
 * right, clear of the brain explorer's list.
 */
export function thinkSpot(vw: number, vh: number): Placement {
  const narrow = vw < 1200;
  const height = narrow ? Math.min(vh * 0.78, 640) : Math.min(vh * 0.9, 980);
  const right = narrow ? vw * 0.014 : Math.max(vw * 0.034, (vw - 1600) / 2 + 12);
  const [cropX, cropY, cropW, cropH] = CHARACTER_CROPS.half;
  const u = height / cropH;
  return { x: vw - right - (cropX + cropW) * u, y: vh - height - cropY * u, u };
}

/**
 * Beside What Others Say: the same spot, lowered until his hair clears the
 * heading row (rating and "Leave a Note" sit top right, where his head was).
 * `clearY` is the bottom of that row on screen when the section is snapped in.
 */
export function listenSpot(vw: number, vh: number, clearY: number): Placement {
  const spot = thinkSpot(vw, vh);
  return { ...spot, y: Math.max(spot.y, clearY + 26 - FIGURE.hairTop * spot.u) };
}

/**
 * Beside the review / comment popup: closer in (Dec 2026), from his hair down
 * to the upper thighs (the "half" crop's bottom) filling the screen's height,
 * the rest of him below its bottom edge. Null when the gap beside the popup
 * is too narrow for him.
 */
export function popupSpot(popup: { left: number }, vh: number): Placement | null {
  const room = popup.left - 44;
  const width = FIGURE.right - FIGURE.left;
  const [, cropY, , cropH] = CHARACTER_CROPS.half;
  const thigh = cropY + cropH;
  const u = Math.min((vh * 0.92) / (thigh - FIGURE.hairTop), room / width);
  if (u < 0.3) return null;
  // his upper thighs on the screen's bottom edge (lower when the room caps the size)
  const y = Math.max(vh - thigh * u, vh * 0.06 - FIGURE.hairTop * u);
  return { x: popup.left - 34 - FIGURE.right * u, y, u };
}

/**
 * Leaning on the Contact heading: his elbow on top of the line of text, his
 * feet a little above the bottom of the section.
 */
export function leanSpot(ledge: { right: number; top: number }, floorY: number): Placement {
  const u = Math.max(0.24, Math.min(0.64, (floorY - 26 - ledge.top) / (FIGURE.soles - LEDGE.y)));
  return { x: ledge.right - LEDGE_END * u, y: ledge.top - LEDGE.y * u, u };
}

/**
 * The 3D image drawn exactly over the SVG character at a placement: the
 * image's left, top and width on screen. (The image is the render the rig was
 * traced from, so its pixels are character coordinates at a fixed scale.)
 */
export function imageOver(spot: Placement): { left: number; top: number; width: number } {
  return {
    left: spot.x + RIG_ORIGIN.x * spot.u,
    top: spot.y + RIG_ORIGIN.y * spot.u,
    width: TRACE_WIDTH * spot.u,
  };
}
