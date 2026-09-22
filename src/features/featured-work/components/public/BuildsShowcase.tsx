/** @format */

'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ExternalLink, 
  Download, 
  Layers, 
  Gamepad2, 
  Smartphone, 
  Code2, 
  Briefcase,
  ArrowRight,
  Box
} from 'lucide-react';
import { SELECTED_WORKS, ALL_PROJECTS, COMPANY_PROJECT_CARDS } from '../../data/projectsData';
import '../../styles/builds-page.css';

const EASE_SPRING = [0.23, 1, 0.32, 1] as [number, number, number, number];
const ROTATE_INTERVAL_MS = 6000;

const SLIDE_VARIANTS = {
  enter: (direction: number) => ({
    x: direction > 0 ? 36 : -36,
    opacity: 0,
    filter: 'blur(6px)',
    scale: 0.98,
  }),
  center: {
    x: 0,
    opacity: 1,
    filter: 'blur(0px)',
    scale: 1,
    transition: {
      duration: 0.35,
      ease: EASE_SPRING,
    },
  },
  exit: (direction: number) => ({
    x: direction > 0 ? -36 : 36,
    opacity: 0,
    filter: 'blur(6px)',
    scale: 0.98,
    transition: {
      duration: 0.22,
      ease: EASE_SPRING,
    },
  }),
};

type ArchiveFilter = 'apps' | 'games' | '3d';

const ARCHIVE_FILTERS: { id: ArchiveFilter; label: string; icon: any }[] = [
  { id: 'apps', label: 'Apps & Products', icon: Smartphone },
  { id: 'games', label: 'Games', icon: Gamepad2 },
  { id: '3d', label: '3D Models & Showreel', icon: Box },
];

export function BuildsShowcase() {
  // Hero Carousel State with direction tracking
  const [[activeHeroIndex, direction], setSlide] = useState([0, 0]);
  const [isVisualHovered, setIsVisualHovered] = useState(false);
  const [screenshotIndex, setScreenshotIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Archive Filter State (Apps vs Games)
  const [archiveFilter, setArchiveFilter] = useState<ArchiveFilter>('apps');

  const validIndex = activeHeroIndex < SELECTED_WORKS.length ? activeHeroIndex : 0;
  const currentWork = SELECTED_WORKS[validIndex] || SELECTED_WORKS[0];

  // Reset active preview state when active hero project changes
  useEffect(() => {
    setIsVisualHovered(false);
    setScreenshotIndex(0);
  }, [validIndex, currentWork]);

  // Auto rotation timer (6s), pauses when interacting with actions/visual
  useEffect(() => {
    if (isPaused || isVisualHovered) return;

    const timer = setInterval(() => {
      setSlide(([prevIdx]) => [(prevIdx + 1) % SELECTED_WORKS.length, 1]);
    }, ROTATE_INTERVAL_MS);

    return () => clearInterval(timer);
  }, [isPaused, isVisualHovered, activeHeroIndex]);

  // Cycle through screenshots while hovered over visual
  useEffect(() => {
    if (!isVisualHovered || !currentWork.previewImages || currentWork.previewImages.length <= 1) {
      setScreenshotIndex(0);
      return;
    }

    const interval = setInterval(() => {
      setScreenshotIndex((prev) => (prev + 1) % currentWork.previewImages!.length);
    }, 2200);

    return () => clearInterval(interval);
  }, [isVisualHovered, currentWork]);

  function goToSlide(newIndex: number) {
    if (newIndex === activeHeroIndex) return;
    const dir = newIndex > activeHeroIndex ? 1 : -1;
    setSlide([newIndex, dir]);
  }

  function prevHero() {
    const prevIdx = (activeHeroIndex - 1 + SELECTED_WORKS.length) % SELECTED_WORKS.length;
    setSlide([prevIdx, -1]);
  }

  function nextHero() {
    const nextIdx = (activeHeroIndex + 1) % SELECTED_WORKS.length;
    setSlide([nextIdx, 1]);
  }

  // All Independent Projects (Including Selected Works & 3D Showreel, Excluding Company Work)
  const allIndependentProjects = ALL_PROJECTS.filter((p) => !p.isCompanyWork);
  const filteredArchive = allIndependentProjects.filter((p) => {
    if (archiveFilter === 'games') {
      return p.filterCategory === 'games';
    }
    if (archiveFilter === '3d') {
      return p.filterCategory === '3d';
    }
    return p.filterCategory === 'products' || p.filterCategory === 'ai';
  });

  const defaultThumbnailImg = currentWork.thumbnail || currentWork.logo || null;
  const activeScreenshot = currentWork.previewImages?.[screenshotIndex] || currentWork.previewImages?.[0] || defaultThumbnailImg;
  const activeDisplayImg = isVisualHovered ? activeScreenshot : defaultThumbnailImg;
  const isShowingThumbnail = !isVisualHovered;

  return (
    <div className="builds-container">
      {/* =========================================================
          1. BIG ROTATING HERO (5 SELECTED WORKS)
      ========================================================= */}
      <section className="builds-hero-section">
        {/* Hero Card Presentation */}
        <div className="builds-hero-card">
          <AnimatePresence custom={direction} mode="wait">
            <motion.div
              key={currentWork.id}
              custom={direction}
              variants={SLIDE_VARIANTS}
              initial="enter"
              animate="center"
              exit="exit"
              className="builds-hero-card__inner"
            >
              {/* Left: Metadata & Story */}
              <div className="builds-hero-details">
                <div className="builds-hero-meta">
                  <div className="builds-hero-topline">
                    <span className="builds-hero-category">{currentWork.category}</span>
                    <div className={`builds-badge builds-badge--${currentWork.statusType || 'dev'}`}>
                      <span className="builds-badge-dot" />
                      <span>{currentWork.statusBadge}</span>
                    </div>
                  </div>

                  <div className="builds-hero-title-row">
                    {currentWork.logo && (
                      <div className="builds-hero-logo-box">
                        <img src={currentWork.logo} alt="" className="builds-hero-logo-img" />
                      </div>
                    )}
                    <h2 className="builds-hero-title">{currentWork.title}</h2>
                  </div>
                  <p className="builds-hero-description">{currentWork.description}</p>

                  {/* Tags */}
                  <div className="builds-hero-tags">
                    {currentWork.tags.map((tag) => (
                      <span key={tag} className="builds-tag">
                        {tag}
                      </span>
                    ))}
                  </div>

                  {/* Key Metric Highlight */}
                  {currentWork.metrics && (
                    <div className="builds-hero-metric">
                      <span className="builds-hero-metric__label">{currentWork.metrics.label}</span>
                      <span className="builds-hero-metric__val">{currentWork.metrics.value}</span>
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div 
                  className="builds-hero-actions"
                  onMouseEnter={() => setIsPaused(true)}
                  onMouseLeave={() => setIsPaused(false)}
                >
                  <Link
                    href={`/builds/${currentWork.slug}`}
                    className="builds-btn builds-btn--primary"
                  >
                    <span>View Dedicated Page</span>
                    <ArrowRight size={14} />
                  </Link>

                  {currentWork.links.map((link) => (
                    <a
                      key={link.label}
                      href={link.href}
                      target="_blank"
                      rel="noreferrer"
                      download={link.download}
                      className="builds-btn builds-btn--secondary"
                    >
                      <span>{link.label}</span>
                      {link.download ? <Download size={14} /> : <ExternalLink size={14} />}
                    </a>
                  ))}
                </div>
              </div>

              {/* Right: Adaptive Media Stage */}
              <div 
                className="builds-hero-visual"
                onMouseEnter={() => setIsVisualHovered(true)}
                onMouseLeave={() => setIsVisualHovered(false)}
              >
                <div className={`builds-hero-media-box builds-hero-media-box--${currentWork.aspectRatio?.replace('/', '-') || '16-10'}`}>
                  <AnimatePresence mode="wait">
                    {activeDisplayImg ? (
                      <motion.div
                        key={`${currentWork.id}-${isShowingThumbnail ? 'thumb' : activeDisplayImg}`}
                        className="builds-hero-media-inner"
                        initial={{ opacity: 0, scale: 0.96 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 1.02 }}
                        transition={{ duration: 0.28, ease: EASE_SPRING }}
                      >
                        <img
                          src={activeDisplayImg}
                          alt={currentWork.title}
                          className={isShowingThumbnail ? 'builds-hero-thumbnail-img' : 'builds-hero-screenshot-img'}
                        />
                      </motion.div>
                    ) : (
                      <div className="builds-card__noise" />
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Bottom Edge Navigation & Segmented Pagination */}
        <div 
          className="builds-hero-bottom-nav"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          <button 
            onClick={prevHero} 
            className="builds-edge-dot" 
            aria-label="Previous project"
            title="Previous project"
          />

          <div className="builds-hero-pagination">
            {SELECTED_WORKS.map((_, idx) => {
              const isActive = idx === activeHeroIndex;
              return (
                <button
                  key={idx}
                  onClick={() => goToSlide(idx)}
                  className={`builds-pagination-pill ${isActive ? 'is-active' : ''}`}
                  aria-label={`Go to slide ${idx + 1}`}
                >
                  {isActive && (
                    <motion.span
                      key={`progress-${activeHeroIndex}`}
                      className="builds-pagination-progress"
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{
                        duration: ROTATE_INTERVAL_MS / 1000,
                        ease: 'linear',
                      }}
                    />
                  )}
                </button>
              );
            })}
          </div>

          <button 
            onClick={nextHero} 
            className="builds-edge-dot" 
            aria-label="Next project"
            title="Next project"
          />
        </div>
      </section>

      {/* =========================================================
          2. CATEGORIZED STANDALONE BUILDS & TOOLS ARCHIVE
      ========================================================= */}
      <section className="builds-archive-section">
        <div className="builds-archive-header">
          <span className="builds-archive-eyebrow">Catalog Library</span>
          <h3 className="builds-archive-title">All Projects</h3>
          <p className="builds-archive-sub">
            Filter through playable game prototypes, developer tools, fintech applications, and system pipelines.
          </p>
        </div>

        {/* Category Filters */}
        <div className="builds-archive-filters">
          {ARCHIVE_FILTERS.map((f) => {
            const Icon = f.icon;
            const count = allIndependentProjects.filter((p) => {
              if (f.id === 'games') return p.filterCategory === 'games';
              if (f.id === '3d') return p.filterCategory === '3d';
              return p.filterCategory === 'products' || p.filterCategory === 'ai';
            }).length;
            const isActive = archiveFilter === f.id;

            return (
              <button
                key={f.id}
                onClick={() => setArchiveFilter(f.id)}
                className={`builds-archive-filter-btn ${isActive ? 'is-active' : ''}`}
              >
                <Icon size={14} />
                <span>{f.label}</span>
                <span className="builds-filter-count">{count}</span>
              </button>
            );
          })}
        </div>

        {/* Archive Cards Grid */}
        <motion.div layout className="builds-archive-grid">
          <AnimatePresence mode="popLayout">
            {filteredArchive.map((project, i) => (
              <motion.article
                key={project.id}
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
                  </div>
                </div>

                {/* Expanded Details Overlay (Slides up ON HOVER) */}
                <div className="builds-archive-card__body">
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className={`builds-badge builds-badge--${project.statusType || 'dev'}`}>
                        <span className="builds-badge-dot" />
                        <span>{project.statusBadge}</span>
                      </div>
                      <span className="font-mono text-xs text-[#f58a1f]">{project.id}</span>
                    </div>

                    <div className="builds-archive-card__title-row mt-1">
                      {project.logo && (
                        <div className="builds-archive-card__icon-box">
                          <img src={project.logo} alt="" className="builds-archive-card__icon-img" />
                        </div>
                      )}
                      <h4 className="builds-archive-card__title text-white">{project.title}</h4>
                    </div>

                    <p className="builds-archive-card__desc line-clamp-2 text-[12px] text-white/70 leading-relaxed mt-0.5">
                      {project.description}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="builds-archive-card__actions mt-auto">
                    <Link
                      href={`/builds/${project.slug}`}
                      className="builds-btn builds-btn--primary flex-1 justify-center"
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
            ))}
          </AnimatePresence>
        </motion.div>
      </section>

      {/* =========================================================
          3. COMPANY & INDUSTRY WORK (AUTO-ROTATING MARQUEE AT THE END)
      ========================================================= */}
      <section className="builds-company-section">
        <div className="builds-company-header">
          <div className="builds-company-header__text">
            <div className="builds-company-badge">
              <Briefcase size={14} />
              <span>Professional Work</span>
            </div>
            <h3 className="builds-company-title">Company Projects</h3>
          </div>
        </div>

        {/* Auto-Rotating Seamless Marquee Strip */}
        <div className="builds-company-marquee-wrapper">
          <div className="builds-company-marquee-track">
            {[...COMPANY_PROJECT_CARDS, ...COMPANY_PROJECT_CARDS].map((card, cIdx) => (
              <article key={`${card.id}-${cIdx}`} className="builds-company-card">
                <div className="builds-company-card__top">
                  <div className="builds-company-card__meta">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="builds-company-status-badge">{card.company}</span>
                      <span className="builds-company-period">{card.period}</span>
                    </div>
                    <h4 className="builds-company-name">{card.projectTitle}</h4>
                    <p className="builds-company-role">{card.role}</p>
                  </div>

                  <div className="builds-company-scale-box">
                    <span className="builds-company-scale-val">{card.scaleMetric}</span>
                  </div>
                </div>

                <p className="builds-company-desc">{card.description}</p>

                {/* Tags */}
                <div className="builds-company-tags">
                  {card.tags.map((tag) => (
                    <span key={tag} className="builds-tag builds-tag--company">
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="builds-company-card__footer">
                  <Link href={`/builds/${card.slug}`} className="builds-company-link">
                    <span>View Project Breakdown</span>
                    <ArrowRight size={13} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
