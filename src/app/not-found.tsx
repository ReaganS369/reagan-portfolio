/** @format */

import type { Metadata } from 'next';
import { SlotImage as Image } from '@/src/components/media/SlotImage';
import { ArrowRight, Home } from 'lucide-react';
import { Button } from '@/src/components/ui/Button';
import { HomeFooter } from '@/src/components/home/HomeFooter';
import { getV2Asset } from '@/src/config/v2Assets';
import '@/src/components/site/status-page.css';

export const metadata: Metadata = {
  title: 'Page not found',
  robots: { index: false },
};

export default function NotFound() {
  const art = getV2Asset('notfound-art');
  return (
    <>
      <main id="main" className="status-page">
        {art && (
          <div className="status-page__art" aria-hidden="true">
            <Image src={art.src} alt="" width={art.w} height={art.h} preload sizes="(max-width: 768px) 92vw, 720px" />
          </div>
        )}
        <div className="status-page__text">
          <p className="sh__eyebrow">
            <span className="sh__rule" aria-hidden="true" />
            <span className="sh__num">404</span>
            <span className="sh__slash" aria-hidden="true">/</span>
            <span className="sh__label">Lost signal</span>
          </p>
          <h1 className="status-page__title">This level doesn&apos;t exist — yet.</h1>
          <p className="status-page__body">The link may be old, or the page moved. Everything I&apos;ve built is a click away.</p>
          <div className="status-page__actions">
            <Button href="/" variant="primary" size="lg" icon={<Home />}>
              Home
            </Button>
            <Button href="/builds" variant="secondary" size="lg" iconEnd={<ArrowRight />}>
              Builds
            </Button>
          </div>
        </div>
      </main>
      <HomeFooter />
    </>
  );
}
