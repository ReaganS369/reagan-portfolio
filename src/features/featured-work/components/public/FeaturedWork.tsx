/** @format */

'use client';

import { Fragment, useLayoutEffect, useRef, useState, useEffect, type PointerEvent, type Ref } from 'react';
import { motion, useInView, AnimatePresence, useReducedMotion } from 'motion/react';
import NextLink from 'next/link';
import Image from 'next/image';
import { SectionNumber } from '@/src/components/home/SectionNumber';
import { usePointerLight } from '@/src/components/effects/usePointerLight';
import { 
  Gamepad2, 
  Smartphone, 
  Sparkles, 
  Palette, 
  LayoutGrid, 
  Image as ImageIcon, 
  Clapperboard,
  Trees,
  WandSparkles,
  Play,
  Workflow,
  Link,
  Code2,
  PenTool,
  Box,
  Layers
} from 'lucide-react';
import '../../styles/featured-work.css';
import {
  getWorkCategory,
  type WorkCategorySlug,
  type WorkMedia,
} from '../../data/workCategories';

import { SEO_CONFIG, PERSON_SCHEMA } from '@/src/config/seo';

const CARDS = [
  {
    key: 'game',
    slug: 'game-development' as WorkCategorySlug,
    linkLabel: 'Game Development',
    visualClass: 'bento-visual bento-visual--game',
    sizes: '(max-width: 900px) 100vw, 1400px',
    category: 'GAME DEVELOPMENT',
    title: 'Every World Begins Here',
    description:
      'Building immersive games from concept to launch—combining gameplay systems, AI, multiplayer, environments, technical art, and cinematic storytelling.',
    hoverHeading: 'Core Skills',
    hoverItems: [
      { label: 'Unreal Engine 5', icon: Gamepad2 },
      { label: 'Unity', icon: Gamepad2 },
      { label: 'C++', icon: Code2 },
      { label: 'C#', icon: Code2 },
      { label: 'Narrative Design', icon: PenTool },
    ],
    className: 'bento-card bento-card--game',
    schemaType: 'VideoGame',
    dateCreated: '2025',
    softwareRequirements: 'Unreal Engine 5, Unity',
    programmingLanguage: 'C++, C#',
  },
  {
    key: '3d',
    slug: 'technical-3d-art' as WorkCategorySlug,
    linkLabel: '3D Design',
    visualClass: 'bento-visual bento-visual--3d',
    sizes: '',
    category: '3D DESIGN',
    title: 'Crafted in Three Dimensions',
    description:
      'Producing production-ready 3D assets, procedural systems, environments, shaders, rigging, animation, and Blender Python pipelines in Blender 3D and SolidWorks.',
    mainSoftware: [
      { label: 'Blender 3D', icon: Box },
      { label: 'SolidWorks', icon: Layers },
    ],
    hoverHeading: 'Specializations',
    hoverItems: [
      { label: 'Procedural Systems', icon: Workflow },
      { label: 'Environment Art', icon: Trees },
      { label: 'Materials & Shaders', icon: WandSparkles, breakBefore: true },
      { label: 'Rigging', icon: Link },
      { label: 'Animation', icon: Play },
      { label: 'Blender Python', icon: Code2 },
    ],
    className: 'bento-card bento-card--3d',
    schemaType: 'VisualArtwork',
    dateCreated: '2026',
    softwareRequirements: 'Blender 3D, SolidWorks, Blender Python',
  },
  {
    key: 'xr',
    slug: 'xr-app-development' as WorkCategorySlug,
    linkLabel: 'XR & App Development',
    visualClass: 'bento-visual bento-visual--ui',
    sizes: '(max-width: 900px) 66vw, 960px',
    category: 'XR & APP DEVELOPMENT',
    title: 'Beyond Traditional Interfaces',
    description:
      'Designing intelligent web, mobile, AI, and immersive applications with a focus on performance, usability, and beautiful user experiences.',
    hoverHeading: 'Core Skills',
    hoverItems: [
      { label: 'React Native', icon: Smartphone },
      { label: 'Next.js 15', icon: LayoutGrid },
      { label: 'WebGL', icon: Sparkles },
      { label: 'TypeScript', icon: Code2 },
      { label: 'GLSL', icon: WandSparkles },
    ],
    className: 'bento-card bento-card--ui',
    schemaType: 'SoftwareApplication',
    dateCreated: '2025',
    softwareRequirements: 'React Native, Next.js 15, WebGL',
    programmingLanguage: 'TypeScript, GLSL',
  },
  {
    key: 'design',
    slug: 'graphic-design' as WorkCategorySlug,
    linkLabel: 'Graphic Design',
    visualClass: 'bento-visual bento-visual--design',
    sizes: '(max-width: 900px) 66vw, 960px',
    category: 'GRAPHIC DESIGN',
    title: 'Design With Purpose',
    description:
      'Creating memorable visual identities, user interfaces, marketing graphics, icons, illustrations, and digital experiences with clarity and precision.',
    hoverHeading: 'Core Skills',
    hoverItems: [
      { label: 'Branding', icon: Palette },
      { label: 'UI / UX', icon: LayoutGrid },
      { label: 'Motion Graphics', icon: Clapperboard },
      { label: 'Photoshop', icon: ImageIcon },
      { label: 'Sketchbook Pro', icon: PenTool },
    ],
    className: 'bento-card bento-card--design',
    schemaType: 'VisualArtwork',
    dateCreated: '2024',
  },
];

const EASE = [0.22, 1, 0.36, 1] as [number, number, number, number];

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1, delayChildren: 0.2 } },
};

const chipContainer = {
  hidden: {},
  hover: { transition: { staggerChildren: 0.08, delayChildren: 0.3 } }, // 0.3s delay waits for the description to start expanding
};

const chipAnim = {
  hidden: { opacity: 0, y: 8 },
  hover: { opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE } },
};

const HOVER_BUFFER_MS = 2000;
const SCREENSHOT_INTERVAL_MS = 2200;
const MEDIA_INTERVAL_MS = 4500;

/**
 * Rotating category thumbnail by default (one at a time); after hovering for > 2s,
 * fades in and cycles project screenshots, then immediately reverts on mouse leave.
 */
function CardMedia({
  slug,
  sizes,
  showScreenshots,
  shotIndex,
}: {
  slug: WorkCategorySlug;
  sizes: string;
  showScreenshots: boolean;
  shotIndex: number;
}) {
  const category = getWorkCategory(slug);
  const thumbnails: WorkMedia[] = category?.cardMedia ?? [];
  const screenshots: WorkMedia[] = category?.hoverScreenshots ?? [];
  const [thumbIndex, setThumbIndex] = useState(0);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced || thumbnails.length <= 1 || showScreenshots) return;
    const id = setInterval(
      () => setThumbIndex((prev) => (prev + 1) % thumbnails.length),
      MEDIA_INTERVAL_MS,
    );
    return () => clearInterval(id);
  }, [thumbnails.length, reduced, showScreenshots]);

  if (thumbnails.length === 0 && screenshots.length === 0) return null;

  const activeThumb = thumbnails.length > 0 ? thumbnails[thumbIndex % thumbnails.length] : null;
  const activeShot =
    showScreenshots && screenshots.length > 0
      ? screenshots[shotIndex % screenshots.length]
      : null;

  return (
    <div className="bento-media" aria-hidden="true">
      {activeThumb && (
        <AnimatePresence initial={false}>
          <motion.div
            key={activeThumb.src}
            className={`bento-media__frame bento-media__frame--${activeThumb.fit ?? 'cover'}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.1, ease: EASE }}
          >
            <Image src={activeThumb.src} alt="" fill sizes={sizes} className="bento-media__img" />
          </motion.div>
        </AnimatePresence>
      )}

      <AnimatePresence>
        {activeShot && (
          <motion.div
            key={activeShot.src}
            className={`bento-media__frame bento-media__screenshot-frame${
              activeShot.fit === 'contain' ? ' bento-media__frame--contain' : ''
            }`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: EASE }}
          >
            <Image src={activeShot.src} alt="" fill sizes={sizes} className="bento-media__img" />
          </motion.div>
        )}
      </AnimatePresence>

      {activeShot ? (
        <span className="bento-media__caption">{activeShot.label}</span>
      ) : (
        activeThumb && <span className="bento-media__caption">{activeThumb.label}</span>
      )}
    </div>
  );
}

/** Whole-card link to the discipline's page; sits above the card's layers. */
function CardLink({ slug, label }: { slug: WorkCategorySlug; label: string }) {
  return (
    <NextLink
      href={`/builds/category/${slug}`}
      className="bento-link"
      aria-label={`See ${label} projects`}
    />
  );
}

type CardConfig = (typeof CARDS)[number];

function BentoCategoryCard({
  card,
  cardRef,
  formalAvatar,
}: {
  card: CardConfig;
  cardRef?: Ref<HTMLDivElement>;
  formalAvatar?: string | null;
}) {
  const category = getWorkCategory(card.slug);
  const screenshotCount = category?.hoverScreenshots?.length ?? 0;
  const reduced = useReducedMotion();

  const [isHovered, setIsHovered] = useState(false);
  const [showScreenshots, setShowScreenshots] = useState(false);
  const [shotIndex, setShotIndex] = useState(0);

  // Wait 2s of continuous hover before revealing and rotating screenshots.
  useEffect(() => {
    if (!isHovered || screenshotCount === 0) return;
    const timer = setTimeout(() => {
      setShotIndex(0);
      setShowScreenshots(true);
    }, HOVER_BUFFER_MS);
    return () => clearTimeout(timer);
  }, [isHovered, screenshotCount]);

  useEffect(() => {
    if (!showScreenshots || reduced || screenshotCount <= 1) return;
    const id = setInterval(
      () => setShotIndex((prev) => (prev + 1) % screenshotCount),
      SCREENSHOT_INTERVAL_MS,
    );
    return () => clearInterval(id);
  }, [showScreenshots, reduced, screenshotCount]);

  const handlePointerEnter = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    setIsHovered(true);
  };

  const handlePointerLeave = () => {
    setIsHovered(false);
    setShowScreenshots(false);
    setShotIndex(0);
  };

  return (
    <motion.div
      ref={cardRef}
      className={card.className}
      variants={cardAnim}
      whileHover="hover"
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
    >
      <CardLink slug={card.slug} label={card.linkLabel} />
      <div className={card.visualClass}>
        {card.slug === 'technical-3d-art' ? (
          formalAvatar && (
            <div className="bento-3d-avatar" aria-hidden="true">
              <img
                src={formalAvatar}
                alt=""
                className="bento-3d-avatar__img"
                draggable={false}
              />
            </div>
          )
        ) : (
          <CardMedia
            slug={card.slug}
            sizes={card.sizes}
            showScreenshots={showScreenshots}
            shotIndex={shotIndex}
          />
        )}
        <div className="bento-noise" />
      </div>
      <div className="bento-body">
        <span className="bento-category">{card.category}</span>
        <h3 className="bento-title">{card.title}</h3>
        <p className="bento-desc">{card.description}</p>

        {'mainSoftware' in card && card.mainSoftware && card.mainSoftware.length > 0 && (
          <div className="bento-software">
            <span className="bento-software-heading">Main Software</span>
            <div className="bento-chip-list">
              {card.mainSoftware.map((item, i) => {
                const Icon = item.icon;
                return (
                  <div key={i} className="bento-chip bento-chip--software">
                    <Icon size={14} className="bento-chip-icon" />
                    <span>{item.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="bento-hover-content">
          <span className="bento-hover-heading">{card.hoverHeading}</span>
          <motion.div className="bento-chip-list" variants={chipContainer}>
            {card.hoverItems?.map((item, i) => {
              const Icon = item.icon;
              const breakBefore = 'breakBefore' in item && item.breakBefore;
              return (
                <Fragment key={i}>
                  {breakBefore && <span className="bento-chip-break" aria-hidden="true" />}
                  <motion.div className="bento-chip" variants={chipAnim}>
                    <Icon size={14} className="bento-chip-icon" />
                    <span>{item.label}</span>
                  </motion.div>
                </Fragment>
              );
            })}
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}

// Cards emerge from darkness: unlit and low, then rise as the light comes up
const cardAnim = {
  hidden: { opacity: 0, y: 48, filter: 'brightness(0.3)' },
  show: {
    opacity: 1,
    y: 0,
    filter: 'brightness(1)',
    transition: { duration: 0.9, ease: EASE },
  },
};

interface FeaturedWorkProps {
  /** Formal avatar URL shown inside the 3D card on compact viewports where ScrollAvatar is hidden. */
  formalAvatar?: string | null;
}

export function FeaturedWork({ formalAvatar }: FeaturedWorkProps = {}) {
  const ref = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });

  // Cursor light across the bento: interior highlight and rim glow brighten,
  // shadows deepen, and each card's visual layer drifts a few px in parallax.
  usePointerLight(ref, {
    targets: '.bento-card',
    radius: 340,
    parallaxX: 10,
    parallaxY: 8,
  });

  // The section paints a black cover ABOVE the fixed scroll-avatar with a
  // window cut out over the 3D card, so the character shows only inside the
  // card. Measure the card's layout rect (transform-agnostic offset chain)
  // relative to the section and expose it as CSS vars for the cover strips
  // and the behind-character hole background.
  useLayoutEffect(() => {
    const section = ref.current;
    const card = cardRef.current;
    if (!section || !card) return;

    const measure = () => {
      let top = 0;
      let left = 0;
      let el: HTMLElement | null = card;
      while (el && el !== section) {
        top += el.offsetTop;
        left += el.offsetLeft;
        el = el.offsetParent as HTMLElement | null;
      }
      section.style.setProperty('--fw-hole-top', `${top}px`);
      section.style.setProperty('--fw-hole-left', `${left}px`);
      section.style.setProperty('--fw-hole-w', `${card.offsetWidth}px`);
      section.style.setProperty('--fw-hole-h', `${card.offsetHeight}px`);
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(section);
    ro.observe(card);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  return (
    <section className="featured-section" ref={ref} aria-labelledby="featured-work-heading">
      <h2 id="featured-work-heading" className="sr-only">Featured Technical Art and Game Development Projects</h2>
      
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'ItemList',
            itemListElement: CARDS.map((card, index) => ({
              '@type': 'ListItem',
              position: index + 1,
              item: {
                '@type': card.schemaType,
                name: card.title,
                description: card.description,
                genre: card.category,
                dateCreated: card.dateCreated,
                softwareRequirements: card.softwareRequirements,
                programmingLanguage: card.programmingLanguage,
                url: SEO_CONFIG.baseUrl,
                creator: { '@id': PERSON_SCHEMA['@id'] }
              }
            }))
          })
        }}
      />
      {/* Layer B — sits BEHIND the fixed character, only in the card window:
          dark base + pink glow the character stands against */}
      <div className="featured-hole-bg" aria-hidden="true">
        <div className="featured-hole-glow" />
      </div>

      {/* Layer A — black cover ABOVE the character everywhere except the
          card window (4 strips framing the hole) */}
      <div className="featured-cover featured-cover--top" aria-hidden="true" />
      <div className="featured-cover featured-cover--left" aria-hidden="true" />
      <div className="featured-cover featured-cover--right" aria-hidden="true" />
      <div className="featured-cover featured-cover--bottom" aria-hidden="true" />

      <div className="featured-container">
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, ease: EASE }}
        >
          <SectionNumber number="01" title="Where Ideas Become Reality" />
        </motion.div>

        <motion.div
          className="bento-grid"
          variants={container}
          initial="hidden"
          animate={isInView ? 'show' : 'hidden'}
        >
          {CARDS.map((card) => (
            <BentoCategoryCard
              key={card.key}
              card={card}
              cardRef={card.key === '3d' ? cardRef : undefined}
              formalAvatar={card.key === '3d' ? formalAvatar : undefined}
            />
          ))}
        </motion.div>
      </div>
    </section>
  );
}
