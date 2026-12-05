/** @format */

'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { motion, useInView } from 'motion/react';
import { RESUME_URL } from '@/src/lib/storage';
import { buttonClass } from '@/src/components/ui/Button';
import { SOCIAL } from '@/src/config/site';
import './home-footer.css';
import { EASE } from '@/src/lib/motion';


/** Same order and labels as the site nav. */
const NAV_LINKS = [
  { label: 'Builds', href: '/builds', external: false },
  { label: 'Origin', href: '/origin', external: false },
  { label: 'Stats', href: '/stats', external: false },
  { label: 'Comms', href: '/comms', external: false },
  { label: 'CV', href: RESUME_URL, external: true },
  { label: 'GitHub', href: SOCIAL.github, external: true },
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
                className={buttonClass({ variant: 'link', className: 'footer-nav__link' })}
                target="_blank"
                rel="noopener noreferrer"
              >
                {label}
              </a>
            ) : (
              <Link
                key={label}
                href={href}
                className={buttonClass({ variant: 'link', className: 'footer-nav__link' })}
              >
                {label}
              </Link>
            ),
          )}
        </nav>

        <div className="footer-credits">
          <span>© {new Date().getFullYear()} Reagan Sagolsem</span>
          <span className="footer-sep" aria-hidden="true">·</span>
          <span>Designed and built with Next.js</span>
        </div>
      </motion.div>
    </footer>
  );
}
