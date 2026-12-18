/** @format */

'use client';

import { useLayoutEffect, useRef, useState, useEffect, type PointerEvent } from 'react';
import { motion, useInView, AnimatePresence, useReducedMotion } from 'motion/react';
import NextLink from 'next/link';
import { SlotImage as Image } from '@/src/components/media/SlotImage';
import { InViewLoop } from '@/src/components/media/InViewLoop';
import { loopSourceFor, useMediaQuality } from '@/src/lib/media/quality';
import { SectionHead } from '@/src/components/site/SectionHead';
import { Button } from '@/src/components/ui/Button';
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
  Layers,
  Network,
  ArrowRight,
} from 'lucide-react';
import '../../styles/featured-work.css';
import {
  getWorkCategory,
  type WorkCategorySlug,
  type WorkMedia,
} from '../../data/workCategories';

import { SEO_CONFIG, PERSON_SCHEMA } from '@/src/config/seo';
import { getV2Asset } from '@/src/config/v2Assets';
import { usePrefersReducedMotion } from '@/src/hooks/usePrefersReducedMotion';
import { EASE } from '@/src/lib/motion';
import { categoryHref } from '../../lib/buildRoutes';
import { OutfitArt } from '@/src/features/character/CharacterArt';
import { useSplitState } from '@/src/features/character/outfitSplit';

const CARDS = [
  {
    key: 'game',
    slug: 'game-development' as WorkCategorySlug,
    linkLabel: 'Game Development',
    visualClass: 'bento-visual bento-visual--game',
    sizes: '(max-width: 900px) 100vw, 1400px',
    category: 'GAME DEVELOPMENT',
    title: 'Worlds you can play',
    description:
      'Gameplay systems, multiplayer and AI in Unreal Engine 5 and Unity — from first prototype to playable build.',
    hoverHeading: 'Toolkit',
    hoverItems: [
      { label: 'Unreal Engine 5', icon: Gamepad2 },
      { label: 'Unity', icon: Gamepad2 },
      { label: 'C++', icon: Code2 },
      { label: 'C#', icon: Code2 },
      { label: 'Multiplayer', icon: Network },
    ],
    className: 'bento-card bento-card--game',
    schemaType: 'VideoGame',
    dateCreated: '2025',
    softwareRequirements: 'Unreal Engine 5, Unity',
    programmingLanguage: 'C++, C#',
  },
  {
    key: '3d',
    slug: '3d-design' as WorkCategorySlug,
    linkLabel: '3D Design',
    visualClass: 'bento-visual bento-visual--3d',
    sizes: '',
    category: '3D DESIGN',
    title: 'Assets that hold up in real time',
    description:
      'Production 3D, procedural systems, shaders and rigs in Blender and SolidWorks — 200+ models delivered for studios.',
    hoverHeading: 'Toolkit',
    hoverItems: [
      { label: 'Blender 3D', icon: Box },
      { label: 'SolidWorks', icon: Layers },
      { label: 'Procedural Systems', icon: Workflow },
      { label: 'Environment Art', icon: Trees },
      { label: 'Materials & Shaders', icon: WandSparkles },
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
    title: 'Products people actually open',
    description:
      'Web, mobile and AI products — SanaEase, AeiMate, Richingness — built with React Native, Next.js and TypeScript.',
    hoverHeading: 'Toolkit',
    hoverItems: [
      { label: 'React Native', icon: Smartphone },
      { label: 'Next.js', icon: LayoutGrid },
      { label: 'WebGL', icon: Sparkles },
      { label: 'TypeScript', icon: Code2 },
      { label: 'GLSL', icon: WandSparkles },
    ],
    className: 'bento-card bento-card--ui',
    schemaType: 'SoftwareApplication',
    dateCreated: '2025',
    softwareRequirements: 'React Native, Next.js, WebGL',
    programmingLanguage: 'TypeScript, GLSL',
  },
  {
    key: 'design',
    slug: 'graphic-design' as WorkCategorySlug,
    linkLabel: 'Graphic Design',
    visualClass: 'bento-visual bento-visual--design',
    sizes: '(max-width: 900px) 66vw, 960px',
    category: 'GRAPHIC DESIGN',
    title: 'Identity, interface, motion',
    description:
      'Logos, UI systems and motion graphics, designed with the same rigour as the code behind them.',
    hoverHeading: 'Toolkit',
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
  // The delivered bento cover is the first painted state; the old thumbnail
  // rotation is only the fallback while it's missing.
  const cover = category ? getV2Asset(category.bentoSlot) : null;
  const loop = category?.bentoLoopSlot ? getV2Asset(category.bentoLoopSlot) : null;
  const thumbnails: WorkMedia[] = cover
    ? [{ src: cover.src, label: category?.label ?? '' }]
    : (category?.cardMedia ?? []);
  const screenshots: WorkMedia[] = category?.hoverScreenshots ?? [];
  const [thumbIndex, setThumbIndex] = useState(0);
  const reduced = useReducedMotion();
  const reducedLoop = usePrefersReducedMotion();
  const { tier, known } = useMediaQuality();
  const loopSrc = loop && known ? loopSourceFor(tier, loop) : null;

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
            {loop && loopSrc && !reducedLoop && !activeShot && (
              <InViewLoop className="bento-media__loop" src={loopSrc} poster={loop.poster ?? activeThumb.src} />
            )}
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
        activeThumb && !cover && <span className="bento-media__caption">{activeThumb.label}</span>
      )}
    </div>
  );
}

/** Compact layouts only (CSS): the hero's current formal, as a bust in the 3D card. */
function CompactFormal() {
  const outfits = useSplitState();
  if (!outfits) return null;
  return (
    <div className="bento-3d-avatar" aria-hidden="true">
      <div className="bento-3d-avatar__fig">
        <OutfitArt id={outfits.formal} mustache={outfits.mustacheFormal} lazy />
      </div>
    </div>
  );
}

/** Whole-card link to the discipline's page; sits above the card's layers. */
function CardLink({ slug, label }: { slug: WorkCategorySlug; label: string }) {
  return (
    <NextLink
      href={categoryHref(slug)}
      className="bento-link"
      aria-label={`See ${label} projects`}
    />
  );
}

type CardConfig = (typeof CARDS)[number];

function BentoCategoryCard({
  card,
}: {
  card: CardConfig;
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
      className={card.className}
      variants={cardAnim}
      whileHover="hover"
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
    >
      <CardLink slug={card.slug} label={card.linkLabel} />
      <div className={card.visualClass}>
        {card.key === '3d' ? (
          /* The 3D card is a window onto the character again (main-before-v2):
             on desktop the fixed scroll avatar's formal lands in it as you
             scroll (ScrollAvatar.tsx), with the hover tilt only here. Its
             CardMedia (the AI heart thumbnail, data/workCategories.ts) is no
             longer drawn; the files stay. On compact layouts, where the
             scroll avatar is hidden, the formal is drawn in the card. */
          <CompactFormal />
        ) : (
          <CardMedia
            slug={card.slug}
            sizes={card.sizes || '(max-width: 900px) 40vw, 520px'}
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

        <div className="bento-hover-content">
          <span className="bento-hover-heading">{card.hoverHeading}</span>
          <motion.div className="bento-chip-list" variants={chipContainer}>
            {card.hoverItems?.map((item) => {
              const Icon = item.icon;
              return (
                <motion.div key={item.label} className="bento-chip" variants={chipAnim}>
                  <Icon size={14} className="bento-chip-icon" aria-hidden="true" />
                  <span>{item.label}</span>
                </motion.div>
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

export function FeaturedWork() {
  const ref = useRef<HTMLElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });

  // Cursor light across the bento: interior highlight and rim glow brighten,
  // shadows deepen, and each card's visual layer drifts a few px in parallax.
  usePointerLight(ref, {
    targets: '.bento-card',
    radius: 340,
    parallaxX: 10,
    parallaxY: 8,
  });

  // The section paints a black cover ABOVE the fixed scroll avatar with a
  // window cut out over the 3D card, so the character shows only inside the
  // card (main-before-v2). Measure the card's layout rect (offset chain, so
  // transforms don't move it) relative to the section into CSS vars for the
  // four cover strips and the glow behind the character.
  useLayoutEffect(() => {
    const section = ref.current;
    const card = section?.querySelector<HTMLElement>('.bento-card--3d');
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
      {/* The window onto the fixed scroll avatar: glow behind it in the card's
          spot, black cover strips everywhere else. */}
      <div className="featured-hole-bg" aria-hidden="true">
        <div className="featured-hole-glow" />
      </div>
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
          <SectionHead
            index="01"
            eyebrow="Selected Disciplines"
            title="Four crafts, one pipeline."
            id="featured-work-heading"
          />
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
            />
          ))}
        </motion.div>

        <motion.div
          className="featured-more"
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : {}}
          transition={{ duration: 0.6, ease: EASE, delay: 0.6 }}
        >
          <Button href="/builds" variant="link" iconEnd={<ArrowRight />}>
            See all work
          </Button>
        </motion.div>
      </div>
    </section>
  );
}
