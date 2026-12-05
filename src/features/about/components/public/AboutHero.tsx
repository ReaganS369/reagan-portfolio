/** @format */

'use client';

import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { ArrowRight, Download } from 'lucide-react';
import { Button } from '@/src/components/ui/Button';
import { MagneticCTA } from '@/src/components/effects/MagneticCTA';
import { AVAILABILITY, ROLE_LINE } from '@/src/config/site';
import { getStorageUrl } from '@/src/lib/storage';
import { COMPANY_WORKS } from '@/src/features/featured-work/data/projectsData';
import { ORIGIN_JOURNEY, PORTRAIT_STORAGE_PATH, RESUME_STORAGE_PATH } from '../../constants';
import { EASE } from './originMotion';
import '../../styles/origin-page.css';
import '../../styles/about-hero.css';
import '../../../hero/styles/buttons.css';

/** The first number in any company's scale metric that matches `unit`, e.g. "200+". */
function companyMetric(unit: RegExp): string | null {
  for (const c of COMPANY_WORKS) {
    const m = c.scaleMetric.value.match(new RegExp(`([\\d,]+\\+?)\\s*${unit.source}`, 'i'));
    if (m) return m[1];
  }
  return null;
}

/** "19,000+" → "19K+" */
function compact(v: string | null): string | null {
  if (!v) return null;
  const n = Number(v.replace(/[^\d]/g, ''));
  const plus = v.endsWith('+') ? '+' : '';
  return n >= 1000 ? `${new Intl.NumberFormat('en', { notation: 'compact' }).format(n)}${plus}` : v;
}

/** At-a-glance strip under the hero — every value derived from the data. */
const FACTS = [
  { value: ORIGIN_JOURNEY[0].year, label: 'Building since' },
  { value: String(COMPANY_WORKS.length).padStart(2, '0'), label: 'Studios shipped with' },
  { value: companyMetric(/3D MODELS/), label: '3D models delivered' },
  { value: compact(companyMetric(/FACADES/)), label: 'AI facades generated' },
].filter((f): f is { value: string; label: string } => Boolean(f.value));

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.85, delay, ease: EASE },
});

export function AboutHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });
  const parallaxY = useTransform(scrollYProgress, [0, 1], [0, -56]);

  return (
    // `.about-hero` is also the hook SiteNav measures to keep the bar pinned
    <section className="about-hero" ref={sectionRef}>
      <div className="about-hero__container">
        <div className="about-hero__content">
          {/* Grouped so the tablet layout can seat the title beside the photo */}
          <div className="about-hero__title">
            <motion.div className="about-hero__eyebrow-row" {...rise(0.1)}>
              <motion.span
                className="about-hero__rule"
                aria-hidden
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.9, delay: 0.5, ease: EASE }}
              />
              <span className="about-hero__eyebrow">Where It All Began</span>
            </motion.div>

            <motion.h1 className="about-hero__heading" {...rise(0.22)}>
              I build worlds where <em className="about-hero__accent">code and art</em> meet.
            </motion.h1>
          </div>

          <motion.p className="about-hero__description" {...rise(0.36)}>
            I&apos;m Reagan Sagolsem — a technical artist and game developer from Manipur, India. I
            work across real-time 3D, gameplay systems and product design, and I care most about
            the moment something on screen starts to feel real.
          </motion.p>

          <motion.div className="hero-buttons about-hero__buttons" {...rise(0.5)}>
            <MagneticCTA>
              <Button href="/builds" variant="primary" size="lg" lift className="hero-btn" iconEnd={<ArrowRight />}>
                View My Builds
              </Button>
            </MagneticCTA>
            <Button
              href={getStorageUrl(RESUME_STORAGE_PATH)}
              variant="secondary"
              size="lg"
              lift
              className="hero-btn"
              iconEnd={<Download />}
            >
              Download CV
            </Button>
          </motion.div>
        </div>

        <motion.div
          className="about-hero__portrait-col"
          initial={{ opacity: 0, x: 32 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.95, delay: 0.2, ease: EASE }}
        >
          <motion.div className="about-hero__portrait-frame" style={{ y: parallaxY }}>
            <div className="about-hero__portrait-glow" aria-hidden />
            <span className="about-hero__portrait-outline" aria-hidden />
            {/* Storage-hosted; no next/image remotePatterns are configured in this repo */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={getStorageUrl(PORTRAIT_STORAGE_PATH)}
              alt="Reagan Sagolsem"
              className="about-hero__portrait"
              width={600}
              height={600}
              decoding="async"
            />
            <span className="op-badge op-badge--live about-hero__status">
              <span className="op-badge__dot" aria-hidden />
              {AVAILABILITY}
            </span>
            <div className="about-hero__id">
              <span className="about-hero__id-name">Reagan Sagolsem</span>
              <span className="about-hero__id-role">{ROLE_LINE}</span>
            </div>
          </motion.div>
        </motion.div>
      </div>

      <motion.ul className="about-hero__facts" {...rise(0.66)}>
        {FACTS.map((fact) => (
          <li key={fact.label} className="about-hero__fact">
            <span className="about-hero__fact-value">{fact.value}</span>
            <span className="about-hero__fact-label">{fact.label}</span>
          </li>
        ))}
      </motion.ul>
    </section>
  );
}
