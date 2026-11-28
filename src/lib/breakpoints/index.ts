/**
 * The single-column "compact" layout: phones, and tablets held upright.
 *
 * Above 900px the site normally uses the desktop layout with the fixed
 * ScrollAvatar, but on a tall portrait tablet (e.g. 960 × 1440) that avatar
 * shows the full body. Portrait screens up to 1199px get the compact hero
 * instead, where the avatar is cropped to head-to-tummy.
 *
 * CSS can't import this, so the same query is written out by hand in:
 * scroll-avatar.css, hero base.css / avatar.css / video-stage.css and
 * featured-work.css. Keep them in sync.
 */
export const COMPACT_LAYOUT_QUERY =
  '(max-width: 900px), (max-width: 1199px) and (orientation: portrait)';
