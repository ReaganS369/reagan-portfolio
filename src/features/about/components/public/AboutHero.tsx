/** @format */

import { ArrowDownRight, ArrowRight, Download, MapPin } from 'lucide-react';
import { Button } from '@/src/components/ui/Button';
import { AVAILABILITY } from '@/src/config/site';
import { getStorageUrl } from '@/src/lib/storage';
import { PORTRAIT_STORAGE_PATH, RESUME_STORAGE_PATH } from '../../constants';
import '../../styles/origin-page.css';
import '../../styles/about-hero.css';

const CHAPTERS = [
  { href: '#story', label: 'My story' },
  { href: '#milestones', label: 'Milestones' },
  { href: '#experience', label: 'Experience' },
  { href: '#current-focus', label: 'Right now' },
];

export function AboutHero() {
  return (
    // SiteNav uses .about-hero to measure where the opening ends.
    <section className="about-hero" aria-labelledby="origin-title">
      <div className="about-hero__container">
        <div className="about-hero__content">
          <p className="about-hero__eyebrow">Origin</p>
          <h1 id="origin-title" className="about-hero__heading">
            I build worlds <em>with code &amp; art.</em>
          </h1>
          <p className="about-hero__description">
            I&apos;m Reagan Sagolsem, a technical artist and game developer from Manipur, India.
            I work across real-time 3D, gameplay systems and product design to make digital
            worlds feel alive.
          </p>
          <div className="about-hero__buttons">
            <Button href="/builds" variant="primary" iconEnd={<ArrowRight />}>
              View My Builds
            </Button>
            <Button href={getStorageUrl(RESUME_STORAGE_PATH)} variant="secondary" iconEnd={<Download />}>
              Download CV
            </Button>
          </div>
        </div>

        <figure className="about-hero__portrait-frame">
          {/* Storage-hosted portrait. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={getStorageUrl(PORTRAIT_STORAGE_PATH)}
            alt="Reagan Sagolsem"
            className="about-hero__portrait"
            width={600}
            height={600}
            fetchPriority="high"
            decoding="async"
          />
          <figcaption className="about-hero__caption">
            <span className="about-hero__location">
              <MapPin size={15} aria-hidden />
              Manipur, India
            </span>
            <span className="about-hero__status">
              <span aria-hidden />
              {AVAILABILITY}
            </span>
          </figcaption>
        </figure>

        <nav className="about-hero__chapters" aria-label="On this page">
          <ul>
            {CHAPTERS.map(({ href, label }) => (
              <li key={href}>
                <a href={href}>
                  {label}
                  <ArrowDownRight size={16} aria-hidden />
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  );
}
