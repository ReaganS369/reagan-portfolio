/** @format */

/**
 * Base-version media for The Journey (bug list 2026-12-21, bugs 5 and 8).
 *
 * POSTERS: one still per chapter, pulled from the journey scrub video at the
 * middle of that chapter's scroll slice, so the section reads complete before
 * (or without) the video. Two crops per year, both 540px tall like the video:
 *   - `-960`: the whole 960x540 frame (landscape screens)
 *   - `-tall`: a 405x540 strip centred on the subject's face (portrait screens)
 * Re-extract with ffmpeg from public/media/videos/journey.mp4 if the video
 * changes (times below; tall crop x = clamp(faceX * 960 - 202, 0, 555)).
 *
 * FOCUS_TRACK: where the subject's face sits across the clip, as a fraction of
 * the frame width, keyed by video time. On portrait screens `cover` shows only
 * ~25% of the frame's width, so the scrub pans object-position along this
 * track to keep the face in view (JourneyScrub).
 */

/** Keyed by JourneyMilestone.id. `time` is seconds into journey.mp4. */
export const JOURNEY_POSTERS: Record<string, { wide: string; tall: string; time: number }> = {
  spark: poster('2020', 1.02),
  foundation: poster('2022', 2.66),
  horizons: poster('2024', 4.3),
  immersive: poster('2025', 5.94),
  stack: poster('2026', 7.58),
  vision: poster('future', 9.22),
};

function poster(name: string, time: number) {
  return {
    wide: `/media/journey/journey-poster-${name}-960.webp`,
    tall: `/media/journey/journey-poster-${name}-tall.webp`,
    time,
  };
}

/** [video seconds, face x as a fraction of frame width]. Measured at 2 fps. */
const FOCUS_TRACK: ReadonlyArray<readonly [number, number]> = [
  [0, 0.69],
  [2.0, 0.67],
  [2.5, 0.56],
  [3.5, 0.6],
  [5.0, 0.59],
  [5.5, 0.51],
  [6.0, 0.53],
  [7.0, 0.5],
  [7.5, 0.49],
  [10.1, 0.5],
];

/** Video frame aspect (960x540). */
const MEDIA_ASPECT = 16 / 9;

/** Below this box aspect the frame is cropped hard enough to lose the face. */
export const FOCUS_MAX_ASPECT = 1.2;
/** The same threshold as a media query (portrait posters, poster attribute). */
export const FOCUS_MEDIA = '(max-aspect-ratio: 6/5)';

function faceAt(t: number): number {
  if (t <= FOCUS_TRACK[0][0]) return FOCUS_TRACK[0][1];
  for (let i = 1; i < FOCUS_TRACK.length; i++) {
    const [t1, x1] = FOCUS_TRACK[i];
    if (t <= t1) {
      const [t0, x0] = FOCUS_TRACK[i - 1];
      return x0 + ((x1 - x0) * (t - t0)) / (t1 - t0);
    }
  }
  return FOCUS_TRACK[FOCUS_TRACK.length - 1][1];
}

/**
 * object-position X (percent) that puts the face at the centre of a
 * `cover`-fitted box, clamped so no edge of the frame is exposed. Returns 50
 * (plain centre) on landscape boxes, where the desktop compositions apply.
 */
export function focusPositionX(t: number, boxW: number, boxH: number): number {
  if (!boxW || !boxH) return 50;
  const boxAspect = boxW / boxH;
  if (boxAspect >= FOCUS_MAX_ASPECT) return 50;
  const visible = Math.min(1, boxAspect / MEDIA_ASPECT);
  if (visible >= 1) return 50;
  const left = faceAt(t) - visible / 2;
  return Math.round(Math.min(1, Math.max(0, left / (1 - visible))) * 1000) / 10;
}
