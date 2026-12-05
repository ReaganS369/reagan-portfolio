/** @format */

'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { motion, useScroll, useTransform } from 'motion/react';
import { ArrowRight, Download } from 'lucide-react';
import { getStorageUrl } from '@/src/lib/storage';
import { COMPANY_WORKS } from '@/src/features/featured-work/data/projectsData';
import { ORIGIN_JOURNEY, PORTRAIT_STORAGE_PATH, RESUME_STORAGE_PATH } from '../../constants';
import { EASE } from './originMotion';
import '../../styles/origin-page.css';
import '../../styles/about-hero.css';
import '../../../hero/styles/buttons.css';

/**
 * At-a-glance strip under the hero. The first two are derived; the last two
 * restate the headline metrics of the Lamzing and SystemStar entries in
 * COMPANY_WORKS — update them there and here together.
 */
const FACTS = [
  { value: ORIGIN_JOURNEY[0].year, label: 'Building since' },
  { value: String(COMPANY_WORKS.length).padStart(2, '0'), label: 'Studios shipped with' },
  { value: '200+', label: '3D models delivered' },
  { value: '19K+', label: 'AI facades generated' },
];

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 24, filter: 'blur(8px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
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
              Architecting Immersive Experiences Through{' '}
              <em className="about-hero__accent">Technology and Art</em>
            </motion.h1>
          </div>

          <motion.p className="about-hero__description" {...rise(0.36)}>
            I am Reagan Sagolsem — a Game Developer, Technical Artist, and Creative
            Technologist. I bridge the gap between engineering and aesthetics, leveraging
            real-time technologies, 3D art, and design to build interactive worlds that feel
            alive.
          </motion.p>

          <motion.div className="hero-buttons about-hero__buttons" {...rise(0.5)}>
            <div className="btn-3d btn-3d--primary">
              <span className="btn-3d__base btn-3d__base--primary" aria-hidden="true" />
              <Link href="/builds" className="primary-btn">
                View My Builds <ArrowRight size={18} aria-hidden />
              </Link>
            </div>
            <div className="btn-3d btn-3d--secondary">
              <span className="btn-3d__base btn-3d__base--secondary" aria-hidden="true" />
              <a
                href={getStorageUrl(RESUME_STORAGE_PATH)}
                target="_blank"
                rel="noreferrer"
                className="secondary-btn"
              >
                Download CV <Download size={17} aria-hidden />
              </a>
            </div>
          </motion.div>
        </div>

        <motion.div
          className="about-hero__portrait-col"
          initial={{ opacity: 0, x: 32, filter: 'blur(10px)' }}
          animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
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
              Available for work
            </span>
            <div className="about-hero__id">
              <span className="about-hero__id-name">Reagan Sagolsem</span>
              <span className="about-hero__id-role">Game Developer · Technical Artist</span>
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
