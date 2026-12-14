/** @format */

'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { motion, useInView } from 'motion/react';
import { RESUME_URL } from '@/src/lib/storage';
import { buttonClass } from '@/src/components/ui/Button';
import { CONTACT_EMAIL, SOCIAL } from '@/src/config/site';
import './home-footer.css';
import { EASE } from '@/src/lib/motion';


type FooterLink = { label: string; href: string; external: boolean };

/** Pages: same order and labels as the site nav. */
const PAGE_LINKS: FooterLink[] = [
  { label: 'Builds', href: '/builds', external: false },
  { label: 'Origin', href: '/origin', external: false },
  { label: 'Stats', href: '/stats', external: false },
  { label: 'Comms', href: '/comms', external: false },
];

/** Reach: every way to get hold of Reagan or his CV, so no page ends in a
 *  dead end (HR-first: CV leads). */
const REACH_LINKS: FooterLink[] = [
  { label: 'CV', href: RESUME_URL, external: true },
  { label: 'Email', href: `mailto:${CONTACT_EMAIL}`, external: false },
  { label: 'LinkedIn', href: SOCIAL.linkedin, external: true },
  { label: 'GitHub', href: SOCIAL.github, external: true },
];

function FooterLinkItem({ label, href, external }: FooterLink) {
  const className = buttonClass({ variant: 'link', className: 'footer-nav__link' });
  if (external) {
    return (
      <a href={href} className={className} target="_blank" rel="noopener noreferrer">
        {label}
      </a>
    );
  }
  if (href.startsWith('mailto:')) {
    return (
      <a href={href} className={className}>
        {label}
      </a>
    );
  }
  return (
    <Link href={href} className={className}>
      {label}
    </Link>
  );
}

export function HomeFooter() {
  const ref = useRef<HTMLElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-40px' });

  return (
    <footer className="home-footer" ref={ref}>
      {/* Big editorial name */}
      <div className="footer-hero-text">
        <motion.div
          className="footer-name-line"
          data-cursor-gray="true"
          initial={{ y: 70 }}
          animate={
            isInView
              ? { y: 0 }
              : {}
          }
          transition={{ duration: 1.1, ease: EASE, delay: 0 }}
        >
          REAGAN
        </motion.div>
      </div>

      {/* Footer bottom bar */}
      <motion.div
        className="footer-bottom"
        initial={{ opacity: 0 }}
        animate={isInView ? { opacity: 1 } : {}}
        transition={{ duration: 0.7, delay: 0.4 }}
      >
        <div className="footer-nav">
          <nav className="footer-nav__group" aria-label="Pages">
            {PAGE_LINKS.map((l) => (
              <FooterLinkItem key={l.label} {...l} />
            ))}
          </nav>
          <span className="footer-nav__divider" aria-hidden="true" />
          <nav className="footer-nav__group" aria-label="Contact and CV">
            {REACH_LINKS.map((l) => (
              <FooterLinkItem key={l.label} {...l} />
            ))}
          </nav>
        </div>

        <div className="footer-credits">
          <span>© {new Date().getFullYear()} Reagan Sagolsem</span>
          <span className="footer-sep" aria-hidden="true">·</span>
          <span>Designed and built with Next.js</span>
        </div>
      </motion.div>
    </footer>
  );
}
