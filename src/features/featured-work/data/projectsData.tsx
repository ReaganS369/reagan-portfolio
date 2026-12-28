/** @format */

import { HEART_TIERS, HEART_MODEL_THUMB_URL, HEART_MODEL_URL, projectAssetUrl } from '@/src/lib/storage';
import { SYSTEMSTAR_PROJECTS } from './systemstarProjects';
import type { GameBlock, ProjectDemo, ProjectTrailer } from './gameDeepDive';
import { HOUDONG_KANGJEI } from './games/houdongKangjei';
import { KING_SUMMON_3D, KING_SUMMON_3D_TRAILER } from './games/kingSummon3d';
import { ARITHMETIC_DESTINATION_NEW, ARITHMETIC_TRAILER } from './games/arithmeticDestination';

export type ProjectLink = {
  label: string;
  href: string;
  primary?: boolean;
  download?: boolean;
};

export type CaseStudyTab = {
  id: string;
  label: string;
  content: {
    sections: {
      title: string;
      subtitle?: string;
      body?: string;
      badge?: string;
      gridItems?: {
        title: string;
        description: string;
        tags?: string[];
      }[];
      bullets?: string[];
      codeBlock?: string[];
      stats?: {
        label: string;
        value: string;
      }[];
    }[];
  };
};

/** The four crafts. Drives the template, filters, category pages and prev/next. */
export type Discipline = 'game' | '3d' | 'app' | 'graphic';

export const DISCIPLINE_LABEL: Record<Discipline, string> = {
  game: 'Games',
  '3d': '3D',
  app: 'Apps',
  graphic: 'Graphic Design',
};

export type ProjectMeta = {
  role?: string;
  year?: string;
  platform?: string;
};

/** GameTemplate: the "Play it" panel. */
export type ProjectBuild = {
  platform: string;
  href: string;
  /** Human-readable download size, measured from the hosted file. */
  size?: string;
  version?: string;
};

/** GameTemplate: how the game is played. Only facts from the project. */
export type ProjectControls = {
  input: string;
  notes: { label: string; value: string }[];
};

/** AppTemplate hero: real captures of the live site, shown as the poster
    under the live embed and as the fallback when it can't be framed. Paths
    under /public. Re-capture when the site changes. */
export type ProjectLiveCapture = {
  desktop?: string;
  phone?: string;
  /** ISO date the captures were taken. */
  captured: string;
};

/** GameTemplate hero: a short, muted gameplay loop. It autoplays only while
    on screen, and never under reduced motion (the poster shows instead).
    Real captures only, never AI art. */
export type ProjectGameplayLoop = {
  /** mp4 / webm (preferred), or a .gif. */
  src: string;
  /** Still frame from the same capture (reduced motion / slow connections). */
  poster?: string;
  /** Inferred from the file extension when left out. */
  kind?: 'video' | 'gif';
  /** Frame shape of the capture; defaults to the project's aspectRatio. */
  aspect?: '16/9' | '9/16' | '4/3' | '16/10';
  /** Short caption shown on the frame. */
  caption?: string;
};

/** A credits / sources row. Never invent a source; `todo: true` rows show
    only in development (marked "to confirm"), never on the live site. */
export type ProjectCredit = {
  label: string;
  value: string;
  href?: string;
  links?: { label: string; href: string }[];
  todo?: boolean;
};

/** GameTemplate: game-only presentation data. Every field is optional; the
    template falls back to `build`, `links`, `technologies` and `meta`. */
export type ProjectGame = {
  /** The ONE primary call to action. Without it: `build` → Download, else a
      `download` link, else a store link, else the source repo. */
  cta?: {
    kind: 'play' | 'download' | 'store';
    href: string;
    label?: string;
    note?: string;
  };
  /** Platforms it runs on. Overrides build.platform / meta.platform. */
  platforms?: string[];
  /** Hero "Tools": the engine first, each with what was done in it. */
  tools?: { name: string; techniques: string[] }[];
  /** Hero "Credits & sources": team, engine, asset packs, tutorials. */
  credits?: ProjectCredit[];
};

/** Roles a recruiter browses by on /builds (?role=). A build can sit under
    several; the first is its main one. Assigned in lib/roles.ts. */
export type WorkRole = '3d' | 'games' | 'web' | 'design' | 'qa';

/** Client / employer credit, e.g. work done at SystemStar. */
export type ProjectClient = {
  /** Employer shown publicly (never the end client's own customers). */
  name: string;
  /** e.g. "Client work at SystemStar Infotech". */
  note?: string;
};

/** A pipeline diagram drawn in the site theme (company case studies). */
export type ProjectPipeline = {
  title?: string;
  steps: { title: string; detail: string; status?: 'done' | 'built' | 'next' }[];
};

/** An image slot whose real file is not here yet (e.g. on another PC).
    Drawn as a clean themed frame; "replace later" shows in development only. */
export type ProjectPlaceholder = {
  label: string;
  caption?: string;
  aspect?: '16/9' | '4/3' | '1/1' | '9/16' | '3/2';
  /** The real image (a public path, e.g. /builds/manhattan-3d/viewer.webp).
   *  Unset = a drawn placeholder frame. In production a company gallery stays
   *  hidden until at least one slot has a src (companyCase.tsx). */
  src?: string;
  /** Alt text for src; defaults to the label. */
  alt?: string;
};

/** ThreeDTemplate: the spec panel and breakdown (moved out of the viewer). */
export type ProjectModel = {
  specs: { label: string; value: string }[];
  workDone: string[];
  software: string[];
  /** Shown only once a real listing URL exists. */
  marketplaces?: { label: string; href: string }[];
  /** One-line summary under the title: what the model is (2 sentences max). */
  lede?: string;
  /** Hero "Tools": the 3D software used (Blender…), each with the features
      used in it as a short dot list (1–2 words each). Never the portfolio's
      own web viewer (Three.js / React Three Fiber): it isn't part of the build. */
  tools?: { name: string; techniques: string[] }[];
  /** Hero "What we did": 3–4 short items (2–4 words, no sentences), shown
      01–04. A summary only: the full process is in the sections below. */
  whatWeDid?: string[];
  /** Short "What we did" bullets shown straight after the hero. */
  summary?: string[];
  /**
   * CREDITS / SOURCES — software, outside assets (textures with owner + link,
   * bought or downloaded models), tutorials followed. If it was all made in
   * house, one entry: "Modelled and textured from scratch".
   * `todo: true` = not confirmed yet: shown only in development (marked
   * "to confirm"), never on the live site. Never invent a source.
   */
  credits?: { label: string; value: string; href?: string; links?: { label: string; href: string }[]; todo?: boolean }[];
  /** The model in 512 / 1024 / 2048 texture tiers, picked at load and upgraded in place (textureUpgrade.ts). */
  tiers?: import('../components/project/textureUpgrade').ModelTiers;
  /**
   * First-paint picture of the hero viewer (perf pass 2, Dec 2026): a frame
   * rendered from the live 3D itself (rest pose, Studio light, the viewer's
   * camera), transparent, cropped to the full stage height and centred, so it
   * sits exactly where the model draws at any stage size. The 3D replaces it
   * on its first frame. `lqip` is a ~400-byte blurred copy whose edge sits
   * inside the outline (never a halo). Regenerate if the camera, lights or
   * model change.
   */
  poster?: { avif: string; webp: string; src: string; lqip: string; width: number; height: number };
};

/** GraphicTemplate: identity work. */
export type ProjectBrand = {
  /** Slot id of the design board (gd-*). */
  boardSlot: string;
  /** Hex values sampled from the real logo. */
  palette: { hex: string; name: string }[];
  /** Typefaces the live product actually ships, read from its CSS. */
  typefaces?: { name: string; role: string; family: 'geist' | 'fraunces' | 'open-sans' }[];
  /** Raw screen vs. presented composition, for the before/after slider. */
  compare?: { before: { src: string; label: string }; after: { slot: string; label: string } };
  /** The product this identity belongs to. */
  productSlug: string;
};

export type ProjectItem = {
  id: string;
  discipline: Discipline;
  slug: string;
  title: string;
  shortTitle?: string;
  category: string;
  filterCategory: 'games' | 'products' | 'ai' | '3d';
  statusBadge: string;
  statusType?: 'live' | 'dev' | 'playable' | 'scale';
  tags: string[];
  description: string;
  longDescription?: string;
  logo?: string;
  thumbnail?: string;
  previewImages?: string[];
  /** Alt text for each preview image, same order (docs/SEO_RULES.md §3).
      Without it the alt falls back to the file name + title. */
  previewAlts?: string[];
  /** Search-result description (70–160 chars, facts from the page only).
      Without it the description is trimmed to whole sentences. */
  metaDescription?: string;
  /** Organisation the work was made for or at, credited as `producer` in
      the page's JSON-LD (e.g. client or employer IP). */
  producer?: string;
  modelUrl?: string;
  /**
   * A light web model shown lower on the page in a lazy viewer (LiveModel),
   * for builds whose hero stays a still. Served by /api/models like the
   * heart; quantized only, so no decoder is needed.
   */
  /** Builds made as part of this one (a studio case study → its models), linked as cards. */
  modelsMadeHere?: string[];
  liveModel?: {
    url: string;
    /** One of the build's own renders, shown until the viewer mounts. */
    poster: string;
    posterAlt: string;
    /** Download size on the button, e.g. "0.7 MB". */
    size: string;
    /** See-through layers (ModelViewer `layers`). */
    layers?: { label: string; nodes: string[] }[];
    /** What the play button plays, e.g. "the animation". */
    animationLabel?: string;
    /** What it turns around (ModelViewer `pivot`); default the bounds centre. */
    pivot?: 'bounds' | 'origin';
  };
  /**
   * Reagan's rule (Dec 2026): AI-generated images may only be backgrounds /
   * atmosphere, or stand in for a build that has no real media — never a
   * build's main visual. `true` = this build has real media (a live model,
   * real renders), so its generated `proj-<slug>-*` v2 slots are never used:
   * cards, covers and the share image use `thumbnail` (a real render).
   */
  realMediaOnly?: boolean;
  links: ProjectLink[];
  aspectRatio?: '16/9' | '9/16' | '16/10' | '1/1';
  caseStudy?: {
    overview: CaseStudyTab;
    design: CaseStudyTab;
    implementation: CaseStudyTab;
  };
  metrics?: {
    label: string;
    value: string;
  };
  highlights?: string[];
  technologies?: string[];
  isSelectedWork?: boolean;
  isCompanyWork?: boolean;
  meta?: ProjectMeta;
  /** YouTube video id for a trailer / showreel (lite embed). */
  youtubeId?: string;
  build?: ProjectBuild;
  controls?: ProjectControls;
  liveCapture?: ProjectLiveCapture;
  /** "What we did": short bullets right after the hero (app / game pages).
      Falls back to the description's sentences. Facts from the project only. */
  whatWeDid?: string[];
  /** One line under the title in the stacked hero (app pages).
      Falls back to the description's first sentence. */
  summary?: string;
  model?: ProjectModel;
  brand?: ProjectBrand;
  gameplayLoop?: ProjectGameplayLoop;
  /** Game pages only: CTA, platforms, tools, credits. */
  game?: ProjectGame;
  /** Game pages: a web demo hosted with the site, loaded only on Play. */
  demo?: ProjectDemo;
  /** Game pages: a trailer hosted with the site. */
  trailer?: ProjectTrailer;
  /** Game pages: the long-form sections (loop, characters, design document…). */
  deepDive?: GameBlock[];
  /** Set when the page also covers a newer version: marks the older
      sections (controls, mechanics, screens), e.g. "First version · 2023". */
  firstVersion?: string;
  /** ISO date of the last real content change, for the sitemap. */
  updated?: string;
  /** Employer credit (SystemStar client work). */
  client?: ProjectClient;
  /** Scale numbers for the case-study strip, biggest first. */
  stats?: { value: string; label: string }[];
  /** Pipeline drawn as a diagram on the project page. */
  pipeline?: ProjectPipeline;
  /** Image slots waiting for real files ("replace later"). */
  placeholders?: ProjectPlaceholder[];
  /** Which drawn illustration the company template uses as its hero. */
  illustration?: 'skyline' | 'metro' | 'fleet' | 'towers';
};

export type CompanyWorkDeliverable = {
  title: string;
  subtitle: string;
  description: string;
  metrics?: string;
  bullets?: string[];
  tags?: string[];
};

export type CompanyWorkItem = {
  id: string;
  company: string;
  shortCompany: string;
  role: string;
  period: string;
  location: string;
  employmentType: string;
  badge: string;
  description: string;
  scaleMetric: {
    label: string;
    value: string;
  };
  deliverables: CompanyWorkDeliverable[];
  technologies: string[];
  links?: { label: string; href: string }[];
};

/* =========================================================================
   1. SELECTED PRIMARY BUILDS (ROTATING HERO ON /builds): one game, one 3D model, two apps
   From Apply Laser Focus Master Archive
========================================================================= */

export const SELECTED_WORKS: ProjectItem[] = [
  {
    id: "02",
    discipline: "game",
    slug: "kingsummon",
    title: "KingSummon",
    shortTitle: "KingSummon",
    category: "GAME DESIGN & DEVELOPMENT",
    filterCategory: "games",
    // Sources (read-only): E:\Nngtw Studio\Game\King Summon. The Unity project
    // (README, ProjectSettings, Assets/Script), the B.Tech thesis
    // (Project Files/College/Thesis/FinalProject.docx, June 2024) and the
    // public GitHub repo.
    // TODO(Reagan): role. The thesis lists three students (Reagan Sagolsem,
    // Moirangthem Daniel Singh, Barlin Chongtham) without saying who did what.
    // Every commit on GitHub is Reagan's, so "lead developer" is a guess.
    // Who made the character art and the UI?
    meta: { role: "Lead developer · team of 3 (B.Tech)", year: "2024 – 2026", platform: "Android · Unity" },
    updated: "2026-12-28",
    firstVersion: "Thesis version · 2024",
    trailer: KING_SUMMON_3D_TRAILER,
    deepDive: KING_SUMMON_3D,
    // Real 3D game footage from the trailer (0:38 to 0:52).
    gameplayLoop: {
      src: "/media/videos/games/king-summon-3d-loop-v1.mp4",
      poster: "/builds/kingsummon/3d/bandit-closing-in.webp",
      aspect: "16/9",
      caption: "King Summon 3D, test build",
    },
    controls: {
      input: "Touch · floating joystick",
      notes: [
        { label: "Teams", value: "Runners vs Chasers, filled out with AI bots" },
        { label: "Runners", value: "Get the King across the field to the castle" },
        { label: "Chasers", value: "Catch the King before he gets there" },
        { label: "Stamina", value: "10 blocks. A slide costs 3 and each dash costs 2, all on cooldowns" },
        { label: "Fields", value: "3v3, 5v5 and 7v7, plus a Missionary level" },
      ],
    },
    statusBadge: "PROTOTYPE · NOT RELEASED",
    statusType: "dev",
    tags: ["GAME DESIGN", "GAMEPLAY", "UNITY", "C#", "ANDROID", "AI BOTS", "B.TECH PROJECT"],
    summary: "A team chase game for Android, built from a Manipuri street game and now rebuilt in 3D.",
    metaDescription: "KingSummon by Reagan Sagolsem: a team chase game from a Manipuri street game. The 2024 Unity thesis, the 2026 3D rebuild, trailer and design document.",
    description: "A 2D top-down chase game for Android, made in Unity from 'king-shwa', a run-and-chase street game. The Runners have to get their King across an open field to the castle, and the Chasers have to catch him first.",
    longDescription: "KingSummon turns 'king-shwa', a childhood run-and-chase street game, into a 2D top-down game for Android phones. The Runners have to get their King across an open field to the castle, and the Chasers have to catch him first. You play one character and AI bots fill out both teams, on 3v3, 5v5 or 7v7 fields. It began as a three-person B.Tech final-year project at Manipur Technical University, submitted in June 2024. The project was moved to Unity 6 in 2025. There is no public build yet.",
    // Real media only. The old logo (KS/ks_logo.png) and cover
    // (KS/ks_thumbnail.png) are AI-generated, and so are the
    // proj-kingsummon-* v2 slots, so none of them is used here. The source
    // project has no real logo or key art, so the logo slot stays empty.
    // The cover is the KingSummon key art from the Nngtw studio site
    // (games/king-summon/key-art.webp, cropped to 16:9), chosen by Reagan
    // 2026-12-22 over the raw gameplay frame (KS/King Attack.png, still in
    // the gallery below).
    realMediaOnly: true,
    thumbnail: "/builds/kingsummon/key-art-16x9.webp",
    aspectRatio: "16/9",
    // These screenshots were already on the site before this rewrite. No new
    // media was added. Candidates for Reagan to review are listed in the
    // hand-over note (trailers in Project Files/).
    previewImages: [
      projectAssetUrl("KS/Explore.png"),
      projectAssetUrl("KS/HUD Offline Multiplayer.png"),
      projectAssetUrl("KS/In Zone.png"),
      projectAssetUrl("KS/King Attack.png"),
      projectAssetUrl("KS/King Defend.png"),
      projectAssetUrl("KS/Menu.png"),
      projectAssetUrl("KS/Reach Castle.png"),
      projectAssetUrl("KS/Win.png")
    ],
    // Checked 2026-12-09: the repo is public and resolves. No store page,
    // itch.io page or APK exists.
    links: [
      { label: "GitHub Repository", href: "https://github.com/ReaganS369/KingSummon", primary: true }
    ],
    metrics: {
      label: "PROJECT",
      value: "B.TECH FINAL-YEAR PROJECT · 2024"
    },
    whatWeDid: [
      "Turned 'king-shwa', a run-and-chase street game, into a 2D top-down Android game in Unity and C#.",
      "Built the match: Runners escort a King to the castle while Chasers hunt him, on 3v3, 5v5 and 7v7 fields sized to the teams.",
      "Wrote the movement: a floating joystick, plus a slide and left and right dashes that spend a 10-block stamina bar.",
      "Filled both teams with AI bots that wander, then lock on and give chase, so a whole match runs on one phone.",
      "Added a Missionary mode, a minimap and a start zone that shrinks and can't be re-entered once you leave it.",
      "In 2026, rebuilt it as King Summon 3D: a hidden King, fourteen characters, maps made from a seed and a twelve-mission story."
    ],
    // Engine and code from the Unity project. The art and UI tools are the
    // ones the thesis names.
    technologies: ["Unity 6", "C#", "Cinemachine", "Android", "Figma", "Photoshop", "Illustrator", "SketchBook Pro", "Blender"],
    highlights: [
      "Two teams with different goals: the Runners win if the King reaches the castle, the Chasers win if they catch him",
      "When a Runner reaches the castle, the team merges into the King, who switches between attack and shield every 2 seconds",
      "When he lets them go, the Runners drop back in at his position and a new safe zone opens there",
      "The Runners' start zone shrinks over time and works one way, so once you leave it you can't go back",
      "A minimap and a button that switches you to any Runner still alive"
    ],
    // Game page: hero facts, tools and credits. No `cta`: there is no public
    // build, so the hero's one action is the GitHub repo. Unconfirmed rows
    // keep `todo: true` (shown in development only).
    game: {
      platforms: ["Android"],
      tools: [
        { name: "Unity 6 · C#", techniques: ["Top-down movement and stamina skills", "AI bots (wander, then chase)", "Cinemachine camera and minimap"] },
        { name: "Figma", techniques: ["Menus, buttons and HUD"] },
        { name: "Blender → SketchBook Pro → Illustrator → Photoshop", techniques: ["Characters drawn in parts from 3D renders, then rigged in Unity"] },
      ],
      credits: [
        { label: "Engine", value: "Unity 6 (6000.1), first built in an earlier Unity for the 2024 thesis" },
        { label: "Team", value: "Reagan Sagolsem, Moirangthem Daniel Singh, Barlin Chongtham · B.Tech CSE, Manipur Technical University" },
        { label: "Supervision", value: "Dr. Roshni Rajkumari, guide · Mr. Chiranjiv Chingangbam, co-guide" },
        { label: "Project", value: "MTU B.Tech final-year thesis, June 2024" },
        { label: "3D version", value: "Nngtw Studio, 2026. Reagan made the design decisions; Claude, an AI assistant, wrote code, models, sound and tests. Models made in Blender" },
        { label: "Joystick", value: "Joystick Pack (Unity Asset Store)", todo: true },
        { label: "Art", value: "Field backgrounds and castle sprites: made in-house, or from a pack (owner + link)?", todo: true },
        { label: "Music & SFX", value: "None in the project", todo: true },
      ],
    },
    isSelectedWork: true,
    caseStudy: {
      overview: {
        id: "overview",
        label: "01 — Gameplay loop",
        content: {
          sections: [
            {
              title: "From a street game to a phone game",
              body: "KingSummon turns 'king-shwa', a childhood run-and-chase street game, into a 2D top-down game for Android. Two teams share an open field: the Runners start in a safe zone on one side and have to get their King to the castle on the other, and the Chasers spread across the field to stop him."
            },
            {
              title: "Core match flow",
              codeBlock: [
                "MAIN MENU -> PICK MODE (3v3 / 5v5 / 7v7 / MISSIONARY) -> PICK TEAM & ROLE -> COUNTDOWN -> RUNNERS LEAVE THE START ZONE -> CHASERS HUNT -> KING REACHES THE CASTLE (VICTORY) / KING IS CAUGHT (GAME OVER)"
              ]
            }
          ]
        }
      },
      design: {
        id: "design",
        label: "02 — Team rules",
        content: {
          sections: [
            {
              title: "Runners",
              bullets: [
                "Start in a wide safe zone. One of them is the King.",
                "Win when the King reaches the castle. Lose if the King is caught.",
                "A Runner who reaches the castle merges into the King, who then switches between attack and shield every 2 seconds.",
                "When the King releases them, the Runners reappear at his position and a new safe zone opens there.",
                "The start zone shrinks over time, and once you leave it you can't go back in."
              ]
            },
            {
              title: "Chasers",
              bullets: [
                "Spread across the field between the start zone and the castle.",
                "Win by catching the King before he reaches the castle.",
                "Are knocked out if they go into the Runners' start zone."
              ]
            },
            {
              title: "Missionary mode",
              body: "A level-based mode in which the King has to find his castle while his knights protect him."
            }
          ]
        }
      },
      implementation: {
        id: "implementation",
        label: "03 — Built in Unity",
        content: {
          sections: [
            {
              title: "Unity (C#) systems",
              bullets: [
                "Top-down movement on a floating joystick, with characters drawn for eight directions",
                "Stamina bar of 10 blocks that pays for the slide and the left and right dashes, each on its own cooldown",
                "AI bots for both teams: they wander at random, then lock on to a target and chase it for a few seconds",
                "Game manager that counts who is still alive, runs the King's merge and release, and moves the Cinemachine camera between Runners",
                "Shrinking start zone with a one-way wall, a round timer and a minimap camera"
              ]
            }
          ]
        }
      }
    }
  },
  {
    id: "08B",
    discipline: "3d",
    slug: "human-heart",
    title: "Human Heart",
    shortTitle: "Human Heart 3D",
    category: "BAKED PBR · SHAPE-KEY ANIMATION · TOPOLOGY",
    filterCategory: "3d",
    meta: { role: "Modelling, shading & animation", platform: "glTF 2.0 · WebGL" },
    model: {
      lede: "A human heart model originally built for VR, later refined with a full heartbeat animation.",
      specs: [
        { label: "File", value: "human-heart-opt-v2.glb" },
        { label: "Size", value: "0.8 / 1.1 / 2.4 MB by connection" },
        { label: "Geometry", value: "9,416 polys · 9,539 verts" },
        { label: "Textures", value: "2K PBR, WebP (colour, roughness, normal)" },
        { label: "Animation", value: "KeyAction (193 frames)" },
      ],
      workDone: [
        "Organic sculpting and clean topology for real-time anatomical presentation",
        "Two procedural materials (skin and organ) baked to 2K PBR maps",
        "Shape-key heartbeat cycle (Basis → Key 1 / Key 2) exported as KeyAction",
        "glTF 2.0 binary export with embedded textures for WebGL playback",
      ],
      software: ["Blender 5.0", "Cycles GPU Bake", "Three.js", "React Three Fiber"],
      marketplaces: [],
      tools: [
        { name: "Blender 5.0", techniques: ["Sculpt", "Retopology", "Cycles bake", "Shape keys", "glTF export"] },
      ],
      whatWeDid: ["Sculpted & retopologised", "Baked to 2K PBR", "Heartbeat animation", "Exported for the web"],
      summary: [
        "Sculpted with clean real-time topology: 9,416 polys · 9,539 verts",
        "Skin and organ shaders baked to 2K PBR maps (colour, roughness, normal)",
        "193-frame shape-key heartbeat, exported as one looping action",
        "Shipped as quantised glTF 2.0 binaries in three WebP texture tiers (512, 1K and 2K: 0.8, 1.1 and 2.4 MB), picked by connection and device",
      ],
      credits: [
        { label: "Software", value: "Blender 5.0 (Cycles GPU bake)" },
        // Confirmed by Reagan (Dec 2026). He modelled it using a 3D model only
        // as a visual reference — deliberately not named.
        { label: "Model", value: "Modelled by Reagan Sagolsem" },
        { label: "Animation", value: "Heartbeat shape-key animation by Reagan Sagolsem" },
        // The .blend's Heart object uses exactly these two BlenderKit materials.
        {
          label: "Textures",
          value: "Adapted from free BlenderKit materials, modified and baked to 2K PBR",
          links: [
            { label: "BlenderKit, free material library", href: "https://www.blenderkit.com/" },
            { label: "“Relastic Skin V1” by Matteo Tellez", href: "https://www.blenderkit.com/asset-gallery-detail/300061da-0823-46f5-bfe4-a8765a657eb7/" },
            { label: "“Bloody Organ” by Textures Can", href: "https://www.blenderkit.com/asset-gallery-detail/7916ceec-55a4-4fc0-b4b0-b14a2876bd55/" },
          ],
        },
      ],
      tiers: HEART_TIERS,
      poster: {
        avif: "/media/models/human-heart-poster-v1-480.avif 288w, /media/models/human-heart-poster-v1-960.avif 576w",
        webp: "/media/models/human-heart-poster-v1-480.webp 288w, /media/models/human-heart-poster-v1-960.webp 576w",
        src: "/media/models/human-heart-poster-v1-960.webp",
        lqip: "data:image/webp;base64,UklGRpoBAABXRUJQVlA4WAoAAAAQAAAAFwAAJwAAQUxQSMEAAAARb6CgbRs2VAL7fxER8O4WX6rXZUCxbWt5c8ORWbEMktHjADIBUr8KFhVJZuZWV9UyqoArt2803/e+4gAi+j8B+EdjWkBh8vxExy31Pk3c0eiLlTvVnh3civYc4lYLjwrrSluFx1raLjubeiXa1wneTxINQpWkQeFINibcKT0q3cv6JgDHMqoDKDJkAvDKOAAsMWMAikxfB2QYMgC2DmME4HuQ9PUAEPsQLnUC2p9ENA/5wAdRiUF8o+vgAK9e5U8CAFZQOCCyAAAAMAQAnQEqGAAoAD7RWqVMKCUjoiqsAQAaCWwAyiE7grEAko4bWApRzSyAAP7iH8SfaWrQQuAFJ4KQvJWXJ7kB5vhRojrNzK8oQ/cgmcMJEP9vxf//WDJa19l0bn15ZqxR0pm+yWEjzfsBJxA249KbmGU2pslH+zMjnxuU6yumvUlVsDm+Lxsrq/eZRs0/6c1L+///9D7kLvsXk5XUh8JvVrYedqF6X/70sf4Wa+2XaJSMAA==",
        width: 576,
        height: 960,
      },
    },
    statusBadge: "INTERACTIVE",
    statusType: "live",
    tags: ["3D MODEL", "BLENDER 5.0", "PBR BAKING", "SHAPE KEYS", "GLTF"],
    description: "A human heart model originally built for VR, later refined with a full heartbeat animation.",
    metaDescription: "A real-time 3D human heart by Reagan Sagolsem: sculpted in Blender, baked to 2K PBR maps, with a 193-frame heartbeat animation you can view live in WebGL.",
    longDescription: "Sculpted and shaded in Blender 5.0 with dual procedural materials baked down to 2K PBR maps (BaseColor, Roughness, Normal) and a looping 193-frame shape-key heartbeat.",
    // Real Blender wireframe render. The AI-styled proj-human-heart-* covers
    // are retired for this build (realMediaOnly).
    thumbnail: HEART_MODEL_THUMB_URL,
    modelUrl: HEART_MODEL_URL,
    realMediaOnly: true,
    // Marketplace listings go here once they have real listing URLs.
    links: [],
    metrics: {
      label: "SPEC",
      value: "9,416 POLYS · 2K PBR · FROM 0.8 MB"
    },
    technologies: ["Blender 5.0", "Cycles GPU Bake", "Shape Keys", "glTF 2.0", "Three.js", "React Three Fiber"],
    highlights: [
      "Organic sculpting & clean topology (9,416 polys / 9,539 verts)",
      "Dual procedural shaders baked to 2048×2048 BaseColor, Roughness, and Normal maps",
      "193-frame KeyAction heartbeat shape-key animation exported for WebGL"
    ],
    caseStudy: {
      overview: {
        id: "overview",
        label: "01 — Model overview",
        content: {
          sections: [
            {
              title: "A real-time animated anatomical asset",
              body: "Built in Blender 5.0 and baked on Cycles GPU so the procedural surface detail transfers cleanly into any WebGL, Unreal Engine, Unity, or 3D marketplace viewer."
            }
          ]
        }
      },
      design: {
        id: "design",
        label: "02 — Materials and baking",
        content: {
          sections: [
            {
              title: "Procedural-to-PBR pipeline",
              bullets: [
                "Adapted two free BlenderKit materials (Relastic Skin V1, Bloody Organ) as the starting point, then reworked them across 9,416 faces",
                "Baked Diffuse Color, Roughness, and Normal maps at 2048×2048 onto a shared automap UV layout",
                "Re-encoded the maps as WebP in three tiers (512, 1K, 2K): each visitor gets the one their connection and device suit, and a faster connection later swaps sharper maps in place"
              ]
            }
          ]
        }
      },
      implementation: {
        id: "implementation",
        label: "03 — Animation and export",
        content: {
          sections: [
            {
              title: "Shape-key heartbeat",
              bullets: [
                "Keyframed Basis → Key 1 / Key 2 shape-key morphs across frames 1–193 (KeyAction)",
                "Exported as glTF 2.0 Binary (.glb) with morph targets and normals intact",
                "Interactive WebGL viewer supports drag-to-rotate and double-tap lens zoom"
              ]
            }
          ]
        }
      }
    }
  },
  {
    id: "03",
    discipline: "app",
    slug: "sanaease",
    title: "SanaEase",
    shortTitle: "SanaEase",
    category: "LOCAL COMMERCE & LOYALTY",
    filterCategory: "products",
    // Copy from the SanaEase repo (docs/architecture, workflows, rewards,
    // roadmap, v2/PROGRESS, apps/web/package.json), the 2023 pitch deck and
    // the 2025 sample video, Dec 2026. The live site runs `main`; the v2
    // branch (Dec 2026) is finished but not deployed yet.
    meta: { role: "Concept, product design & full-stack development", year: "2023 – 2026", platform: "Mobile-first web app · native apps planned" },
    statusBadge: "LIVE · V2 READY",
    statusType: "live",
    tags: ["LOCAL COMMERCE", "LOYALTY", "PRODUCT", "UX/UI", "NEXT.JS", "SUPABASE"],
    logo: "/builds/sanaease/brand/app-icon.webp",
    summary: "Neighbourhood shops reward their regulars with cashback coins.",
    description: "A local commerce and loyalty platform, starting in Manipur. Customers find nearby shops or connect to one by scanning its QR code, order ahead and pay in the shop, and earn Sana Coins cashback under the shop's own reward rules. Sellers run their shop, orders, offers and rewards from the same app.",
    longDescription: "Local shops find it hard to keep customers coming back: they have no simple way to reward loyal buyers, advertise nearby or see who their customers are. Customers, in turn, can't easily find what the shops around them sell or keep track of offers. SanaEase gives each shop a page, a QR code and a cashback scheme it controls. Customers order ahead and pay in person, and when the seller completes the order the shop's reward wallet pays them Sana Coins automatically. There is no payment or delivery inside the app: it works the way neighbourhood shopping already does.",
    thumbnail: projectAssetUrl("SE/se_thumbnail.png"),
    aspectRatio: "9/16",
    previewImages: [
      projectAssetUrl("SE/Find Shops with Location.jpeg"),
      projectAssetUrl("SE/Find Shops.jpeg"),
      projectAssetUrl("SE/Find shop with Scanner 1.jpeg"),
      projectAssetUrl("SE/Find shop with Scanner 2.jpeg"),
      projectAssetUrl("SE/Complete the order to gain trust.jpeg"),
      projectAssetUrl("SE/Place orders for your Customers.jpeg"),
      projectAssetUrl("SE/Push notification Updates.jpeg"),
      projectAssetUrl("SE/Share your shop to Customers.jpeg")
    ],
    links: [
      { label: "Live Platform", href: "https://sanaease.nngtw.com/", primary: true },
      { label: "Figma System", href: "https://www.figma.com/design/6pw8m92s2S9UDcCPZ4GE1O/SanaEase-All?node-id=0-1" }
    ],
    metrics: {
      label: "STATUS",
      value: "LIVE WEB APP · V2 READY TO DEPLOY"
    },
    whatWeDid: [
      "Took SanaEase from a 2023 concept (pitch deck, Figma screens, a clickable mobile prototype) to a working product with customer, seller and admin sides.",
      "Designed the order flow around how local shops already work: the customer requests, the seller approves or edits, the customer collects and pays in person, and unanswered orders expire.",
      "Built Sana Coins: each shop sets its own cashback rules and pays from a prepaid reward wallet, and coins move in the same database transaction that completes the order, so a reward can never be paid twice.",
      "Built shop QR codes, location-based shop discovery, live chat and notifications, and an admin console for shop approval, wallet recharges, moderation and an audit log.",
      "Hardened it as v2 (Dec 2026): real admin accounts instead of a shared password, a role check on every admin page, validated and rate-limited APIs, security headers and 201 unit tests.",
    ],
    technologies: [
      "Next.js 16",
      "React 19",
      "TypeScript",
      "Tailwind CSS v4",
      "Supabase · Auth, Realtime, Storage",
      "PostgreSQL · Prisma 7",
      "Zod",
      "MapLibre · Leaflet · OpenStreetMap",
      "Resend",
      "Vitest"
    ],
    highlights: [
      "Find shops nearby: search by shop or category, sort by Near me, or scan a shop's QR code to connect to it and see its offers.",
      "Order ahead, pay in the shop: the seller approves, edits or rejects each request, the customer accepts any changes, and the order is collected and paid for in person.",
      "Sana Coins cashback (₹10 = 100 coins): each shop sets percentage or fixed-coin rules with a minimum spend, cap and dates, and the coins arrive when the order is completed.",
      "Shop promotions: percentage off, flat off or bonus cashback, priced on the server and locked into each order line.",
      "Live chat and notifications between customer and seller, plus an admin console for approvals, wallet recharges, moderation and audits."
    ],
    isSelectedWork: true,
    caseStudy: {
      overview: {
        id: "overview",
        label: "01 — The idea",
        content: {
          sections: [
            {
              title: "Showcase. Save. Connect.",
              body: "SanaEase connects neighbourhood shops with the people who shop there. Sellers showcase their products, attract customers and reward them; customers find what is sold nearby, compare offers and save over time. It starts in Manipur and is built to grow to other states."
            },
            {
              title: "Who it is for",
              gridItems: [
                { title: "Customers", description: "Find nearby shops, order ahead, and earn cashback from the shops they already visit." },
                { title: "Shop owners", description: "A shop page, a QR code, orders, promotions and a loyalty scheme, without building their own." },
                { title: "The platform team", description: "Approves shops, records wallet recharges, moderates and audits from one admin console." }
              ]
            }
          ]
        }
      },
      design: {
        id: "design",
        label: "02 — How it works",
        content: {
          sections: [
            {
              title: "Customer order",
              codeBlock: [
                "FIND SHOP (NEARBY / QR) -> ORDER -> SELLER APPROVES OR EDITS -> PICK UP & PAY IN SHOP -> COMPLETED -> SANA COINS"
              ]
            },
            {
              title: "Seller setup",
              codeBlock: [
                "REGISTER -> CREATE SHOP -> ADMIN APPROVES -> ADD PRODUCTS -> SET REWARD RULES -> WALLET RECHARGED -> TAKE ORDERS"
              ]
            },
            {
              title: "Reward rules",
              bullets: [
                "Rewards come only from the shop's own reward wallet, under the rules the shop set. Every shop starts with a visible 1% default it can edit.",
                "Coins can't be withdrawn or spent on products; prices and orders stay in rupees.",
                "If the wallet runs short, the reward waits as pending and is paid automatically on the next recharge. The seller is warned when the wallet runs low."
              ]
            }
          ]
        }
      },
      implementation: {
        id: "implementation",
        label: "03 — How it is built",
        content: {
          sections: [
            {
              title: "One app, four roles",
              bullets: [
                "One Next.js 16 App Router app serves customers, sellers, admins and a QA portal, with one database and one design system.",
                "Every API route goes through one wrapper: origin check, role check, Zod validation, Postgres-backed rate limits and one error shape.",
                "Business rules and every database call live in services; money-moving steps are single transactions with compare-and-set status changes and database-enforced idempotency.",
                "Supabase Realtime drives chat and notifications under row-level security; uploads go only through server-signed URLs."
              ]
            },
            {
              title: "Next on the roadmap",
              bullets: [
                "Deploy v2 in place of the current live version.",
                "Android and iOS apps, seller analytics, and later referrals, digital coupons and partner rewards."
              ]
            }
          ]
        }
      }
    }
  },
  {
    id: "05",
    discipline: "app",
    slug: "richingness",
    title: "Richingness",
    shortTitle: "Richingness",
    category: "FINTECH & PERSONAL FINANCE",
    filterCategory: "products",
    // Copy from the Richingness repo (CLAUDE.md, docs/ARCHITECTURE, ROADMAP,
    // DECISIONS, brand blueprint) and the running app, Dec 2026.
    meta: { role: "Solo build · brand, product design & full-stack development", year: "2026", platform: "Mobile-first web app · installable PWA" },
    statusBadge: "IN DEVELOPMENT · LIVE BETA",
    statusType: "dev",
    tags: ["FINTECH", "BUDGETING", "LOCAL-FIRST", "PWA"],
    logo: "/builds/richingness/brand/app-icon.webp",
    summary: "Envelope budgeting that gives every rupee a purpose, with a safety net.",
    description: "A mobile-first, local-first budgeting app. Income is split across your categories the moment it lands, every spend comes out of one, and when a category runs short, Smart Recovery lets it borrow from another and pay it back on payday. It works offline with no account, and syncs only if you choose to.",
    longDescription: "Most money apps log spending after the money has gone and flash red the moment life goes off-plan. Richingness is built the other way round: give every rupee a job when income arrives (Split), spend from those jobs (Spend), and keep what is left working (Save). When a category overspends, nothing breaks. You cover it from another category, either as a repayable internal loan (repaid automatically on payday, when there is money spare, or by hand) or as a one-off move. Everything lives on your device first, so it works offline as a guest; signing in later moves it all to your account and keeps your devices in sync.",
    whatWeDid: [
      "Built the brand from scratch: the name, the R mark and wordmark, the olive-and-orange palette on brand black, and the type system (Parkinsans, Red Hat Text, Prompt).",
      "Designed the mobile-first flows: welcome, a 4-step guided setup, home, budget, Smart Recovery, bills, borrowed and history, each with empty, loading and error states.",
      "Engineered a local-first TypeScript monorepo, with the budgeting, borrowing, bill-schedule and ledger logic in pure, unit-tested modules separate from the UI.",
      "Wrote the sync layer: an outbox with hybrid logical clocks over IndexedDB, merged into Supabase Postgres under row-level security, with a guest-to-account upgrade that loses nothing.",
      "Shipped the admin console and the privacy controls. Every admin action is an audited database function, and nobody can see a user's money unless that user allows it.",
    ],
    links: [
      { label: "Website", href: "https://richingness.nngtw.com/", primary: true },
      { label: "GitHub", href: "https://github.com/ReaganS369/richingness" }
    ],
    liveCapture: {
      desktop: "/builds/richingness/live-desktop.webp",
      phone: "/builds/richingness/live-phone.webp",
      captured: "2026-12-09",
    },
    metrics: {
      label: "STATUS",
      value: "LIVE BETA · WEB + PWA"
    },
    technologies: [
      "Next.js 15",
      "React 18",
      "TypeScript",
      "Tailwind CSS v4",
      "Zustand",
      "Dexie · IndexedDB",
      "Supabase · Postgres, Auth, RLS",
      "Turborepo · pnpm",
      "Vitest"
    ],
    highlights: [
      "Envelope budgeting: income is split across your categories by share (50/30/20 or one of four other templates), every spend comes out of a category, and Home shows what is left in each.",
      "Smart Recovery: when a category overspends, cover it from one with money spare. Make it a repayable borrow (paid back automatically, when there is money spare, or by hand) or a one-off move.",
      "Bills, EMIs and subscriptions with due dates and alerts, plus a history built on an append-only ledger: mistakes are reversed with a compensating entry, never erased.",
      "Local-first: works offline as a guest with no account, installs as a PWA, and syncs across devices once you sign in. An admin console never sees anyone's money unless they allow it."
    ],
    caseStudy: {
      overview: {
        id: "overview",
        label: "01 — The idea",
        content: {
          sections: [
            {
              title: "Give every rupee a purpose",
              body: "Richingness is an active budget, not a rear-view mirror. Instead of logging spending after the money has gone, it assigns every rupee a job the moment income lands, and treats running short as something to recover from, not a failure. The interface keeps the mechanics (nested envelopes, double-entry ledger, internal borrowing) out of sight and speaks in everyday actions: Split, Spend, Save."
            },
            {
              title: "Who it is for",
              gridItems: [
                { title: "Everyday earners", description: "One unexpected bill shouldn't wreck the month. Smart Recovery rebalances in a couple of taps." },
                { title: "Intentional budgeters", description: "Flat expense lists don't match how people think about money. Categories nest (Needs → Food → Groceries) and split by share." },
                { title: "People juggling tools", description: "Bank, cash, cards and wallets live in one place, with one picture of balances and cash flow." },
                { title: "Freelancers", description: "Variable income fits too: templates for operating costs, a tax buffer and owner pay, and the split is applied when each payment lands." }
              ]
            }
          ]
        }
      },
      design: {
        id: "design",
        label: "02 — How it works",
        content: {
          sections: [
            {
              title: "One loop on every screen",
              codeBlock: [
                "INCOME -> SPLIT INTO CATEGORIES -> SPEND FROM A CATEGORY -> RUN SHORT? BORROW OR MOVE -> REPAY ON PAYDAY -> SAVE"
              ]
            },
            {
              title: "Smart recovery and internal borrowing",
              bullets: [
                "An overspent category gets a one-tap Fix. The sheet lists categories with money spare, with their priority.",
                "Repayable borrows choose a plan. Automatic is repaid from the next income before anything else. Flexible is repaid at the start of a month if the borrower has money spare. Manual waits for Repay now.",
                "One-off moves never create a debt. The Borrowed screen shows only what is really owed, with progress and history."
              ]
            },
            {
              title: "Calm, mobile-first design",
              bullets: [
                "Dark-first surfaces in brand black, olive green for actions and positive money, and orange for what is due or owed.",
                "Three tabs on the phone (History · Home · Settings); desktop gets a sidebar with the same screens.",
                "Deep links for every screen, a 4-step guided setup that spotlights the real controls, and sheets that stay usable with the keyboard open."
              ]
            }
          ]
        }
      },
      implementation: {
        id: "implementation",
        label: "03 — How it is built",
        content: {
          sections: [
            {
              title: "Local-first architecture",
              codeBlock: [
                "UI (Next.js) -> Zustand store -> domain modules (budget, finance, goals, reports)",
                "-> IndexedDB via Dexie + sync outbox -> sync engine (HLC, last-writer-wins, delete-wins)",
                "-> Supabase Postgres (row-level security, append-only ledger trigger)"
              ]
            },
            {
              title: "Rules the code keeps",
              bullets: [
                "Money is integer paise (bigint) in storage, sync and logic, never floats; it is formatted only for display.",
                "The ledger is append-only. A correction is a compensating entry, and a database trigger enforces this on the server too.",
                "Business logic lives in pure, tested modules; the UI only calls them.",
                "Guest mode works with no server at all. Signing in re-keys local data to the account and uploads a full snapshot.",
                "There is no service-role key in the browser. Admin rights come from Postgres (RLS and audited SECURITY DEFINER functions) plus a server-side route gate."
              ]
            },
            {
              title: "Next on the roadmap",
              bullets: [
                "Cleared vs pending balances with a reconcile flow, and a dedicated envelope detail screen.",
                "Realtime sync instead of the 15-second poll, and end-to-end tests for onboarding, spending, recovery and sync.",
                "Later: a native mobile app, CSV and SMS/UPI capture, investments, and smarter alerts."
              ]
            }
          ]
        }
      }
    }
  }
];

/* =========================================================================
   2. OTHER STANDALONE BUILDS & TOOLS (LIBRARY GRID ON /builds)
   From Apply Laser Focus Master Archive
========================================================================= */

export const OTHER_PROJECTS: ProjectItem[] = [
  HOUDONG_KANGJEI,
  {
    id: "04",
    discipline: "game",
    slug: "arithmetic-destination",
    title: "Arithmetic Destination",
    shortTitle: "Arithmetic Dest.",
    category: "MOBILE GAMEPLAY & MATH PUZZLE",
    filterCategory: "games",
    // Role: Reagan was the team's programmer on the 2023 university build
    // (per the project report). The 2025-26 rework (Unity 6, skins) is
    // assumed solo — Reagan to confirm.
    meta: { role: "Programmer (team of 4), lead on the new version", year: "2023 – 2026", platform: "Android" },
    updated: "2026-12-28",
    firstVersion: "First version · 2023",
    trailer: ARITHMETIC_TRAILER,
    deepDive: ARITHMETIC_DESTINATION_NEW,
    // Real gameplay of the new version, from its upright trailer. No sound.
    gameplayLoop: {
      src: "/media/videos/games/arithmetic-destination-loop-v1.mp4",
      poster: "/builds/arithmetic-destination/v1/type-a-sum.webp",
      aspect: "9/16",
      caption: "New version, in testing",
    },
    aspectRatio: "9/16",
    build: {
      platform: "Android (APK)",
      href: projectAssetUrl("AD/AD1.apk"),
      size: "41.2 MB",
    },
    controls: {
      input: "Touch · on-screen calculator",
      notes: [
        { label: "Move", value: "Type a sum; the answer is how many tiles you move" },
        { label: "Direction", value: "Positive goes right or up, negative left or down; press = on an empty sum to switch axis" },
        { label: "Goal", value: "Reach the portal before the 60-second timer runs out" },
        { label: "Levels", value: "11 in the current build" },
      ],
    },
    statusBadge: "PLAYABLE PROTOTYPE",
    statusType: "playable",
    tags: ["GAMEPLAY", "PUZZLE", "EDUCATIONAL", "MOBILE", "UNITY", "C#", "ANDROID"],
    summary: "A maths puzzle game for Android: the answer to your sum is how far you move.",
    metaDescription: "Arithmetic Destination by Reagan Sagolsem: a maths puzzle where every move is a sum. The 2023 APK, the new version, trailer and design document.",
    description: "A 2D tile puzzle game for Android. You guide a small character across a grid to a portal, but there is no joystick: you type a sum on a calculator keypad and the answer is how many tiles you move. Walls and water block the way, traps end the run, and every level runs against a 60-second timer.",
    longDescription: "Arithmetic Destination started in March 2023 as a four-person Software Engineering mini project at Manipur Technical University, made to help players practise basic arithmetic and quick thinking. You guide a small character across a grid to a portal, but there is no joystick: you type a sum on a calculator keypad and the answer is how many tiles you move. Walls and water block the way, traps end the run, and every level runs against a 60-second timer. The project was later moved to Unity 6 and given character skins and a clearer warning when a move would leave the board.",
    // Real art only: the 2023 hand-drawn character is the mark (the 2023
    // title art, brand/title-2023.webp, is unreadable at 56px). The old cover
    // and logo (AD/ad_thumbnail.png, AD/ad_logo.png) and the
    // proj-arithmetic-destination-* v2 slots are AI-generated: not used here.
    logo: "/builds/arithmetic-destination/brand/character-icon-2023.webp",
    realMediaOnly: true,
    // The game's own key art (its heroes, traps and portal), Dec 2026.
    thumbnail: "/builds/arithmetic-destination/v1/key-art-16x9.webp",
    previewImages: [
      projectAssetUrl("AD/HUD.png"),
      projectAssetUrl("AD/Menu.png"),
      projectAssetUrl("AD/Death.png"),
      projectAssetUrl("AD/Death 2.png"),
      projectAssetUrl("AD/Win.png")
    ],
    links: [
      { label: "GitHub Repository", href: "https://github.com/ReaganS369/Arithmetic-Destination", primary: true },
      { label: "Download APK", href: projectAssetUrl("AD/AD1.apk"), download: true }
    ],
    metrics: {
      label: "STATUS",
      value: "11 PLAYABLE LEVELS · ANDROID APK"
    },
    whatWeDid: [
      "Programmed the game in Unity and C#: the calculator input, tile movement, traps, timer and menus.",
      "Turned each answer into a move: the result is rounded up and checked against walls and water before the character steps.",
      "Showed how many free tiles lie in each direction, and lit the = key red when a move would go off the board.",
      "Built 11 timed levels with the team's two level designers, shipped as an Android APK.",
      "Later moved the project to Unity 6 and added five character skins.",
      "In 2026, rebuilt it: levels made by tested rules, ten worlds, twenty heroes, a tutorial and stars. The new version is in testing."
    ],
    technologies: ["Unity", "C#", "Unity Tilemap", "TextMesh Pro", "Android", "Photoshop", "SketchBook Pro"],
    highlights: [
      "Calculator movement: add, subtract, multiply or divide numbers up to four digits; the answer, rounded up, is your step count",
      "Two axes: positive answers move right or up, negative ones left or down, and an empty = switches between X and Y",
      "Live tile counters show how far you can go in each direction before a wall or water",
      "Spike and electric traps end the run the moment the character steps on them, even mid-move",
      "60-second timer per level that starts blinking in the last five seconds"
    ],
    // Game page. The team and asset credits come from caseStudy.design
    // ("Team & credits") and the 2023 project report. Fonts and the SFX
    // source are not checked yet, so they stay `todo`.
    game: {
      cta: { kind: "download", href: projectAssetUrl("AD/AD1.apk"), label: "Download APK · 41.2 MB", note: "The first version, with 11 levels. The new version is still in testing." },
      platforms: ["Android"],
      tools: [
        { name: "Unity · C#", techniques: ["Calculator input and tile movement", "Tilemap board", "Traps, timer and menus", "TextMesh Pro"] },
        { name: "SketchBook Pro", techniques: ["Characters and animation"] },
        { name: "Photoshop", techniques: ["UI and art"] },
      ],
      credits: [
        { label: "Engine", value: "Unity, later moved to Unity 6" },
        { label: "Team", value: "Cypher Augmentors: Reagan Sagolsem (programming), Barlin Chongtham and Meinam Ashaad (level design), Moirangthem Daniel Singh (user interface)" },
        { label: "Project", value: "B.Tech CSE Software Engineering mini project, Manipur Technical University, March 2023" },
        { label: "Art & assets", value: "Characters and animation drawn in Sketchbook; UI and art made in Photoshop" },
        { label: "New version", value: "Nngtw Studio, 2026. Made in Unity 6; the board art, sounds, tutorial and level maker were made in code with Claude, an AI assistant, from Reagan’s decisions and reviews" },
        { label: "Fonts", value: "Black Ops One, Chango, Lilita One and Plaster (Google Fonts), Cascadia Code (Microsoft)", todo: true },
        { label: "Music & SFX", value: "Source not known yet", todo: true },
      ],
    },
    caseStudy: {
      overview: {
        id: "overview",
        label: "01 — The game",
        content: {
          sections: [
            {
              title: "Maths as the controller",
              body: "You guide a small character across a 10×10 grid to a portal. There is no joystick: you type a sum on a calculator keypad and the answer is how many tiles you move. The aim, in the team's own words, was to help players improve basic arithmetic and think fast."
            },
            {
              title: "Who it's for",
              body: "Anyone practising mental arithmetic. It runs on Android phones and is played in portrait with touch."
            }
          ]
        }
      },
      design: {
        id: "design",
        label: "02 — Team and credits",
        content: {
          sections: [
            {
              title: "Team: Cypher Augmentors (2023)",
              bullets: [
                "Reagan Sagolsem: programming",
                "Barlin Chongtham and Meinam Ashaad: level design",
                "Moirangthem Daniel Singh: user interface",
                "Made as a B.Tech CSE Software Engineering mini project at Manipur Technical University, March 2023"
              ]
            },
            {
              title: "Assets",
              bullets: [
                "Characters and animation drawn in Sketchbook; UI and art made in Photoshop",
                "Fonts: Black Ops One, Chango, Lilita One and Plaster (Google Fonts), Cascadia Code (Microsoft)"
              ]
            }
          ]
        }
      },
      implementation: {
        id: "implementation",
        label: "03 — How it works",
        content: {
          sections: [
            {
              title: "Unity & C#",
              bullets: [
                "Unity Tilemap board; each move is checked tile by tile for walls, water, traps and the portal",
                "Calculator state for two operands and one operator, with a live preview of the result",
                "Separate scenes for the menu, settings and each level, with pause, game-over and level-complete screens",
                "Skin selection carried between scenes, with a simple procedural idle, hop and death animation for skins"
              ]
            }
          ]
        }
      }
    }
  },
  {
    id: "01",
    discipline: "app",
    slug: "aeimate",
    title: "AeiMate",
    shortTitle: "AeiMate",
    category: "AI & LIFE OPERATING SYSTEM",
    filterCategory: "products",
    // Copy from the AeiMate repo (PROJECT_IDENTITY, docs/00_Foundation,
    // PRD, AI_Worker_Architecture, Implementation_Roadmap, package files,
    // Prisma schema and the specialist seed), Dec 2026.
    meta: { role: "Solo build · product direction, architecture & full-stack development (AI-assisted)", year: "2026", platform: "Web app" },
    statusBadge: "IN DEVELOPMENT · EARLY PROTOTYPE",
    statusType: "dev",
    tags: ["AI", "PRODUCTIVITY", "LIFE OS", "MONOREPO"],
    logo: "/builds/aeimate/brand/app-icon.webp",
    // A real screen of the app (the gold logo render is AI-made).
    thumbnail: projectAssetUrl("AM/Plan Table.png"),
    aspectRatio: "16/10",
    summary: "An AI life OS that ties each day's routines to your long-term goals.",
    description: "An AI-powered Life Operating System, in early development. Routines build a Today view of your day, projects sit inside organisations, and an AI assistant runs on a seven-worker pipeline that sends each request to the right specialist and model. The v1.0 architecture is frozen and documented; the first modules are running.",
    longDescription: "Productivity tools are fragmented, need constant upkeep, and punish you when the day goes sideways. AI assistants answer questions but know nothing about your life or your goals. AeiMate is designed the other way round: one system for tasks, routines, projects and goals, with an AI that acts as a coach rather than a chatbot. It explains its important decisions, adapts instead of punishing a missed day, and leaves the user in control. The product was fully specified before code began. The first modules (Today, Routines, Projects and the AI Control Center) are being built on that frozen architecture.",
    whatWeDid: [
      "Specified the product before writing code: 113 documents on identity, principles, personas, AI behaviour, privacy and system design, ending in a frozen v1.0 architecture (ADR-0001).",
      "Set up a Turborepo + pnpm monorepo: a Next.js 15 app on nine shared packages (auth, config, database, server, storage, AI, UI, types, utils), with Zod-validated env vars and typed server actions.",
      "Built the first user modules: Supabase sign-in, a Today dashboard generated from routines, a Routines planner, organisations and projects, and an AI assistant chat.",
      "Designed the AI Control Center: providers and models, a seven-worker pipeline with priority and fallback routing, 124 domain specialists in 10 groups, versioned prompts, and a test centre that shows every stage's model, prompt, time and output.",
      "Wrote adapters for ten AI providers (Groq, Cerebras, Google, Mistral, Cohere, OpenRouter, Cloudflare Workers AI, Hugging Face, SambaNova and any OpenAI-compatible API) and an admin console with users, audit log, feature flags and maintenance mode.",
    ],
    links: [
      { label: "Website", href: "https://aeimate.nngtw.com/", primary: true }
    ],
    metrics: {
      label: "AI ARCHITECTURE",
      value: "7 WORKERS · 124 SPECIALISTS · 10 PROVIDERS"
    },
    technologies: [
      "Next.js 15",
      "React 19",
      "TypeScript",
      "Tailwind CSS v4",
      "Supabase · Postgres, Auth, Storage",
      "Prisma",
      "Zod",
      "Turborepo · pnpm",
      "10 AI provider adapters"
    ],
    highlights: [
      "Today, built from routines: repeating blocks (start time, duration, repeat days) become a time strip of the day, with the current block in focus and active projects beside it.",
      "A coach, not a chatbot: the AI is meant to guide action through goals, schedules and context, explain its important decisions, and adapt rather than punish a missed day.",
      "Seven-worker pipeline: an Orchestrator picks which workers a request needs (Specialist, Planner, Reviewer, Structured Output, Memory), and a single Response worker replies.",
      "124 specialists with their own routing: domain experts from Finance to Game Development, each with an assigned worker, a weighted chain of providers and models, and versioned prompts."
    ],
    isSelectedWork: true,
    caseStudy: {
      overview: {
        id: "overview",
        label: "01 — The idea",
        content: {
          sections: [
            {
              title: "Turn intention into action",
              body: "The mission is to align daily actions with long-term aspirations. Most tools treat a task as an isolated item, and most AI treats a question as an isolated chat. AeiMate connects the two: the day's routines and tasks ladder up to projects and goals, and the AI uses that context to suggest what to do next, not just to answer."
            },
            {
              title: "Who it is for",
              gridItems: [
                { title: "Knowledge workers", description: "Complex projects, constant learning and competing priorities, in one place instead of a stack of apps." },
                { title: "Ambitious creators", description: "Plenty of ideas, too little follow-through. The system helps bridge ideation and execution." },
                { title: "Systems thinkers", description: "People who love organisation but are tired of maintaining the system itself." },
                { title: "Growth seekers", description: "Building habits without rigid streaks: consistency is rewarded, and a lapse is never punished." }
              ]
            }
          ]
        }
      },
      design: {
        id: "design",
        label: "02 — How it works",
        content: {
          sections: [
            {
              title: "Principles the product keeps",
              bullets: [
                "The user always stays in control, and the AI explains important decisions.",
                "Privacy before convenience, and the user owns their memories.",
                "The AI never manipulates and adapts instead of punishing.",
                "Clarity over clutter: surface only what matters right now."
              ]
            },
            {
              title: "The planned loop",
              codeBlock: [
                "VISION -> GOAL -> MISSION -> MILESTONE -> QUEST -> TASK",
                "OBSERVE -> UNDERSTAND -> REASON -> PLAN -> GUIDE -> REFLECT -> LEARN"
              ]
            },
            {
              title: "What runs today",
              bullets: [
                "Today: routines become a time strip, a focus panel for the current block, today's pulse and active projects.",
                "Routines: name, start time, duration, category and repeat days, with a daily schedule view.",
                "Organisations and projects, profile, settings and notifications.",
                "An AI assistant chat with prompt templates and history (still a prototype)."
              ]
            }
          ]
        }
      },
      implementation: {
        id: "implementation",
        label: "03 — How it is built",
        content: {
          sections: [
            {
              title: "Seven-worker AI pipeline",
              body: "Not every request passes through every worker: the Orchestrator decides which ones it needs. Each worker has a primary, secondary and fallback model, chosen for speed or for reasoning quality.",
              codeBlock: [
                "01 [Orchestrator]      -> intent detection and routing (fast, high-volume models)",
                "02 [Specialist]        -> one of 124 domain experts, each with its own model chain",
                "03 [Planner]           -> schedules, roadmaps and project plans (long context)",
                "04 [Reviewer]          -> verification and hallucination checks (strongest reasoning)",
                "05 [Structured Output] -> validated JSON the UI can render",
                "06 [Memory]            -> preferences and context, summarised and recalled",
                "07 [Response]          -> the single user-facing reply"
              ]
            },
            {
              title: "Monorepo",
              codeBlock: [
                "apps/web (Next.js 15, App Router) -> @aeimate/server (typed actions, permissions, audit)",
                "-> @aeimate/database (Prisma -> Supabase Postgres) · @aeimate/auth (Supabase SSR)",
                "-> @aeimate/ai (provider adapters) · @aeimate/storage · @aeimate/ui (Tailwind v4)"
              ]
            },
            {
              title: "Next on the roadmap",
              bullets: [
                "Context Engine and Memory Vault: time, device and calendar signals; stated facts and preferences.",
                "The Mission System: goals broken into quests, evidence, and XP and levels.",
                "The AI Coach loop at suggest-only autonomy, then the Focus Engine with an interruption budget.",
                "Later: a Life Timeline, daily, weekly and monthly reviews, and cross-device sync."
              ]
            }
          ]
        }
      }
    }
  },
  {
    id: "06",
    discipline: "app",
    slug: "nngtest",
    title: "NngTest",
    shortTitle: "NngTest",
    category: "MOBILE UTILITY & TESTING",
    filterCategory: "products",
    meta: { role: "Design & development", platform: "Android" },
    statusBadge: "READY TO TEST (~90% COMPLETE)",
    statusType: "dev",
    tags: ["UTILITY", "MOBILE TESTING", "DEVELOPER TOOLS", "ANDROID"],
    summary: "Test a website's desktop and tablet layouts from an Android phone.",
    description: "An Android app for testing websites away from the desk: open a site at desktop or tablet widths on the phone, with preset viewports, a custom user agent and orientation lock.",
    links: [
      { label: "Download APK", href: projectAssetUrl("NT/NngTest.apk"), primary: true, download: true }
    ],
    metrics: {
      label: "PROGRESS",
      value: "~90% COMPLETE · READY TO TEST"
    },
    technologies: ["Android SDK", "Java / Kotlin", "Chromium WebView"],
    highlights: [
      "Desktop viewport simulation directly on physical mobile devices",
      "Custom user-agent emulation for responsive QA testing",
      "Downloadable Android APK available"
    ],
    caseStudy: {
      overview: {
        id: "overview",
        label: "01 — The idea",
        content: {
          sections: [
            {
              title: "Responsive testing on the go",
              body: "Checking a responsive site usually means a desktop browser. NngTest puts that check on the phone: a site opens at a chosen desktop or tablet width, so layout problems can be caught away from the desk."
            }
          ]
        }
      },
      design: {
        id: "design",
        label: "02 — Features",
        content: {
          sections: [
            {
              title: "Testing tools",
              bullets: [
                "Preset viewport resolutions (1920x1080, 1440x900, 1280x720, Tablet)",
                "Hardware orientation lock and touch event debugging"
              ]
            }
          ]
        }
      },
      implementation: {
        id: "implementation",
        label: "03 — How it is built",
        content: {
          sections: [
            {
              title: "Custom WebView stack",
              bullets: [
                "A WebView with the page's viewport meta tag overridden on load, so the site lays out at the chosen width",
                "A custom user agent, so sites serve their desktop version"
              ]
            }
          ]
        }
      }
    }
  },
  {
    id: "07",
    discipline: "app",
    slug: "witheye-vision-break",
    title: "WithEye (20/20/20 reminder)",
    shortTitle: "WithEye",
    category: "COMPUTER VISION & ACCESSIBILITY",
    filterCategory: "ai",
    meta: { role: "Concept & prototype", platform: "Desktop (on-device CV)" },
    statusBadge: "EARLY CONCEPT",
    statusType: "dev",
    tags: ["COMPUTER VISION", "ACCESSIBILITY", "EXPERIMENTAL", "ERGONOMICS"],
    summary: "A 20/20/20 eye-break reminder that checks you really looked away.",
    description: "A concept for a 20/20/20 eye-break reminder that uses the camera, on the device, to see whether you are looking at the screen: it pauses the countdown when you leave and only counts a break when you look into the distance.",
    links: [],
    metrics: {
      label: "STATUS",
      value: "EARLY CONCEPT"
    },
    technologies: ["MediaPipe", "TensorFlow Lite", "Computer Vision", "Privacy Edge AI"],
    highlights: [
      "On-device gaze tracking without transmitting video feeds to the cloud",
      "Automatic timer pause when user leaves desk",
      "Verification of distant 20-foot gaze before completing break periods"
    ],
    caseStudy: {
      overview: {
        id: "overview",
        label: "01 — Concept",
        content: {
          sections: [
            {
              title: "Eye breaks that know where you look",
              body: "The 20/20/20 rule says: every 20 minutes, look 20 feet away for 20 seconds. Timers can't tell if you did. WithEye is planned to watch for that with the camera, pausing when you leave the desk and counting the break only when your gaze is really off the screen. It is an early concept, not a released app."
            }
          ]
        }
      },
      design: {
        id: "design",
        label: "02 — Privacy first",
        content: {
          sections: [
            {
              title: "Processing stays on the device",
              bullets: [
                "Zero cloud transmission of camera frames",
                "Non-intrusive ambient desktop indicator"
              ]
            }
          ]
        }
      },
      implementation: {
        id: "implementation",
        label: "03 — How it would work",
        content: {
          sections: [
            {
              title: "On-device vision",
              bullets: [
                "Lightweight face-landmark and iris tracking to tell where you are looking",
                "Planned on MediaPipe and TensorFlow Lite, running on the device"
              ]
            }
          ]
        }
      }
    }
  },
  {
    id: "08",
    discipline: "3d",
    slug: "3d-showreel",
    title: "Technical 3D artist showreel",
    shortTitle: "3D Showreel",
    category: "3D ART & REAL-TIME SHADING",
    filterCategory: "3d",
    meta: { role: "3D art, shading & lighting", year: "2024 – 2026", platform: "YouTube · 4K" },
    youtubeId: "wMPfjgD2la8",
    statusBadge: "SHOWREEL VIDEO",
    statusType: "live",
    tags: ["3D MODELLING", "BLENDER", "UNREAL ENGINE", "SHADING", "SHOWREEL"],
    summary: "Two years of 3D work in one reel: modelling, shading and lighting.",
    description: "A showreel of 3D work from 2024 to 2026: hard-surface and environment models, procedural materials, lighting and optimised topology for games and XR.",
    thumbnail: projectAssetUrl("sr_thumbnail.jpg"),
    links: [
      { label: "Watch on YouTube", href: "https://www.youtube.com/watch?v=wMPfjgD2la8", primary: true }
    ],
    metrics: {
      label: "FORMAT",
      value: "4K 60FPS SHOWREEL · YOUTUBE"
    },
    technologies: ["Blender", "Unreal Engine 5", "Substance 3D Painter", "Geometry Nodes", "PBR Shading"],
    highlights: [
      "Hard-surface mechanical and architectural 3D modelling",
      "Real-time cinematic lighting and Lumen rendering in UE5",
      "Procedural shader creation and texture optimisation workflows"
    ],
    caseStudy: {
      overview: {
        id: "overview",
        label: "01 — The reel",
        content: {
          sections: [
            {
              title: "3D art and shading",
              body: "Real-time 3D assets, procedural shaders, lighting set-ups and game-ready environment props, made in Blender, Substance Painter and Unreal Engine 5."
            }
          ]
        }
      },
      design: {
        id: "design",
        label: "02 — Disciplines",
        content: {
          sections: [
            {
              title: "What the reel covers",
              bullets: [
                "High-to-Low Poly baking workflows with clean normal map projections",
                "Procedural edge wear, grime, and grunge mask generation in Substance Painter",
                "Optimised draw-call budgets and LOD hierarchy generation"
              ]
            }
          ]
        }
      },
      implementation: {
        id: "implementation",
        label: "03 — Pipeline",
        content: {
          sections: [
            {
              title: "Production pipeline",
              bullets: [
                "Blender modelling & UV layout",
                "Substance Painter 4K PBR texturing",
                "Unreal Engine 5 Sequencer camera tracks and cinematic renders"
              ]
            }
          ]
        }
      }
    }
  },
  {
    id: "09",
    discipline: "app",
    slug: "flyku-ai-automation",
    title: "Flyku: AI town generation and club automation",
    shortTitle: "Flyku AI Pipelines",
    category: "AI BATCH AUTOMATION",
    filterCategory: "ai",
    meta: { role: "Creative technologist · AI automation", year: "2025 – present", platform: "SystemStar Infotech" },
    statusBadge: "PRODUCTION PIPELINE",
    statusType: "scale",
    tags: ["OPENAI BATCH API", "AUTOMATION", "IMAGE GENERATION", "PHOTOSHOP SCRIPTING", "BRANDING"],
    description: "Generated 3,000+ location-specific town environments for Flyku and automated branding across 3,000+ fitness clubs using OpenAI Batch API and custom Photoshop scripting.",
    longDescription: "At SystemStar Infotech India Pvt. Ltd., engineered large-scale automated pipelines for Flyku. Produced 3,000+ unique, location-aware background environments via OpenAI Batch API, and built automated Photoshop scripts to inject club logos and decals across 20 master background templates for over 3,000 fitness clubs.",
    links: [],
    metrics: {
      label: "SCALE DELIVERED",
      value: "3,000+ TOWNS · 3,000+ CLUBS"
    },
    technologies: ["OpenAI Batch API", "Python", "Photoshop ExtendScript", "Antigravity AI", "JSON Pipelines"],
    highlights: [
      "Generated 3,000+ location-aware background images via OpenAI Batch API",
      "Automated Photoshop asset generation combining 20 master templates across 3,000+ fitness clubs",
      "Structured prompt generation and automated quality control pipelines"
    ],
    isCompanyWork: true,
    caseStudy: {
      overview: {
        id: "overview",
        label: "01 — Scope and deliverables",
        content: {
          sections: [
            {
              title: "3,000+ AI town backgrounds",
              body: "Location data -> Structured location prompts -> OpenAI Batch API -> Asset post-processing & Quality Control."
            },
            {
              title: "3,000+ automated club assets",
              body: "Created 20 master background templates in Photoshop; built automated scripts via Antigravity to inject club logos, decals, and variations automatically."
            }
          ]
        }
      },
      design: {
        id: "design",
        label: "02 — Scripting and templates",
        content: {
          sections: [
            {
              title: "Automated variation system",
              bullets: [
                "20 Master background compositions with dynamic decal anchors",
                "Automated colour grading and contrast normalisation",
                "High-throughput batch export for mobile production builds"
              ]
            }
          ]
        }
      },
      implementation: {
        id: "implementation",
        label: "03 — Batch architecture",
        content: {
          sections: [
            {
              title: "OpenAI Batch execution",
              codeBlock: [
                "01 [Input JSONL]      -> 3,000+ geographic prompts with architectural tags",
                "02 [Batch API Job]    -> Dispatched to OpenAI Batch API",
                "03 [QC Filter]        -> Python validation filtering artifacts",
                "04 [Photoshop Engine] -> ExtendScript composites logos and safe zones",
                "05 [Export CDN]       -> Asset delivery ready for app integration"
              ]
            }
          ]
        }
      }
    }
  },
  {
    id: "09B",
    discipline: "app",
    slug: "hunter-proptech-facades",
    title: "Hunter: AI building facade generation pipeline",
    shortTitle: "Hunter AI Facades",
    category: "PROPTECH 3D PIPELINE",
    filterCategory: "ai",
    meta: { role: "AI workflow specialist", year: "2025 – present", platform: "SystemStar Infotech" },
    statusBadge: "PRODUCTION PIPELINE",
    statusType: "scale",
    tags: ["OPENAI BATCH API", "CITYENGINE", "FACADEWIZARD", "3D MODELLING", "PROPTECH"],
    description: "Built automated pipeline taking multi-angle reference photos into OpenAI Batch API prompts and exporting structured assets into FacadeWizard and CityEngine for ~19,000 residential building facades.",
    longDescription: "At SystemStar Infotech India Pvt. Ltd., built an automated pipeline for Hunter real estate and 3D urban simulation. Processed multi-angle reference photos into structured OpenAI Batch API prompts and exported textured assets into FacadeWizard and Esri CityEngine for ~19,000 residential building facades.",
    links: [],
    metrics: {
      label: "SCALE DELIVERED",
      value: "~19,000 RESIDENTIAL FACADES"
    },
    technologies: ["OpenAI Batch API", "Esri CityEngine", "FacadeWizard", "Blender", "Python"],
    highlights: [
      "Generated ~19,000 residential building facade textures for 3D procedural urban modelling",
      "Integrated directly into Esri CityEngine and FacadeWizard",
      "Automated perspective correction and architectural segmentation"
    ],
    isCompanyWork: true,
    caseStudy: {
      overview: {
        id: "overview",
        label: "01 — Pipeline overview",
        content: {
          sections: [
            {
              title: "PropTech 3D facades at scale",
              body: "Multi-angle reference photos -> Prompt generation -> OpenAI Batch API -> FacadeWizard & CityEngine 3D building generation."
            }
          ]
        }
      },
      design: {
        id: "design",
        label: "02 — Facade structuring",
        content: {
          sections: [
            {
              title: "Architectural segmentation",
              bullets: [
                "Ground floor commercial and entryway segmentation",
                "Repeating floor window grids and architectural cornices",
                "Parapet and roofline alignment"
              ]
            }
          ]
        }
      },
      implementation: {
        id: "implementation",
        label: "03 — 3D procedural integration",
        content: {
          sections: [
            {
              title: "CityEngine pipeline",
              bullets: [
                "CGA shape grammar generation for automated 3D wall extrusions",
                "FacadeWizard UV unwrapping and texture alignment"
              ]
            }
          ]
        }
      }
    }
  },
  {
    id: "09C",
    discipline: "3d",
    slug: "heatfleet-3d-qa",
    title: "Heat Fleet: 3D product rendering and visual QA",
    shortTitle: "HeatFleet 3D & QA",
    category: "3D RENDERING & UI/UX QA",
    filterCategory: "3d",
    meta: { role: "3D artist & visual QA", year: "2025 – present", platform: "SystemStar Infotech" },
    statusBadge: "PRODUCTION WORK",
    statusType: "live",
    tags: ["BLENDER 3D", "3D RENDERING", "MARKETING GRAPHICS", "UI/UX QA"],
    description: "Produced photorealistic 3D truck renderings, seasonal marketing assets, and served as primary UI/UX design tester for web and mobile interfaces.",
    longDescription: "At SystemStar Infotech India Pvt. Ltd., produced photorealistic 3D truck renderings in Blender, created seasonal marketing graphics, and served as primary UI/UX design tester across web and mobile product releases.",
    links: [],
    metrics: {
      label: "CADENCE",
      value: "WEEKLY RELEASES"
    },
    technologies: ["Blender", "PBR Lighting", "Marketing Graphics", "UI/UX QA"],
    highlights: [
      "Produced photorealistic 3D truck renderings and seasonal campaign visuals in Blender",
      "Executed primary UI/UX design QA across web and mobile releases",
      "Maintained visual consistency across weekly production drops"
    ],
    isCompanyWork: true,
    caseStudy: {
      overview: {
        id: "overview",
        label: "01 — Role and deliverables",
        content: {
          sections: [
            {
              title: "3D product visualisation",
              body: "Created photorealistic 3D truck renders and seasonal marketing visuals in Blender for product and campaign releases."
            },
            {
              title: "Web and mobile UI/UX QA",
              body: "Reviewed weekly web and mobile builds as primary UI/UX design tester to catch layout, spacing, and visual polish issues before shipping."
            }
          ]
        }
      },
      design: {
        id: "design",
        label: "02 — Visual standards",
        content: {
          sections: [
            {
              title: "Rendering and review",
              bullets: [
                "Photorealistic lighting and material fidelity for fleet product assets",
                "Seasonal marketing compositions ready for web and social distribution",
                "Cross-device layout verification for weekly release cycles"
              ]
            }
          ]
        }
      },
      implementation: {
        id: "implementation",
        label: "03 — Release QA workflow",
        content: {
          sections: [
            {
              title: "Weekly production cycle",
              bullets: [
                "Blender asset rendering and look-dev sign-off",
                "Web & mobile UI/UX inspection prior to weekly release deployments"
              ]
            }
          ]
        }
      }
    }
  },
  {
    id: "10",
    discipline: "game",
    slug: "arkham-unreal-systems",
    title: "Arkham Archives: Unreal Engine 5 systems",
    shortTitle: "Arkham UE5 Systems",
    category: "GAMEPLAY SYSTEMS & REAL-TIME 3D",
    filterCategory: "games",
    meta: { role: "Game design & development intern", year: "Aug 2024 – Apr 2025", platform: "Unreal Engine 5 · Arkham Archives" },
    statusBadge: "PROFESSIONAL WORK",
    statusType: "live",
    tags: ["UNREAL ENGINE 5", "METAHUMAN", "GAMEPLAY SYSTEMS", "BLUEPRINTS", "MULTIPLAYER"],
    description: "Prototyped gameplay systems, currency loops, level layouts, MetaHuman character customisation (body modifications & clothing swapping), and multiplayer replication testing in Unreal Engine 5.",
    longDescription: "At Arkham Archives (Game Design & Development Intern, Aug 2024 – Apr 2025), prototyped gameplay systems, currency loops, level layouts, MetaHuman character customisation (body feature modifications and dynamic clothing swapping), and assisted with multiplayer replication testing in Unreal Engine 5.",
    links: [],
    metrics: {
      label: "ROLE",
      value: "GAME DESIGN & DEV INTERN"
    },
    technologies: ["Unreal Engine 5", "MetaHuman Creator", "Blueprints", "GitLab", "Multiplayer Replication"],
    highlights: [
      "Constructed MetaHuman character customisation pipeline with real-time body morphing and clothing swapping",
      "Prototyped core gameplay loops, transaction/currency systems, and level layouts",
      "Assisted with multiplayer replication testing and collaborative GitLab workflows"
    ],
    isCompanyWork: true,
    caseStudy: {
      overview: {
        id: "overview",
        label: "01 — Project scope",
        content: {
          sections: [
            {
              title: "Unreal Engine 5 contributions",
              body: "Prototyped gameplay systems, currency loops, level layouts, MetaHuman character customisation (body modifications & clothing swapping), and multiplayer replication testing."
            }
          ]
        }
      },
      design: {
        id: "design",
        label: "02 — Character systems",
        content: {
          sections: [
            {
              title: "MetaHuman customisation",
              bullets: [
                "Dynamic skeletal mesh blending for body morph targets",
                "Modular clothing attachment sockets with material tinting",
                "Accessory slot inventory management"
              ]
            }
          ]
        }
      },
      implementation: {
        id: "implementation",
        label: "03 — Blueprints and networking",
        content: {
          sections: [
            {
              title: "Gameplay and replication",
              bullets: [
                "Networked currency transaction verification via RPCs",
                "GitLab version control workflows across collaborative branches"
              ]
            }
          ]
        }
      }
    }
  },
  {
    id: "11",
    discipline: "3d",
    slug: "lamzing-3d-xr",
    title: "Lamzing Technologies: 200+ 3D assets and XR",
    shortTitle: "Lamzing 3D & XR",
    category: "3D MODELLING & INTERACTIVE XR",
    filterCategory: "3d",
    meta: { role: "3D designer", year: "Nov 2022 – Aug 2024", platform: "Lamzing Technologies" },
    statusBadge: "PROFESSIONAL WORK",
    statusType: "live",
    tags: ["3D MODELLING", "BLENDER", "UNITY", "AR/VR", "EDPOLY MARKETPLACE"],
    description: "Created 200+ optimised 3D assets in Blender for AR/VR and the EdPoly educational marketplace; developed Unity VR experiences including the G20 Kerala Red Panda interactive showcase.",
    longDescription: "At Lamzing Technologies Pvt. Ltd. (3D Designer / Creative & Technical Associate, Nov 2022 – Aug 2024), created 200+ optimised 3D assets in Blender for AR/VR applications and the EdPoly educational marketplace, and developed interactive Unity VR showcases including the G20 Kerala Red Panda wildlife experience.",
    links: [],
    metrics: {
      label: "ASSET VOLUME",
      value: "200+ 3D ASSETS DELIVERED"
    },
    technologies: ["Blender", "Unity", "Substance 3D", "EdPoly Marketplace", "VR / AR"],
    highlights: [
      "Created 200+ optimised 3D assets in Blender for educational AR/VR and the EdPoly marketplace",
      "Developed interactive Unity VR wildlife showcase for the G20 event in Kerala",
      "Produced commercial 3D product rendering animations and promotional media"
    ],
    isCompanyWork: true,
    modelsMadeHere: ["rat-anatomy-layers", "electro-cycle"],
    caseStudy: {
      overview: {
        id: "overview",
        label: "01 — 3D production scope",
        content: {
          sections: [
            {
              title: "EdPoly 3D marketplace and G20 VR",
              body: "Created 200+ optimised 3D assets in Blender for AR/VR and the EdPoly educational marketplace; developed Unity VR experiences including the G20 Kerala Red Panda interactive showcase."
            }
          ]
        }
      },
      design: {
        id: "design",
        label: "02 — Optimisation",
        content: {
          sections: [
            {
              title: "Topology and performance",
              bullets: [
                "Clean quad-dominant topology optimised for mobile AR/VR draw calls",
                "Packed UV texture coordinates and calibrated PBR material maps"
              ]
            }
          ]
        }
      },
      implementation: {
        id: "implementation",
        label: "03 — Interactive VR",
        content: {
          sections: [
            {
              title: "G20 Kerala Unity VR showcase",
              bullets: [
                "Spatial audio and interactive wildlife behaviour trees",
                "Smooth VR locomotion and direct physics grabbing"
              ]
            }
          ]
        }
      }
    }
  },
  /* -----------------------------------------------------------------------
     Claude 3.3 (multiplayer). Source, read-only: E:\Unreal Projects\MultiplayerTrial
     (UE 5.5, Blueprints only, Nov–Dec 2024). Facts below were read from the
     project's Blueprints, Config and Saved/Logs. Its asset and graph names
     (GameInfoInstance, LobbyGM/LobbyPC, Host/Server/Option menus, PlayerInfo,
     CharacterSelect, ChatWindow, TravelMap) follow Epic's "Blueprint
     Multiplayer" video series, so it is labelled as a learning project.
     Reagan should confirm which tutorial it was. No screenshots or video
     exist, so the page shows the placeholder slot until a capture is approved.
     ----------------------------------------------------------------------- */
  {
    id: "mp-01",
    discipline: "game",
    slug: "multiplayer-trial",
    title: "MultiplayerTrial: UE5 online lobby",
    shortTitle: "MultiplayerTrial",
    category: "MULTIPLAYER NETWORKING · LEARNING PROJECT",
    filterCategory: "games",
    meta: { role: "Solo, following a tutorial series", year: "Nov – Dec 2024", platform: "Windows (Unreal Editor)" },
    aspectRatio: "16/9",
    realMediaOnly: true,
    statusBadge: "LEARNING PROJECT",
    statusType: "dev",
    tags: ["UNREAL ENGINE 5", "BLUEPRINTS", "MULTIPLAYER", "SESSIONS", "REPLICATION", "LEARNING PROJECT"],
    summary: "A UE5 multiplayer prototype: host or find a game, pick a character in the lobby, chat, then travel together to an arena.",
    description: "A Blueprint-only Unreal Engine 5 multiplayer prototype built while learning networking. One player hosts a listen server, others find and join it from a server browser, pick a character and ready up in a lobby with chat, and the host picks the arena and sends everyone there.",
    longDescription: "A learning project from November and December 2024, built in Blueprints while following a multiplayer tutorial series. It covers the full session loop of an online game: create, find, join and leave a session; a lobby that tracks who is connected, which characters are taken and who is ready; host-only game settings (map, kick); chat that works in the lobby and in the match; and server travel through a transition map into one of two arenas, where each player respawns as the character they picked. Steam was configured as the online subsystem, but the plugin was not enabled, so sessions ran over the NULL subsystem on the local network. The editor log shows a second machine joining a hosted game over LAN and arriving in the lobby (8 Dec 2024).",
    links: [],
    controls: {
      input: "Keyboard & mouse",
      notes: [
        { label: "Players", value: "Host sets the player limit when creating the game" },
        { label: "Network", value: "Listen server; LAN sessions (Steam set up, not enabled)" },
        { label: "Movement", value: "UE5 Third Person template: move, look, jump" },
        { label: "Flow", value: "Main menu → host or server browser → lobby → arena" },
      ],
    },
    metrics: {
      label: "NETWORKING",
      value: "LISTEN SERVER · LAN SESSIONS",
    },
    whatWeDid: [
      "Built the session flow in Blueprints: host a game (server name, player limit, LAN toggle), browse and join open games, and leave cleanly.",
      "Lobby run by the server: it handles players joining and leaving, blocks characters already taken, and tracks who is ready before the host can start.",
      "Host-only settings: choose the arena (name, preview image, match time) and kick players.",
      "Chat in the lobby and during the match, sent through the server to every player.",
      "Server travel through a transition map; in the arena each player respawns as the character they chose.",
      "Saved player profile (name and choices) in a SaveGame; tested a real LAN join between two machines.",
    ],
    technologies: ["Unreal Engine 5.5", "Blueprints", "Online Subsystem (NULL / Steam)", "Replication & RPCs", "UMG"],
    highlights: [
      "Create, find, join and destroy sessions from a main menu and server browser",
      "Lobby with character select, ready-up, map choice and kick",
      "Replicated chat in the lobby and in the match",
    ],
    // Game page. Unconfirmed rows keep `todo: true` (shown in development only).
    game: {
      platforms: ["Windows (editor build)"],
      tools: [
        {
          name: "Unreal Engine 5.5",
          techniques: ["Blueprints", "Session nodes (create, find, join, destroy)", "Game Instance across levels", "Server travel and a transition map", "Replicated variables and server / client events"],
        },
        { name: "UMG", techniques: ["Main, host, server-browser and options menus", "Lobby, character select and game settings", "Chat window", "Loading screen and error dialog"] },
      ],
      credits: [
        { label: "Engine", value: "Unreal Engine 5.5 (Epic Games)" },
        { label: "Tutorial followed", value: "Epic Games' \"Blueprint Multiplayer\" video series (matches the project's structure)", todo: true },
        { label: "Art & assets", value: "Characters: a Fantasy Pack (Barbarian, Knight, Werewolf); seller to confirm", todo: true },
        { label: "Template content", value: "UE5 Third Person template, Level Prototyping kit and the UE4 Mannequin (Epic Games)" },
        { label: "Music & SFX", value: "No audio in the project" },
      ],
    },
  },
  /* -----------------------------------------------------------------------
     Kangla Sha. Source, read-only: E:\ReaganS369\Portfolio\3D\2022-2024\Kangla
     (Blender files Mar 2023 → Jul 2024, GLB v3 Nov 2023, a 220-frame clay
     turntable, Jul 2024). Stills are the project's own renders plus frames
     from that turntable, converted to WebP in public/builds/kangla-sha.
     A light web version of the model (48k triangles, 0.7 MB, quantized, from
     01-models/kangla-sha-statue-light.glb) is served by /api/models from
     src/app/api/models/_files; the turntable video is not published.
     ----------------------------------------------------------------------- */
  {
    id: "12",
    discipline: "3d",
    slug: "kangla-sha",
    title: "Kangla Sha: heritage guardian in 3D",
    shortTitle: "Kangla Sha",
    category: "HERITAGE 3D MODEL",
    filterCategory: "3d",
    meta: { role: "Modelling & sculpting", year: "2023 – 2024", platform: "Blender · clay turntable" },
    statusBadge: "3D MODEL",
    statusType: "live",
    tags: ["BLENDER", "SCULPTING", "HERITAGE", "MANIPUR"],
    summary: "Manipur's dragon-headed guardian of Kangla Fort, modelled in Blender from photos.",
    metaDescription: "A 3D model of the Kangla Sha, the dragon-headed lion guarding Kangla Fort in Imphal, Manipur: modelled in Blender with its carved collar, teeth and antlers.",
    description: "A 3D model of the Kangla Sha, the dragon-headed lion that guards Kangla Fort in Imphal, Manipur. Modelled in Blender from reference photos, with the carved collar, rows of teeth and branching antlers, and presented as a clay turntable.",
    longDescription: "The Kangla Sha is the guardian figure of Kangla, the old seat of Manipur's kings, and a symbol of the state. Reagan modelled it in Blender from photos of the statue, starting in early 2023 and refining it into 2024: the heavy body and legs, the open jaw with two rows of teeth, the patterned collar and the branching antlers. It was exported as a GLB and rendered as a 220-frame clay turntable.",
    realMediaOnly: true,
    thumbnail: "/builds/kangla-sha/render-three-quarter.webp",
    aspectRatio: "16/9",
    previewImages: [
      "/builds/kangla-sha/render-three-quarter.webp",
      "/builds/kangla-sha/render-side.webp",
      "/builds/kangla-sha/turntable-head.webp",
      "/builds/kangla-sha/turntable-front.webp",
      "/builds/kangla-sha/turntable-close.webp",
    ],
    previewAlts: [
      "Clay render of the Kangla Sha statue, three-quarter view",
      "Clay render of the Kangla Sha from the side: heavy body, patterned collar and branching antlers",
      "Close-up of the Kangla Sha's head: open jaw with two rows of teeth above the carved collar",
      "Kangla Sha turntable frame from the front, jaw open and antlers raised",
      "Kangla Sha turntable close-up of the open mouth, teeth and layered collar",
    ],
    links: [],
    metrics: { label: "OUTPUT", value: "GLB MODEL · 220-FRAME TURNTABLE" },
    liveModel: {
      url: "/api/models/kangla-sha?v=1",
      poster: "/builds/kangla-sha/render-three-quarter.webp",
      posterAlt: "Clay render of the Kangla Sha statue, three-quarter view",
      size: "0.7 MB",
    },
    // ThreeDTemplate reads "What we did" from model.summary.
    model: {
      specs: [],
      workDone: [],
      software: ["Blender"],
      summary: [
        "Modelled the statue in Blender from reference photos of the real figure",
        "Sculpted the open jaw and teeth, the patterned collar and the antlers",
        "Exported as a GLB and rendered as a 220-frame clay turntable",
      ],
    },
    whatWeDid: [
      "Modelled the statue in Blender from reference photos of the real figure.",
      "Sculpted the detail that makes it read: the open jaw and teeth, the patterned collar and the antlers.",
      "Exported the model as a GLB and rendered a 220-frame clay turntable.",
    ],
    technologies: ["Blender", "Sculpting", "GLB export", "Turntable render"],
    highlights: [
      "A cultural landmark of Manipur, the same heritage KingSummon draws on",
      "Carved collar, teeth and antlers modelled as real geometry, not painted on",
      "Shown in clay so the form is judged on its shape alone",
    ],
  },
  /* -----------------------------------------------------------------------
     Nongin (Mrs Hume's pheasant). Source, read-only: E:\ReaganS369\Projects\3D\Nongyen
     n1.blend (Nov 2023, same date as Nongin.glb) is the final model:
     one 341k-triangle mesh with the feathers as geometry, painted textures,
     an armature with a 150-frame action and two eye shape keys. Fetather.blend
     (Jul 2024) is the same bird placed in a render scene for the 110-frame clip.
     Web version: voxel-remeshed shell, 35k triangles, colour + normal baked
     from the full mesh at 1K, rig and both actions kept, quantized (1.3 MB).
     Stills are renders of the full mesh.
     ----------------------------------------------------------------------- */
  {
    id: "13",
    discipline: "3d",
    slug: "nongin-pheasant",
    title: "Nongin: Manipur's state bird in 3D",
    shortTitle: "Nongin",
    category: "CREATURE 3D MODEL",
    filterCategory: "3d",
    meta: { role: "Modelling, texturing & rigging", year: "2023 – 2024", platform: "Blender" },
    statusBadge: "3D MODEL",
    statusType: "live",
    tags: ["BLENDER", "FEATHERS", "RIGGING", "MANIPUR"],
    summary: "Mrs Hume's pheasant, Manipur's state bird, modelled feather by feather in Blender.",
    description: "A 3D model of the Nongin, Mrs Hume's pheasant and Manipur's state bird, built in Blender with each feather modelled, then rigged and animated.",
    longDescription: "The Nongin is Mrs Hume's pheasant, the state bird of Manipur. Reagan modelled it in Blender in 2023 as one mesh in which the feathers are real geometry, painted the neck, back, lower body and tail, and rigged it with an armature and an animation, plus shape keys for the eyes. In 2024 he rendered it in a short clip. The live model on this page is a lighter web version: a smooth body that carries the feathers in baked colour and normal maps, with the rig and animation kept.",
    realMediaOnly: true,
    thumbnail: "/builds/nongin-pheasant/nongin-three-quarter.webp",
    aspectRatio: "16/9",
    previewImages: [
      "/builds/nongin-pheasant/nongin-three-quarter.webp",
      "/builds/nongin-pheasant/nongin-side.webp",
      "/builds/nongin-pheasant/nongin-back.webp",
    ],
    previewAlts: [
      "Render of the Nongin, Mrs Hume's pheasant, three-quarter view: blue neck, red face and feathers modelled as geometry",
      "Render of the Nongin, Mrs Hume's pheasant, seen from the side",
      "Render of the Nongin from behind: white scaled back and long barred tail",
    ],
    links: [],
    metrics: { label: "MODEL", value: "341K TRIANGLES · RIGGED & ANIMATED" },
    liveModel: {
      url: "/api/models/nongin?v=1",
      poster: "/builds/nongin-pheasant/nongin-side.webp",
      posterAlt: "Render of the Nongin, Mrs Hume's pheasant, seen from the side",
      size: "1.3 MB",
      animationLabel: "the animation",
    },
    model: {
      specs: [],
      workDone: [],
      software: ["Blender"],
      summary: [
        "Modelled the bird in Blender with every feather as its own piece of geometry",
        "Painted the neck, back, lower body and tail, and coloured the rest by material",
        "Rigged it with an armature, animated it, and added shape keys for the eyes",
      ],
    },
    whatWeDid: [
      "Modelled the pheasant in Blender with every feather as real geometry.",
      "Painted the neck, back, lower body and tail textures.",
      "Rigged and animated it, with shape keys for the eyes.",
    ],
    technologies: ["Blender", "Modelling", "Texture painting", "Rigging", "Animation"],
    highlights: [
      "Manipur's state bird, the same heritage the Kangla Sha comes from",
      "Feathers modelled as geometry: 341k triangles in the source mesh",
      "A light web version keeps the rig and animation at 1.3 MB",
    ],
  },
  /* -----------------------------------------------------------------------
     Rat anatomy. Made at Lamzing Technologies Pvt Ltd (their work, credited
     on the card and the page). Source, read-only: E:\ReaganS369\Projects\3D\Rat
     Rat Model.blend (Jan 2024): skin 'rat' 8k, 'Muscle' 46k, 'Bone.014' 76k
     and the digestive organs 'Line' 43k. Rat Animation v1-v4 (Oct 2024) are a
     cut-away presentation (camera and halves), not used here. Web version:
     the four layers, 72k triangles, quantized (1.0 MB); the organ textures were
     web images (a stock texture, a paper figure), so the web copy uses their
     average flat colours instead.
     ----------------------------------------------------------------------- */
  {
    id: "14",
    discipline: "3d",
    slug: "rat-anatomy-layers",
    title: "Rat anatomy: skin, muscle and bone",
    shortTitle: "Rat anatomy",
    category: "ANATOMY 3D MODEL",
    filterCategory: "3d",
    meta: { role: "3D modelling", year: "2023 – 2024", platform: "Lamzing Technologies Pvt Ltd" },
    statusBadge: "LAMZING TECHNOLOGIES",
    statusType: "live",
    tags: ["BLENDER", "ANATOMY", "LAYERS", "LAMZING"],
    producer: "Lamzing Technologies Pvt Ltd",
    summary: "Made at Lamzing Technologies Pvt Ltd: a rat in four layers, from skin to skeleton.",
    description: "A layered 3D rat made at Lamzing Technologies Pvt Ltd: skin, muscles, skeleton and digestive organs, each one a layer you can switch off.",
    longDescription: "Made at Lamzing Technologies Pvt Ltd; the model is Lamzing's work. Reagan built it in Blender as four separate layers: the skin, the muscles, the skeleton and the digestive organs (the stomach and the small and large intestine). Later in 2024 it was animated as a cut-away that opens the body. In the live model below, each layer can be switched on or off.",
    realMediaOnly: true,
    thumbnail: "/builds/rat-anatomy-layers/rat-three-quarter.webp",
    aspectRatio: "16/9",
    previewImages: [
      "/builds/rat-anatomy-layers/rat-three-quarter.webp",
      "/builds/rat-anatomy-layers/rat-muscle.webp",
      "/builds/rat-anatomy-layers/rat-skeleton.webp",
    ],
    previewAlts: [
      "Render of the layered rat model with its skin on",
      "Rat anatomy model with the skin off: the muscle layer over the skeleton",
      "Rat anatomy model showing the skeleton layer alone, from skull to tail",
    ],
    links: [],
    metrics: { label: "MADE AT", value: "LAMZING TECHNOLOGIES PVT LTD" },
    liveModel: {
      url: "/api/models/rat-anatomy?v=1",
      poster: "/builds/rat-anatomy-layers/rat-three-quarter.webp",
      posterAlt: "Render of the layered rat model with its skin on",
      size: "1.0 MB",
      // the GLB's origin is the body's centre; its bounds reach far down the tail
      pivot: "origin",
      layers: [
        { label: "Skin", nodes: ["RatSkin"] },
        { label: "Muscle", nodes: ["RatMuscle"] },
        { label: "Organs", nodes: ["RatOrgans"] },
        { label: "Bone", nodes: ["RatBone"] },
      ],
    },
    model: {
      specs: [],
      workDone: [],
      software: ["Blender"],
      summary: [
        "Made at Lamzing Technologies Pvt Ltd",
        "Modelled the skin, the muscles, the skeleton and the digestive organs as separate layers",
        "Animated as a cut-away that opens the body (2024)",
      ],
    },
    whatWeDid: [
      "Modelled the rat in four separate layers: skin, muscle, bone and organs.",
      "Animated a cut-away that opens the body.",
    ],
    technologies: ["Blender", "Anatomy modelling", "Layered model"],
    highlights: [
      "Made at Lamzing Technologies Pvt Ltd",
      "Four layers that switch on and off in the live model",
      "Skeleton, muscles and organs modelled under the skin",
    ],
  },
  /* -----------------------------------------------------------------------
     Electro cycle. Made at Lamzing Technologies Pvt Ltd (their work).
     Source, read-only: E:\ReaganS369\Projects\3D\IPM\import\New folder\elctro cycle.blend:
     23 parts with mirror / subdivision / boolean modifiers, about 690k
     triangles evaluated. It has two wheels (not three). Year not checked:
     left out. Web version: modifiers applied, decimated to 92k triangles,
     one material's metallic clamped from 100 to 1 for glTF, quantized (1.0 MB).
     ----------------------------------------------------------------------- */
  {
    id: "15",
    discipline: "3d",
    slug: "electro-cycle",
    title: "Electro cycle: hard-surface model",
    shortTitle: "Electro cycle",
    category: "PRODUCT 3D MODEL",
    filterCategory: "3d",
    meta: { role: "Hard-surface modelling", platform: "Lamzing Technologies Pvt Ltd" },
    statusBadge: "LAMZING TECHNOLOGIES",
    statusType: "live",
    tags: ["BLENDER", "HARD SURFACE", "PRODUCT", "LAMZING"],
    producer: "Lamzing Technologies Pvt Ltd",
    summary: "Made at Lamzing Technologies Pvt Ltd: an electro cycle modelled part by part in Blender.",
    description: "A hard-surface 3D electro cycle made in Blender at Lamzing Technologies Pvt Ltd: frame, spoked wheels, gear, handlebars and footrests.",
    longDescription: "Made at Lamzing Technologies Pvt Ltd; the model is Lamzing's work. Reagan modelled the electro cycle in Blender as 23 separate parts: the long, low frame, the two spoked wheels, the gear, the handlebar and steering, and the footrests, using mirror, subdivision and boolean modifiers. The live model below is a lighter web version of the same parts.",
    realMediaOnly: true,
    thumbnail: "/builds/electro-cycle/cycle-three-quarter.webp",
    aspectRatio: "16/9",
    previewImages: [
      "/builds/electro-cycle/cycle-three-quarter.webp",
      "/builds/electro-cycle/cycle-side.webp",
      "/builds/electro-cycle/cycle-rear.webp",
    ],
    previewAlts: [
      "Render of the electro cycle model, three-quarter view",
      "Electro cycle model from the side: long low frame, two spoked wheels, gear and handlebar",
      "Electro cycle model from the rear three-quarter: rear wheel, gear, footrest and handlebar",
    ],
    links: [],
    metrics: { label: "MADE AT", value: "LAMZING TECHNOLOGIES PVT LTD" },
    liveModel: {
      url: "/api/models/electro-cycle?v=1",
      poster: "/builds/electro-cycle/cycle-three-quarter.webp",
      posterAlt: "Render of the electro cycle model, three-quarter view",
      size: "1.0 MB",
    },
    model: {
      specs: [],
      workDone: [],
      software: ["Blender"],
      summary: [
        "Made at Lamzing Technologies Pvt Ltd",
        "Modelled 23 parts: frame, spoked wheels, gear, handlebar and footrests",
        "Used mirror, subdivision and boolean modifiers for the hard-surface parts",
      ],
    },
    whatWeDid: [
      "Modelled the cycle in Blender as 23 separate parts.",
      "Built the hard-surface shapes with mirror, subdivision and boolean modifiers.",
    ],
    technologies: ["Blender", "Hard-surface modelling", "Subdivision modelling"],
    highlights: [
      "Made at Lamzing Technologies Pvt Ltd",
      "Spoked wheels, gear and steering modelled as real geometry",
      "A web version of the whole model at 1 MB",
    ],
  },
];

/* =========================================================================
   GRAPHIC DESIGN — identity work for the products above, shown as boards
   (gd-* slots). Palettes are sampled from the real logos; typefaces are the
   ones the live products ship (read from their CSS).
========================================================================= */

export const GRAPHIC_PROJECTS: ProjectItem[] = [
  {
    id: "G1",
    discipline: "graphic",
    slug: "kingsummon-identity",
    title: "KingSummon: identity",
    shortTitle: "KingSummon ID",
    category: "GAME BRANDING & UI",
    filterCategory: "games",
    // Rewritten 2026-12-09 from the real game files. The crest logo this
    // entry used (KS/ks_logo.png) is AI-generated and is not in the Unity
    // project. The game's real look is the sky-blue Figma UI (the thesis
    // names blue as the main theme), so this entry now covers that UI.
    // The gd-kingsummon-board slot shows the AI crest logo and its gold
    // palette, so it is skipped (realMediaOnly): the card and hero use the
    // real menu screen. TODO(Reagan): rebuild the board from the real UI.
    realMediaOnly: true,
    meta: { role: "Menus, HUD & palette", platform: "Game UI" },
    statusBadge: "GAME UI",
    statusType: "live",
    tags: ["GAME UI", "HUD", "FIGMA"],
    description: "The menus and HUD for KingSummon: a bright sky-blue interface with chunky framed buttons, brush-script titles and a segmented stamina bar, designed in Figma for a phone held sideways.",
    thumbnail: projectAssetUrl("KS/Menu.png"),
    links: [],
    technologies: ["Figma", "Photoshop", "Illustrator", "Unity UI"],
    highlights: [
      "Menu built around the player's character, with the 3v3, 5v5, 7v7 and Missionary modes on one panel",
      "HUD with a minimap, team counters, a round timer and a 10-block stamina bar",
      "Round skill buttons for the slide, the dashes and switching characters, within reach of the thumbs",
    ],
    brand: {
      boardSlot: "gd-kingsummon-board",
      productSlug: "kingsummon",
      // Sampled from the game's own UI files (Assets/Assets/UI/Menu:
      // BackgroundMain, Multiplayer, MenuH, Devbutton).
      palette: [
        { hex: "#0ACEFF", name: "Sky" },
        { hex: "#0B8BC6", name: "Deep sky" },
        { hex: "#B1EEFB", name: "Ice" },
        { hex: "#BA6300", name: "Amber" },
      ],
    },
  },
  {
    id: "G2",
    discipline: "graphic",
    slug: "aeimate-identity",
    title: "AeiMate: identity",
    shortTitle: "AeiMate ID",
    category: "PRODUCT BRANDING & UI",
    filterCategory: "products",
    meta: { role: "Logo, palette & interface", platform: "Product identity" },
    statusBadge: "IDENTITY",
    statusType: "live",
    tags: ["BRANDING", "LOGO", "UX/UI"],
    description: "A gold triquetra mark and a quiet dark interface for AeiMate — three linked loops for tasks, routines and goals.",
    logo: "/builds/aeimate/brand/app-icon.webp",
    thumbnail: projectAssetUrl("AM/aeimate_logo.png"),
    links: [{ label: "Website", href: "https://aeimate.nngtw.com/", primary: true }],
    technologies: ["Figma", "Photoshop", "Next.js"],
    highlights: [
      "Three interlocking loops: tasks, routines and long-term goals",
      "Warm metallic mark set against a near-black workspace",
      "Interface type set in Geist for dense planning tables",
    ],
    brand: {
      boardSlot: "gd-aeimate-board",
      productSlug: "aeimate",
      palette: [
        { hex: "#1D0E02", name: "Night" },
        { hex: "#F3C77D", name: "Gilt" },
        { hex: "#8F602B", name: "Brass" },
        { hex: "#FEF4BF", name: "Cream" },
      ],
      typefaces: [{ name: "Geist", role: "Interface", family: "geist" }],
      compare: {
        before: { src: projectAssetUrl("AM/Plan Table.png"), label: "Raw screen" },
        after: { slot: "mock-aeimate-01", label: "Presented" },
      },
    },
  },
  {
    id: "G3",
    discipline: "graphic",
    slug: "sanaease-identity",
    title: "SanaEase: identity",
    shortTitle: "SanaEase ID",
    category: "PRODUCT BRANDING & UI",
    filterCategory: "products",
    meta: { role: "Logo, palette & interface", platform: "Product identity" },
    statusBadge: "IDENTITY",
    statusType: "live",
    tags: ["BRANDING", "LOGO", "UX/UI"],
    description: "A sun-and-dragon mark, a bright saffron palette and a friendly shop-front interface for SanaEase, a local commerce app.",
    logo: projectAssetUrl("SE/se_logo.png"),
    thumbnail: projectAssetUrl("SE/se_logo.png"),
    links: [
      { label: "Live Platform", href: "https://sanaease.nngtw.com/", primary: true },
      { label: "Figma System", href: "https://www.figma.com/design/6pw8m92s2S9UDcCPZ4GE1O/SanaEase-All?node-id=0-1" },
    ],
    technologies: ["Figma", "Photoshop", "Next.js", "React Native"],
    highlights: [
      "Sun-and-dragon mark rooted in Manipuri motifs",
      "Saffron and umber palette carried from logo to buttons",
      "Fraunces headlines over Open Sans body copy",
    ],
    brand: {
      boardSlot: "gd-sanaease-board",
      productSlug: "sanaease",
      palette: [
        { hex: "#40230E", name: "Umber" },
        { hex: "#FFA300", name: "Saffron" },
        { hex: "#8B4513", name: "Saddle" },
        { hex: "#FF8C00", name: "Ember" },
      ],
      typefaces: [
        { name: "Fraunces", role: "Headlines", family: "fraunces" },
        { name: "Open Sans", role: "Body", family: "open-sans" },
      ],
      compare: {
        before: { src: projectAssetUrl("SE/Find Shops.jpeg"), label: "Raw screen" },
        after: { slot: "mock-sanaease-01", label: "Presented" },
      },
    },
  },
];

/** Entries kept in the file for reference but no longer published: their
    content moved into a fuller case study (old slug → new slug). The detail
    route redirects old URLs. */
export const LEGACY_SLUGS: Readonly<Record<string, string>> = {
  'heatfleet-3d-qa': 'heat-fleet-render',
};

export const ALL_PROJECTS: ProjectItem[] = [
  ...SELECTED_WORKS,
  ...OTHER_PROJECTS.filter((p) => !(p.slug in LEGACY_SLUGS)),
  ...GRAPHIC_PROJECTS,
  ...SYSTEMSTAR_PROJECTS,
];

/* =========================================================================
   3. DEDICATED COMPANY & PROFESSIONAL WORK (HORIZONTAL CAROUSEL & ORIGIN)
========================================================================= */

export const COMPANY_WORKS: CompanyWorkItem[] = [
  {
    id: "systemstar",
    company: "SystemStar Infotech India Pvt. Ltd.",
    shortCompany: "SystemStar Infotech",
    role: "Creative Technologist & Junior 3D Artist / Automation Specialist",
    period: "July 2025 – Present",
    location: "Remote · Noida, India",
    employmentType: "Full-Time",
    badge: "CURRENT ROLE",
    description: "Spearheaded multidisciplinary creative production, large-scale AI batch pipelines, automated 3D rendering, and UI/UX visual validation across multiple SaaS and client products.",
    scaleMetric: {
      label: "AUTOMATION IMPACT",
      value: "19,000+ FACADES · 3,000+ AI TOWNS"
    },
    technologies: [
      "OpenAI Batch API",
      "Blender",
      "Adobe Photoshop",
      "Adobe Illustrator",
      "FacadeWizard",
      "CityEngine",
      "Figma",
      "Antigravity AI"
    ],
    deliverables: [
      {
        title: "Flyku: AI town and location generation",
        subtitle: "3,000+ Unique Geographic Environments",
        description: "Engineered automated prompt pipelines and OpenAI Batch API jobs generating over 3,000 unique, location-aware background environments for a global running and fitness app.",
        metrics: "3,000+ Location Images",
        tags: ["OpenAI Batch API", "Prompt Engineering", "Quality Control"]
      },
      {
        title: "Flyku: automated club asset production",
        subtitle: "Automated Variation Pipeline across 3,000+ Clubs",
        description: "Developed automated scripting in Photoshop and Antigravity to inject club logos, decals, and variations across 20 master background templates for over 3,000 fitness clubs.",
        metrics: "3,000+ Clubs Automated",
        tags: ["Photoshop Scripting", "Batch Processing", "Branding"]
      },
      {
        title: "Hunter: AI building facade generation",
        subtitle: "PropTech Facade Pipeline (~19,000 Facades)",
        description: "Built automated pipeline taking multi-angle reference photos into OpenAI Batch API prompts and exporting structured assets into FacadeWizard and CityEngine for 3D building generation.",
        metrics: "~19,000 Residential Facades",
        tags: ["CityEngine", "FacadeWizard", "AI Batch Generation"]
      },
      {
        title: "Heat Fleet: 3D product rendering and QA",
        subtitle: "Commercial Vehicle Visuals & Design Validation",
        description: "Produced photorealistic 3D truck renderings, seasonal marketing assets, weekly news graphics, and served as primary UI/UX design tester validating web and mobile interfaces.",
        metrics: "Weekly Marketing Graphics & QA",
        tags: ["Blender", "Marketing Design", "UI/UX QA"]
      }
    ]
  },
  {
    id: "arkham",
    company: "Arkham Archives",
    shortCompany: "Arkham Archives",
    role: "Game Design & Development Intern",
    period: "Aug 2024 – Apr 2025",
    location: "Remote",
    employmentType: "Internship (8 Months)",
    badge: "UNREAL ENGINE 5",
    description: "Developed gameplay systems, currency economies, and constructed MetaHuman character customisation pipelines with body feature modifications and dynamic clothing swapping in Unreal Engine 5.",
    scaleMetric: {
      label: "ENGINE SYSTEMS",
      value: "METAHUMAN & UE5 GAMEPLAY"
    },
    technologies: [
      "Unreal Engine 5",
      "MetaHuman Creator",
      "Blueprints",
      "GitLab",
      "Multiplayer Replication"
    ],
    deliverables: [
      {
        title: "Unreal Engine 5 core gameplay loops",
        subtitle: "Economy, Currency & Level Mechanics",
        description: "Designed and implemented interactive gameplay systems, transaction/currency systems, and level layouts using Unreal Engine 5 visual scripting.",
        tags: ["Blueprints", "Gameplay Systems", "Level Design"]
      },
      {
        title: "MetaHuman customisation pipeline",
        subtitle: "Dynamic Morphing & Clothing Swapping",
        description: "Constructed character customisation pipelines allowing players to morph body features, facial structures, and dynamically swap clothing and accessories in real time.",
        tags: ["MetaHuman Creator", "Character Tech", "Modular Meshes"]
      },
      {
        title: "Multiplayer systems and Git collaboration",
        subtitle: "Replication Testing & Production Workflow",
        description: "Assisted with network replication testing for multiplayer mechanics and maintained version control workflows across collaborative GitLab branches.",
        tags: ["Multiplayer Replication", "GitLab", "Production Pipeline"]
      }
    ]
  },
  {
    id: "lamzing",
    company: "Lamzing Technologies Pvt. Ltd.",
    shortCompany: "Lamzing Technologies",
    role: "3D Designer / Creative & Technical Associate",
    period: "Nov 2022 – Aug 2024",
    location: "Imphal, Manipur, India",
    employmentType: "Part-time → Hybrid → Full-time",
    badge: "3D ASSETS & XR",
    description: "Created 200+ optimised 3D models in Blender for AR/VR applications and the EdPoly educational marketplace, and developed interactive Unity VR showcases including the G20 Kerala Red Panda experience.",
    scaleMetric: {
      label: "ASSET VOLUME",
      value: "200+ 3D MODELS DELIVERED"
    },
    technologies: [
      "Blender",
      "Unity",
      "Substance 3D",
      "EdPoly Marketplace",
      "VR / AR"
    ],
    deliverables: [
      {
        title: "EdPoly educational 3D marketplace",
        subtitle: "200+ Production-Ready 3D Models",
        description: "Modelled, sculpted, unwrapped, and textured 200+ high-quality 3D assets optimised with clean topology and efficient draw calls for educational AR/VR experiences.",
        metrics: "200+ 3D Assets",
        tags: ["Blender", "Topology Optimisation", "Texturing"]
      },
      {
        title: "G20 Kerala red panda VR showcase",
        subtitle: "Interactive VR Experience Demonstration",
        description: "Developed interactive Unity VR environment demonstrating real-time wildlife interactions, spatial audio, and user navigation for the G20 event in Kerala.",
        metrics: "G20 Event VR Showcase",
        tags: ["Unity VR", "Interactive Simulation", "Environment Design"]
      },
      {
        title: "Product animations and asset pipelines",
        subtitle: "High-Fidelity Commercial 3D Visuals",
        description: "Rendered high-detail 3D product animations, lighting setups, and promotional media for company software and educational hardware.",
        tags: ["Product Rendering", "Lighting & Shading", "Keyframe Animation"]
      }
    ]
  }
];

/* =========================================================================
   4. INDIVIDUAL COMPANY PROJECT CARDS (FOR ROTATING MARQUEE ON /builds)
========================================================================= */

export type CompanyProjectCard = {
  id: string;
  slug: string;
  company: string;
  shortCompany: string;
  projectTitle: string;
  category: string;
  role: string;
  period: string;
  scaleMetric: string;
  description: string;
  tags: string[];
};

export const COMPANY_PROJECT_CARDS: CompanyProjectCard[] = [
  {
    id: "cp-01",
    slug: "flyku-ai-automation",
    company: "SystemStar Infotech",
    shortCompany: "SystemStar",
    projectTitle: "Flyku: AI town and location backgrounds",
    category: "AI BATCH GENERATION",
    role: "Creative Technologist · AI Automation",
    period: "2025 – Present",
    scaleMetric: "3,000+ AI TOWNS",
    description: "Built automated prompt and batch generation pipelines via OpenAI Batch API producing 3,000+ unique, location-aware environments for a global running app.",
    tags: ["OpenAI Batch API", "Prompt Engineering", "Quality Control"]
  },
  {
    id: "cp-02",
    slug: "hunter-proptech-facades",
    company: "SystemStar Infotech",
    shortCompany: "SystemStar",
    projectTitle: "Hunter: AI building facade generation",
    category: "PROPTECH 3D PIPELINE",
    role: "AI Workflow Specialist",
    period: "2025 – Present",
    scaleMetric: "~19,000 FACADES",
    description: "Constructed pipeline taking multi-angle reference photos into OpenAI Batch API prompts, exporting into FacadeWizard and CityEngine for 3D building generation.",
    tags: ["CityEngine", "FacadeWizard", "AI Batch Generation"]
  },
  {
    id: "cp-03",
    slug: "flyku-ai-automation",
    company: "SystemStar Infotech",
    shortCompany: "SystemStar",
    projectTitle: "Flyku: automated club asset production",
    category: "BATCH AUTOMATION",
    role: "Automation Specialist",
    period: "2025 – Present",
    scaleMetric: "3,000+ CLUBS",
    description: "Automated Photoshop asset-generation combining 20 master background templates with club logos and decals across 3,000+ fitness clubs.",
    tags: ["Photoshop Scripting", "Batch Processing", "Antigravity AI"]
  },
  {
    id: "cp-04",
    slug: "heat-fleet-render",
    company: "SystemStar Infotech",
    shortCompany: "SystemStar",
    projectTitle: "Heat Fleet Render: a studio app for 900+ fleets",
    category: "3D RENDERING & QA",
    role: "3D Artist & Visual QA",
    period: "2025 – Present",
    scaleMetric: "WEEKLY RELEASES",
    description: "Produced photorealistic 3D truck renderings, seasonal marketing assets, and served as primary UI/UX design tester for web and mobile interfaces.",
    tags: ["Blender", "Marketing Graphics", "UI/UX QA"]
  },
  {
    id: "cp-05",
    slug: "arkham-unreal-systems",
    company: "Arkham Archives",
    shortCompany: "Arkham",
    projectTitle: "Arkham: MetaHuman character customisation",
    category: "CHARACTER SYSTEMS",
    role: "Game Design & Dev Intern",
    period: "2024 – 2025",
    scaleMetric: "METAHUMAN PIPELINE",
    description: "Constructed character customisation pipelines allowing players to morph body features and dynamically swap clothing and accessories in real time.",
    tags: ["Unreal Engine 5", "MetaHuman Creator", "Modular Meshes"]
  },
  {
    id: "cp-06",
    slug: "arkham-unreal-systems",
    company: "Arkham Archives",
    shortCompany: "Arkham",
    projectTitle: "Arkham: Unreal Engine 5 gameplay systems",
    category: "GAMEPLAY & NETWORKING",
    role: "Game Design & Dev Intern",
    period: "2024 – 2025",
    scaleMetric: "UE5 BLUEPRINTS",
    description: "Prototyped core gameplay loops, currency and transaction systems, level layouts, and assisted with multiplayer network replication.",
    tags: ["Blueprints", "Gameplay Systems", "Multiplayer Replication"]
  },
  {
    id: "cp-07",
    slug: "lamzing-3d-xr",
    company: "Lamzing Technologies",
    shortCompany: "Lamzing",
    projectTitle: "EdPoly: 200+ educational 3D assets",
    category: "3D MODELLING & MARKETPLACE",
    role: "3D Designer",
    period: "2022 – 2024",
    scaleMetric: "200+ 3D ASSETS",
    description: "Modelled, sculpted, and textured 200+ high-quality 3D assets in Blender optimised with clean topology for the EdPoly educational marketplace.",
    tags: ["Blender", "Topology Optimisation", "Texturing"]
  },
  {
    id: "cp-08",
    slug: "lamzing-3d-xr",
    company: "Lamzing Technologies",
    shortCompany: "Lamzing",
    projectTitle: "G20 Kerala red panda VR showcase",
    category: "INTERACTIVE XR / VR",
    role: "Interactive 3D / XR Dev",
    period: "2022 – 2024",
    scaleMetric: "G20 VR SHOWCASE",
    description: "Developed interactive Unity VR environment showcasing wildlife interactions, spatial audio, and real-time navigation for the G20 event in Kerala.",
    tags: ["Unity VR", "Interactive Simulation", "Environment Design"]
  }
];

/* =========================================================================
   5. HELPER FUNCTIONS FOR DYNAMIC ROUTING (/builds/[slug])
========================================================================= */

export function getProjectBySlug(slug: string): ProjectItem | undefined {
  const real = LEGACY_SLUGS[slug] ?? slug;
  return ALL_PROJECTS.find((p) => p.slug === real);
}

export function getAllProjectSlugs(): string[] {
  return ALL_PROJECTS.map((p) => p.slug);
}

/** Previous / next project within the same discipline (wraps around). */
export function getNextPrevProjects(currentSlug: string): { prev: ProjectItem; next: ProjectItem } {
  const current = getProjectBySlug(currentSlug);
  const pool = current
    ? ALL_PROJECTS.filter((p) => p.discipline === current.discipline)
    : ALL_PROJECTS;
  const idx = pool.findIndex((p) => p.slug === currentSlug);
  const i = idx === -1 ? 0 : idx;
  const n = pool.length;
  return { prev: pool[(i - 1 + n) % n], next: pool[(i + 1) % n] };
}

/** Other projects in the same discipline, for the "More …" strip. */
export function getRelatedProjects(currentSlug: string, limit = 3): ProjectItem[] {
  const current = getProjectBySlug(currentSlug);
  if (!current) return [];
  return ALL_PROJECTS.filter(
    (p) => p.discipline === current.discipline && p.slug !== currentSlug,
  ).slice(0, limit);
}
