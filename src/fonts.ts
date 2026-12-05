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
  display: 'swap',
  // Only the hero's two faces are preloaded; the rest load on use.
  preload: false,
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
