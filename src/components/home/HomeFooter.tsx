/** @format */

'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { motion, useInView } from 'motion/react';
import { RESUME_URL } from '@/src/lib/storage';
import './home-footer.css';

const EASE = [0.22, 1, 0.36, 1] as [number, number, number, number];

const NAV_LINKS = [
  { label: 'Projects', href: '/builds', external: false },
  { label: 'About', href: '/origin', external: false },
  { label: 'Resume', href: RESUME_URL, external: true },
  { label: 'Contact', href: '/comms', external: false },
  { label: 'GitHub', href: 'https://github.com/ReaganS369', external: true },
];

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
        <nav className="footer-nav" aria-label="Footer navigation">
          {NAV_LINKS.map(({ label, href, external }) =>
            external ? (
              <a
                key={label}
                href={href}
                className="footer-nav__link"
                target="_blank"
                rel="noreferrer"
              >
                {label}
              </a>
            ) : (
              <Link key={label} href={href} className="footer-nav__link">
                {label}
              </Link>
            ),
          )}
        </nav>

        <div className="footer-credits">
          <span>© 2026 Reagan Sagolsem</span>
          <span className="footer-sep">·</span>
          <span>Built with Next.js</span>
          <span className="footer-sep">·</span>
          <span>Designed by Reagan Sagolsem</span>
        </div>
      </motion.div>
    </footer>
  );
}
