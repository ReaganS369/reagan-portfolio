/** @format */

/**
 * Typefaces shown in the Graphic Design type specimens — the ones the live
 * products actually ship (read from their CSS). Content, not site chrome:
 * not preloaded, and only fetched when a specimen renders them.
 */
import { Fraunces, Geist, Open_Sans } from 'next/font/google';

const geist = Geist({ subsets: ['latin'], display: 'swap', preload: false });
const fraunces = Fraunces({ subsets: ['latin'], display: 'swap', preload: false });
const openSans = Open_Sans({ subsets: ['latin'], display: 'swap', preload: false });

export const SPECIMEN_FONT = {
  geist: geist.style.fontFamily,
  fraunces: fraunces.style.fontFamily,
  'open-sans': openSans.style.fontFamily,
} as const;
