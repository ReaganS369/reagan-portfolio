/** @format */

'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { type ProjectItem } from '../../data/projectsData';
import '../../styles/project-detail.css';

interface ProjectDetailPageProps {
  project: ProjectItem;
  nextProject: ProjectItem;
  prevProject: ProjectItem;
}

export function ProjectDetailPage({
  project,
  nextProject,
  prevProject,
}: ProjectDetailPageProps) {
  const router = useRouter();

  const handleBack = (e: React.MouseEvent) => {
    e.preventDefault();
    if (typeof window !== 'undefined' && window.history.length > 1) {
      router.back();
    } else {
      router.push('/builds');
    }
  };

  const images = project.previewImages && project.previewImages.length > 0
    ? project.previewImages
    : project.thumbnail
      ? [project.thumbnail]
      : [];

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const defaultTabs = project.caseStudy
    ? [
        project.caseStudy.overview,
        project.caseStudy.design,
        project.caseStudy.implementation,
      ].filter(Boolean)
    : [];

  const [activeTabId, setActiveTabId] = useState(
    defaultTabs.length > 0 ? defaultTabs[0].id : 'overview'
  );

  const activeTab = defaultTabs.find((t) => t.id === activeTabId) || defaultTabs[0];

  return (
    <article className="project-detail-container">
      {/* --- Breadcrumb Navigation --- */}
      <nav className="project-detail-nav" aria-label="Project Navigation">
        <button type="button" onClick={handleBack} className="project-back-btn">
          <span>←</span> Back to All Builds
        </button>
        <span className="project-index-badge">
          {project.id ? `BUILD // ${project.id}` : 'PROJECT ARCHIVE'}
        </span>
      </nav>

      {/* --- Project Hero Header --- */}
      <header className="project-detail-hero">
        <div className="project-meta-row">
          <span className="project-category-pill">{project.category}</span>
          <span
            className={`project-status-pill ${
              project.statusType ? project.statusType : ''
            }`}
          >
            {project.statusBadge}
          </span>
        </div>

        <div className="project-title-row">
          {project.logo && (
            <div className="project-detail-logo-box">
              <Image
                src={project.logo}
                alt={`${project.title} logo`}
                width={56}
                height={56}
                className="project-detail-logo-img"
              />
            </div>
          )}
          <h1 className="project-detail-title">{project.title}</h1>
        </div>

        <p className="project-detail-pitch">
          {project.longDescription || project.description}
        </p>

        {/* --- Action Links & Scale Metrics --- */}
        <div className="project-actions-bar">
          <div className="project-links-group">
            {project.links.map((link, idx) => (
              <a
                key={idx}
                href={link.href}
                target={link.download ? undefined : '_blank'}
                rel={link.download ? undefined : 'noopener noreferrer'}
                download={link.download ? true : undefined}
                className={`project-cta-btn ${
                  link.primary ? 'primary' : 'secondary'
                }`}
              >
                {link.download ? '📥 ' : link.href.includes('github') ? '💻 ' : '🔗 '}
                {link.label}
              </a>
            ))}
          </div>

          {project.metrics && (
            <div className="project-scale-badge">
              <span className="project-scale-label">{project.metrics.label}</span>
              <span className="project-scale-value">{project.metrics.value}</span>
            </div>
          )}
        </div>
      </header>

      {/* --- Media Gallery & Fullscreen Lightbox --- */}
      {images.length > 0 && (
        <section className="project-gallery-wrapper" aria-label="Project Media Gallery">
          <div
            className="project-main-media"
            onClick={() => setLightboxOpen(true)}
            title="Click to expand fullscreen"
          >
            <Image
              src={images[activeImageIndex]}
              alt={`${project.title} screenshot ${activeImageIndex + 1}`}
              fill
              priority
              sizes="(max-width: 1280px) 100vw, 1280px"
              style={{ objectFit: 'contain' }}
            />
            <span className="project-expand-hint">🔍 Expand View</span>
          </div>

          {images.length > 1 && (
            <div className="project-thumbs-strip">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  className={`project-thumb-item ${
                    idx === activeImageIndex ? 'active' : ''
                  }`}
                  onClick={() => setActiveImageIndex(idx)}
                >
                  <Image
                    src={img}
                    alt={`${project.title} thumbnail ${idx + 1}`}
                    width={130}
                    height={80}
                    style={{ objectFit: 'cover' }}
                  />
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      {/* --- Key Highlights & Technologies --- */}
      {(project.highlights || project.technologies) && (
        <section className="project-highlights-section" aria-label="Key Technical Highlights">
          {project.highlights && project.highlights.length > 0 && (
            <div className="project-highlight-card">
              <h4>Key Highlights & Architecture</h4>
              <ul className="project-bullets-list">
                {project.highlights.map((h, i) => (
                  <li key={i}>{h}</li>
                ))}
              </ul>
            </div>
          )}

          {project.technologies && project.technologies.length > 0 && (
            <div className="project-highlight-card">
              <h4>Technology Stack & Tooling</h4>
              <div className="project-tags-cloud">
                {project.technologies.map((t, i) => (
                  <span key={i} className="project-tech-tag">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* --- Case Study Tabs --- */}
      {defaultTabs.length > 0 && activeTab && (
        <section className="project-casestudy-section" aria-label="Detailed Case Study">
          <div className="project-tab-buttons" role="tablist">
            {defaultTabs.map((tab) => (
              <button
                key={tab.id}
                role="tab"
                aria-selected={activeTabId === tab.id}
                className={`project-tab-btn ${
                  activeTabId === tab.id ? 'active' : ''
                }`}
                onClick={() => setActiveTabId(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="project-tab-content">
            {activeTab.content.sections.map((sec, sIdx) => (
              <div key={sIdx} className="project-section-block">
                <h3 className="project-section-title">{sec.title}</h3>
                {sec.body && (
                  <p className="project-section-body">{sec.body}</p>
                )}

                {sec.gridItems && sec.gridItems.length > 0 && (
                  <div className="project-highlights-section">
                    {sec.gridItems.map((gi, gIdx) => (
                      <div key={gIdx} className="project-highlight-card">
                        <h4>{gi.title}</h4>
                        <p>{gi.description}</p>
                      </div>
                    ))}
                  </div>
                )}

                {sec.bullets && sec.bullets.length > 0 && (
                  <ul className="project-bullets-list">
                    {sec.bullets.map((b, bIdx) => (
                      <li key={bIdx}>{b}</li>
                    ))}
                  </ul>
                )}

                {sec.codeBlock && sec.codeBlock.length > 0 && (
                  <pre className="project-code-block">
                    <code>{sec.codeBlock.join('\n')}</code>
                  </pre>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* --- Next / Previous Project Navigation --- */}
      <footer className="project-footer-nav" aria-label="Next and Previous Projects">
        {prevProject && (
          <Link
            href={`/builds/${prevProject.slug}`}
            className="project-nav-card prev"
          >
            <span className="project-nav-direction">← PREVIOUS BUILD</span>
            <h4 className="project-nav-title">{prevProject.title}</h4>
            <span className="project-nav-cat">{prevProject.category}</span>
          </Link>
        )}

        {nextProject && (
          <Link
            href={`/builds/${nextProject.slug}`}
            className="project-nav-card next"
          >
            <span className="project-nav-direction">NEXT BUILD →</span>
            <h4 className="project-nav-title">{nextProject.title}</h4>
            <span className="project-nav-cat">{nextProject.category}</span>
          </Link>
        )}
      </footer>

      {/* --- Fullscreen Lightbox Modal --- */}
      {lightboxOpen && images[activeImageIndex] && (
        <div
          className="project-lightbox-overlay"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="project-lightbox-content"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="project-lightbox-close"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close Lightbox"
            >
              ✕
            </button>
            <img
              src={images[activeImageIndex]}
              alt={`${project.title} enlarged screenshot`}
            />
          </div>
        </div>
      )}
    </article>
  );
}
