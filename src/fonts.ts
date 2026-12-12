/** @format */

import localFont from 'next/font/local';

export const posterama2001 = localFont({
  src: '../public/fonts/Posterama2001W04/Posterama2001W04-Bold.woff2',
  variable: '--font-heading',
  weight: '700',
  display: 'swap',
});

export const chillax = localFont({
  src: '../public/fonts/Chillax/Chillax Variable.woff2',
  variable: '--font-subtitle',
  weight: '100 900',
  display: 'swap',
  // Only the hero's two faces are preloaded; the rest load on use.
  preload: false,
});

export const cabinetGrotesk = localFont({
  src: '../public/fonts/Cabinet/Cabinet Grotesk Variable.woff2',
  variable: '--font-description',
  weight: '100 900',
  display: 'swap',
});

export const posteramaTextBold = localFont({
  src: '../public/fonts/PosteramaText/PosteramaText-Bold.woff2',
  variable: '--font-ui',
  weight: '700',
  // block, not swap: preloaded, so the invisible period is a few frames, and the
  // loader's dot never sits against a fallback-font ı.
  display: 'block',
  // Preloaded: the first-paint loader (kinetic-text-loader) is set in this face,
  // and its dot is placed for it. A late face would flash the fallback and
  // leave the dot off the ı.
  preload: true,
});

export const posteramaTextRegular = localFont({
  src: '../public/fonts/PosteramaText/PosteramaText-Regular.woff2',
  variable: '--font-body',
  weight: '400',
  display: 'swap',
  // Only the hero's two faces are preloaded; the rest load on use.
  preload: false,
});

export const posterama2001Regular = localFont({
  src: '../public/fonts/Posterama2001W04/Posterama2001W04-Regular.woff2',
  variable: '--font-heading-regular',
  weight: '400',
  display: 'swap',
  // Only the hero's two faces are preloaded; the rest load on use.
  preload: false,
});

export const posterama2001UltraBlack = localFont({
  src: '../public/fonts/Posterama2001W04/Posterama2001W04-UltraBlack.woff2',
  variable: '--font-heading-ultra',
  weight: '900',
  display: 'swap',
  // Only the hero's two faces are preloaded; the rest load on use.
  preload: false,
});
