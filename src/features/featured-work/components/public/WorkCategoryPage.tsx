/** @format */

'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { PageIntro } from '@/src/components/site/PageIntro';
import {
  WORK_CATEGORIES,
  getProjectsForCategory,
  getWorkCategory,
} from '../../data/workCategories';
import { ProjectArchiveCard } from './ProjectArchiveCard';
import '../../styles/builds-page.css';
import '../../styles/work-category.css';

const EASE = [0.22, 1, 0.36, 1] as [number, number, number, number];

/**
 * /builds/category/[category] — everything under one discipline from the
 * home page bento: its projects (independent + company work), an optional
 * gallery (icons, game assets), and links across to the other disciplines.
 */
export function WorkCategoryPage({ slug }: { slug: string }) {
  const category = getWorkCategory(slug);
  if (!category) return null;

  const projects = getProjectsForCategory(category);
  const others = WORK_CATEGORIES.filter((c) => c.slug !== category.slug);

  return (
    <div className="work-cat-page">
      <PageIntro
        eyebrow={category.title}
        title={category.label}
        description={category.description}
      />

      <div className="builds-container work-cat">
        <Link href="/builds" className="work-cat__back">
          <ArrowLeft size={14} />
          <span>All builds</span>
        </Link>

        <section className="builds-archive-section" aria-labelledby="work-cat-projects">
          <div className="builds-archive-header">
            <span className="builds-archive-eyebrow">
              {projects.length} {projects.length === 1 ? 'Project' : 'Projects'}
            </span>
            <h2 id="work-cat-projects" className="builds-archive-title">
              What I&apos;ve Built
            </h2>
          </div>

          {projects.length > 0 ? (
            <div className="builds-archive-grid">
              {projects.map((project, i) => (
                <ProjectArchiveCard key={project.slug} project={project} index={i} />
              ))}
            </div>
          ) : (
            <p className="work-cat__empty">
              Projects for this discipline are on their way — check back soon.
            </p>
          )}
        </section>

        {category.gallery?.map((group) => (
          <section key={group.heading} className="work-cat__gallery">
            <h3 className="work-cat__gallery-title">{group.heading}</h3>
            <div className="work-cat__gallery-grid">
              {group.items.map((item, i) => {
                const tile = (
                  <motion.figure
                    className={`work-cat__tile work-cat__tile--${item.fit ?? 'cover'}`}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-40px' }}
                    transition={{ duration: 0.6, delay: (i % 4) * 0.06, ease: EASE }}
                  >
                    <div className="work-cat__tile-media">
                      <Image
                        src={item.src}
                        alt={item.label}
                        fill
                        sizes="(max-width: 640px) 50vw, 300px"
                        className="work-cat__tile-img"
                      />
                    </div>
                    <figcaption>{item.label}</figcaption>
                  </motion.figure>
                );
                return item.slug ? (
                  <Link key={item.src} href={`/builds/${item.slug}`} className="work-cat__tile-link">
                    {tile}
                  </Link>
                ) : (
                  <div key={item.src}>{tile}</div>
                );
              })}
            </div>
          </section>
        ))}

        <nav className="work-cat__others" aria-label="Other disciplines">
          <span className="builds-archive-eyebrow">Explore more</span>
          <div className="work-cat__others-list">
            {others.map((c) => (
              <Link key={c.slug} href={`/builds/category/${c.slug}`} className="work-cat__other">
                <span>{c.label}</span>
                <ArrowRight size={16} />
              </Link>
            ))}
          </div>
        </nav>
      </div>
    </div>
  );
}
