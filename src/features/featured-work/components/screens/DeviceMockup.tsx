/** @format */

import Image from 'next/image';
import type { CSSProperties, ReactNode } from 'react';
import './screens.css';

/* =========================================================
   DeviceMockup — a screenshot inside a phone or browser frame.

   The frame is drawn entirely in CSS (no raster frame art) from the site's
   tokens, and sized with container units so it scales cleanly at any width.
   The screenshot is just props: swap `src` and the frame never changes.
   No `src` = a placeholder: a neutral, labelled empty screen of the same
   size, so a real screenshot drops in later without moving anything.
   `children` render over the screen (e.g. a "Try it here" button).
========================================================= */

export interface DeviceMockupProps {
  device: 'phone' | 'browser';
  /** The screenshot. Leave out for a labelled placeholder. */
  src?: string;
  alt: string;
  /** Placeholder text: what this screen will show (e.g. "Home"). */
  label?: string;
  /** Placeholder: a logo for the empty screen. */
  logo?: { src: string; width: number; height: number };
  /** The screenshot's pixel size; sets the screen's aspect ratio. */
  width: number;
  height: number;
  /** Responsive `sizes` for next/image. */
  sizes: string;
  /** Above the fold: preload instead of lazy-loading. */
  preload?: boolean;
  /** Browser frame: the address shown in the bar. */
  host?: string;
  /** Phone frame: the app's top colour, so the status bar continues it. */
  screenBg?: string;
  /** Phone frame: status-bar ink — light on a dark app, dark on a light one. */
  tone?: 'dark' | 'light';
  /** A slow float, for hero use. Off under reduced motion. */
  float?: boolean;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

export function DeviceMockup({
  device,
  src,
  alt,
  label,
  logo,
  width,
  height,
  sizes,
  preload,
  host,
  screenBg,
  tone = 'dark',
  float,
  className,
  style,
  children,
}: DeviceMockupProps) {
  const cls = ['dm', `dm--${device}`, !src && 'dm--empty', float && 'dm--float', className].filter(Boolean).join(' ');
  const screen = src ? (
    <Image src={src} alt={alt} fill sizes={sizes} preload={preload} loading={preload ? undefined : 'lazy'} className="dm__img" />
  ) : (
    <div className="dm__placeholder" role="img" aria-label={`${label ?? alt}: screenshot to come`}>
      {logo && <Image src={logo.src} alt="" width={logo.width} height={logo.height} sizes="240px" loading={preload ? "eager" : "lazy"} className="dm__ph-logo" />}
      {label && <span className="dm__ph-label">{label}</span>}
      <span className="dm__ph-kicker">Screenshot to come</span>
    </div>
  );

  if (device === 'phone') {
    return (
      <div className={cls} style={style}>
        <div className="dm__body">
          <div className={`dm__screen dm__screen--${tone}`} style={{ '--dm-bg': screenBg } as CSSProperties}>
            <div className="dm__status" aria-hidden="true">
              <span className="dm__time">9:41</span>
              <span className="dm__island" />
              <span className="dm__icons">
                <i className="dm__signal" />
                <i className="dm__wifi" />
                <i className="dm__battery" />
              </span>
            </div>
            <div className="dm__shot" style={{ aspectRatio: `${width} / ${height}` }}>
              {screen}
              {children}
            </div>
            <span className="dm__home" aria-hidden="true" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={cls} style={style}>
      <div className="dm__body">
        <div className="dm__bar" aria-hidden="true">
          <span className="dm__dots">
            <i />
            <i />
            <i />
          </span>
          {host && (
            <span className="dm__url">
              <svg viewBox="0 0 12 12" width="10" height="10" aria-hidden="true">
                <rect x="2.5" y="5.5" width="7" height="5" rx="1" fill="currentColor" />
                <path d="M4 5.5V4a2 2 0 0 1 4 0v1.5" fill="none" stroke="currentColor" strokeWidth="1.2" />
              </svg>
              {host}
            </span>
          )}
        </div>
        <div className="dm__shot" style={{ aspectRatio: `${width} / ${height}` }}>
          {screen}
          {children}
        </div>
      </div>
    </div>
  );
}
