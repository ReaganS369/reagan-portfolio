/** @format */

'use client';

import type { Ref } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { ArrowRight, Download, ExternalLink } from 'lucide-react';
import type { ProjectItem } from '../../data/projectsData';
import '../../styles/builds-page.css';

const EASE_SPRING = [0.23, 1, 0.32, 1] as [number, number, number, number];

/**
 * One project tile: thumbnail (or big title backdrop) at rest, details and
 * actions slide up on hover. Used by the /builds archive grid and the
 * /builds/category/[category] pages.
 */
export function ProjectArchiveCard({
  project,
  index,
  ref,
}: {
  project: ProjectItem;
  index: number;
  /** AnimatePresence `popLayout` measures exiting children through a ref. */
  ref?: Ref<HTMLElement>;
}) {
  const i = index;
  return (
    <motion.article
      ref={ref}
      layout
      className={`builds-archive-card ${project.thumbnail ? 'builds-archive-card--has-thumb' : 'builds-archive-card--no-thumb'}`}
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.35, delay: (i % 3) * 0.04, ease: EASE_SPRING }}
    >
      {/* Visual Header / Backdrop (Thumbnail Artwork) */}
      <div className="builds-archive-card__visual">
        {/* Top Bar: Status Tag & Index */}
        <div className="builds-archive-card__topbar">
          <div className={`builds-badge builds-badge--${project.statusType || 'dev'}`}>
            <span className="builds-badge-dot" />
            <span>{project.statusBadge}</span>
          </div>
          <span className="builds-archive-card__index-pill">{project.id}</span>
        </div>

        {project.thumbnail ? (
          <img src={project.thumbnail} alt={project.title} className="builds-archive-card__img" />
        ) : (
          <div className="builds-archive-card__subtle-bg">
            <div className="builds-card__noise" />
            {/* Big subtle typography in backdrop acting as the thumbnail */}
            <span className="builds-archive-card__backdrop-title">
              {project.shortTitle || project.title}
            </span>
          </div>
        )}
      </div>

      {/* Touch / mobile shortcut: 1-tap open directly from card */}
      <Link
        href={`/builds/${project.slug}`}
        className="builds-archive-card__mobile-link"
        aria-label={`Open ${project.title}`}
      />

      {/* Base Teaser Info (Identical layout on all cards at rest) */}
      <div className="builds-archive-card__teaser">
        <div className="builds-archive-card__title-row">
          {project.logo && (
            <div className="builds-archive-card__icon-box">
              <img src={project.logo} alt="" className="builds-archive-card__icon-img" />
            </div>
          )}
          <h4 className="builds-archive-card__title">{project.title}</h4>
        </div>
        <div className="builds-archive-card__tags-row">
          {project.tags.slice(0, 3).map((tag) => (
            <span key={tag} className="builds-archive-card__tag-pill">
              {tag}
            </span>
          ))}
          <span className="builds-archive-card__mobile-open" aria-hidden="true">
            Open <ArrowRight size={11} />
          </span>
        </div>
      </div>

      {/* Expanded Details Overlay (Slides up ON HOVER) */}
      <div className="builds-archive-card__body">
        <div className="builds-archive-card__body-inner">
          <div className="builds-archive-card__body-meta">
            <div className={`builds-badge builds-badge--${project.statusType || 'dev'}`}>
              <span className="builds-badge-dot" />
              <span>{project.statusBadge}</span>
            </div>
            <span className="builds-archive-card__body-id">{project.id}</span>
          </div>

          <div className="builds-archive-card__title-row">
            {project.logo && (
              <div className="builds-archive-card__icon-box">
                <img src={project.logo} alt="" className="builds-archive-card__icon-img" />
              </div>
            )}
            <h4 className="builds-archive-card__title">{project.title}</h4>
          </div>

          <p className="builds-archive-card__desc">
            {project.description}
          </p>
        </div>

        {/* Actions */}
        <div className="builds-archive-card__actions">
          <Link
            href={`/builds/${project.slug}`}
            className="builds-btn builds-btn--primary builds-archive-card__open-btn"
          >
            <span>Open Project</span>
            <ArrowRight size={14} />
          </Link>

          {project.links.map((link) => (
            <a
              key={link.label}
              href={link.href}
              target="_blank"
              rel="noreferrer"
              download={link.download}
              className="builds-icon-btn"
              title={link.label}
              aria-label={link.label}
            >
              {link.download ? <Download size={15} /> : <ExternalLink size={15} />}
            </a>
          ))}
        </div>
      </div>
    </motion.article>
  );
}
