/** @format */

import { HEART_MODEL_THUMB_URL, HEART_MODEL_URL, projectAssetUrl } from '@/src/lib/storage';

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

/** ThreeDTemplate: the spec panel and breakdown (moved out of the viewer). */
export type ProjectModel = {
  specs: { label: string; value: string }[];
  workDone: string[];
  software: string[];
  /** Shown only once a real listing URL exists. */
  marketplaces?: { label: string; href: string }[];
  /** Hero "Tools": each tool large, the techniques used in it small underneath. */
  tools?: { name: string; techniques: string[] }[];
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
  modelUrl?: string;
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
  model?: ProjectModel;
  brand?: ProjectBrand;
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
    category: "GAME DESIGN & MULTIPLAYER",
    filterCategory: "games",
    meta: { role: "Game design & development · B.Tech capstone", platform: "Unity · 2D top-down" },
    controls: {
      input: "Local (offline) multiplayer",
      notes: [
        { label: "Teams", value: "Blue Runners vs Red Chasers" },
        { label: "Runner goal", value: "Get the secret King to the end line" },
        { label: "Chaser goal", value: "Find and eliminate the King" },
        { label: "Pickups", value: "Speed boosters, shields, traps, path blockers" },
      ],
    },
    statusBadge: "IN DEVELOPMENT (UNITY V1)",
    statusType: "dev",
    tags: ["GAME DESIGN", "GAMEPLAY", "UNITY", "MULTIPLAYER", "STRATEGY", "B.TECH CAPSTONE"],
    description: "A 2D top-down multiplayer game inspired by the Manipuri childhood street game 'king-shwa', adapting physical chasing rules into a digital multiplayer format with hidden roles, asymmetrical objectives, and territory control.",
    longDescription: "KingSummon is a 2D top-down multiplayer game inspired by the Manipuri childhood street game 'king-shwa'. It adapts physical chasing rules into a digital multiplayer format with hidden roles, asymmetrical objectives, and territory control. Built as a B.Tech final-year capstone project at Manipur Technical University.",
    logo: projectAssetUrl("KS/ks_logo.png"),
    thumbnail: projectAssetUrl("KS/ks_thumbnail.png"),
    aspectRatio: "16/9",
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
    links: [
      { label: "GitHub Repository", href: "https://github.com/ReaganS369/KingSummon", primary: true }
    ],
    metrics: {
      label: "PROJECT CONTEXT",
      value: "B.TECH FINAL-YEAR PROJECT · UNITY"
    },
    technologies: ["Unity", "C#", "2D Physics", "Multiplayer Synchronization", "Custom Colliders", "Aseprite"],
    highlights: [
      "Digital adaptation of traditional Manipuri street game 'king-shwa'",
      "Secret King role identity deduction with deceptive team coordination",
      "Asymmetric team dynamics: Blue Runners (Escape/Escort) vs Red Chasers (Hunt/Block)",
      "Dynamic Anti-Camping System causing safe zones to shrink and degrade over time"
    ],
    isSelectedWork: true,
    caseStudy: {
      overview: {
        id: "overview",
        label: "01 — Gameplay Loop",
        content: {
          sections: [
            {
              title: "Cultural Heritage to Digital Game",
              body: "KingSummon is a 2D top-down multiplayer game inspired by the Manipuri childhood street game 'king-shwa'. It adapts physical chasing rules into a digital multiplayer format with hidden roles, asymmetrical objectives, and territory control."
            },
            {
              title: "Core Match Flow",
              codeBlock: [
                "SETUP -> KING SELECTION -> RUNNERS ESCAPE -> CHASERS HUNT -> TEAM INTERACTIONS -> KING REACHES END / IS ELIMINATED -> WIN / LOSE"
              ]
            }
          ]
        }
      },
      design: {
        id: "design",
        label: "02 — Team Rules & Asymmetric Mechanics",
        content: {
          sections: [
            {
              title: "Blue Team (Runners) Mechanics",
              bullets: [
                "Begin from Runner starting line / safe zone.",
                "One player is secretly designated as the King (voted or random).",
                "Win condition: King reaches the end line safely.",
                "Teammates who reach the end line can merge with the King into an Attack/Defend formation.",
                "Runners can eliminate Chasers who trespass inside the Runner safe zone.",
                "Broad minimap visibility of ally and enemy positions.",
                "Temporary boosters: Speed Boosters, Shields."
              ]
            },
            {
              title: "Red Team (Chasers) Mechanics",
              bullets: [
                "Area between starting line and end line acts as Chaser zone.",
                "Win condition: Eliminate the Runner King before the King reaches the goal.",
                "Do NOT know which Runner is the King (hidden identity).",
                "Eliminated if they enter the Runner safe zone.",
                "Minimap visibility is restricted until Runners leave their safe zone.",
                "Temporary abilities: Traps, Path Blockers."
              ]
            },
            {
              title: "Anti-Camping System",
              body: "Safe zones dynamically shrink or degrade over time, forcing movement and risk-taking across open territory."
            }
          ]
        }
      },
      implementation: {
        id: "implementation",
        label: "03 — Technical Stack & Engine",
        content: {
          sections: [
            {
              title: "Unity (C#) Systems Architecture",
              bullets: [
                "Custom physics-driven top-down movement with acceleration curves",
                "Secret King role manager handling hidden identity state across players",
                "Dynamic safe-zone collision boundaries with real-time decay timers",
                "Asymmetric minimap visibility renderer masking unrevealed runner coordinates"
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
    category: "BAKED PBR · SHAPE-KEY ANIMATION",
    filterCategory: "3d",
    meta: { role: "Modelling, shading & animation", platform: "glTF 2.0 · WebGL" },
    model: {
      specs: [
        { label: "File", value: "Human Heart with Texture.glb" },
        { label: "Size", value: "9.04 MB" },
        { label: "Geometry", value: "9,416 polys · 9,539 verts" },
        { label: "Textures", value: "2K PBR (colour, roughness, normal)" },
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
        { name: "Blender 5.0", techniques: ["Organic sculpting & retopology", "Cycles GPU bake to 2K PBR", "Shape-key heartbeat animation", "glTF 2.0 export"] },
        { name: "Three.js · React Three Fiber", techniques: ["Real-time WebGL viewer"] },
      ],
      summary: [
        "Sculpted with clean real-time topology: 9,416 polys · 9,539 verts",
        "Skin and organ shaders baked to 2K PBR maps (colour, roughness, normal)",
        "193-frame shape-key heartbeat, exported as one looping action",
        "Shipped as a single 9.04 MB glTF 2.0 binary for WebGL",
      ],
      credits: [
        { label: "Software", value: "Blender 5.0 (Cycles GPU bake) · Three.js / React Three Fiber viewer" },
        // Confirmed by Reagan (Dec 2026). He modelled it using a 3D model only
        // as a visual reference — deliberately not named.
        { label: "Model", value: "Modelled by Reagan Sagolsem" },
        { label: "Animation", value: "Heartbeat shape-key animation by Reagan Sagolsem" },
        // The .blend's Heart object uses exactly these two BlenderKit materials.
        {
          label: "Textures",
          value: "Adapted from free BlenderKit materials, modified and baked to 2K PBR",
          links: [
            { label: "“Relastic Skin V1” by Matteo Tellez (BlenderKit, royalty-free)", href: "https://www.blenderkit.com/asset-gallery-detail/300061da-0823-46f5-bfe4-a8765a657eb7/" },
            { label: "“Bloody Organ” by Textures Can (BlenderKit, royalty-free)", href: "https://www.blenderkit.com/asset-gallery-detail/7916ceec-55a4-4fc0-b4b0-b14a2876bd55/" },
            { label: "Textures Can", href: "https://www.texturecan.com/" },
          ],
        },
      ],
    },
    statusBadge: "INTERACTIVE",
    statusType: "live",
    tags: ["3D MODEL", "BLENDER 5.0", "PBR BAKING", "SHAPE KEYS", "GLB"],
    description: "Anatomically detailed 3D human heart featuring 2K Cycles-baked PBR textures and a continuous shape-key heartbeat animation.",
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
      value: "9,416 POLYS · 2K PBR · 9.04 MB GLB"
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
        label: "01 — Model Overview",
        content: {
          sections: [
            {
              title: "Real-Time Animated Anatomical Asset",
              body: "Built in Blender 5.0 and baked on Cycles GPU so the procedural surface detail transfers cleanly into any WebGL, Unreal Engine, Unity, or 3D marketplace viewer."
            }
          ]
        }
      },
      design: {
        id: "design",
        label: "02 — Materials & Baking",
        content: {
          sections: [
            {
              title: "Procedural-to-PBR Pipeline",
              bullets: [
                "Authored two procedural node trees (Relastic Skin V1 and Bloody Organ) across 9,416 faces",
                "Baked Diffuse Color, Roughness, and Normal maps at 2048×2048 onto a shared automap UV layout",
                "Packed all three 2K PNG maps directly inside the GLB binary"
              ]
            }
          ]
        }
      },
      implementation: {
        id: "implementation",
        label: "03 — Animation & Export",
        content: {
          sections: [
            {
              title: "Shape-Key Heartbeat",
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
    meta: { role: "Product design & development", platform: "Web · React Native" },
    statusBadge: "V2 MVP LIVE",
    statusType: "live",
    tags: ["PRODUCT", "UX/UI", "E-COMMERCE", "DEVELOPMENT", "LOCAL COMMERCE", "NEXT.JS", "SUPABASE", "REACT NATIVE"],
    description: "A multi-vendor and local commerce platform designed to bridge local neighborhood shops and customers through digital discovery, loyalty rewards, cashback, and QR connections.",
    longDescription: "SanaEase is a multi-vendor and local commerce platform designed to bridge local neighborhood shops and customers through digital discovery, loyalty rewards, cashback, and QR connections.",
    logo: projectAssetUrl("SE/se_logo.png"),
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
      label: "STACK",
      value: "NEXT.JS · SUPABASE · REACT NATIVE"
    },
    technologies: ["Next.js App Router", "React Native", "TypeScript", "Tailwind CSS", "Supabase PostgreSQL", "Prisma ORM", "Figma"],
    highlights: [
      "Customer Flow: AUTHENTICATE -> DISCOVER -> BROWSE -> PRODUCT -> CART -> PURCHASE -> EARN REWARDS",
      "Seller Flow: REGISTER -> SELLER SETUP -> PRODUCT/INVENTORY MANAGEMENT -> CONFIGURE REWARD WALLET -> SELL",
      "Instant in-store QR code reward scanning and merchant counter ordering",
      "Supabase PostgreSQL with strict Row-Level Security (RLS) multi-tenancy"
    ],
    isSelectedWork: true,
    caseStudy: {
      overview: {
        id: "overview",
        label: "01 — Product Vision",
        content: {
          sections: [
            {
              title: "Bridging Neighborhood Commerce",
              body: "A multi-vendor and local commerce platform designed to bridge local neighborhood shops and customers through digital discovery, loyalty rewards, cashback, and QR connections."
            }
          ]
        }
      },
      design: {
        id: "design",
        label: "02 — User & Merchant Flows",
        content: {
          sections: [
            {
              title: "Customer Flow",
              codeBlock: [
                "AUTHENTICATE -> DISCOVER -> BROWSE -> PRODUCT -> CART -> PURCHASE -> EARN REWARDS"
              ]
            },
            {
              title: "Seller Flow",
              codeBlock: [
                "REGISTER -> SELLER SETUP -> PRODUCT/INVENTORY MANAGEMENT -> CONFIGURE REWARD WALLET -> SELL"
              ]
            }
          ]
        }
      },
      implementation: {
        id: "implementation",
        label: "03 — Technology Stack",
        content: {
          sections: [
            {
              title: "Architecture & Modules",
              bullets: [
                "Web Frontend: Next.js (App Router), React, TypeScript, Tailwind CSS",
                "Mobile Application: React Native",
                "Backend & Database: Supabase (PostgreSQL, Realtime, Storage, Auth, Row Level Security), Prisma ORM",
                "Key Modules: Role-based authentication (Customer vs. Seller), persistent cart state engine, location-based shop discovery, seller reward wallet engine."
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
    meta: { role: "Design & development", platform: "Web app" },
    statusBadge: "IN DEVELOPMENT · LIVE BETA",
    statusType: "dev",
    tags: ["FINTECH", "BUDGETING", "PERSONAL FINANCE", "WEB"],
    description: "A budget and loan/borrowing management platform exploring a 'borrow/lend-from-self' budgeting mechanism to account for dipping into personal savings and restoring financial health.",
    longDescription: "A budget and loan/borrowing management platform exploring a 'borrow/lend-from-self' budgeting mechanism to account for dipping into personal savings and restoring financial health.",
    links: [
      { label: "Website", href: "https://richingness.nngtw.com/", primary: true },
      { label: "GitHub", href: "https://github.com/ReaganS369/richingness" }
    ],
    metrics: {
      label: "PROGRESS",
      value: "EARLY BUILD · LIVE WEB APP"
    },
    technologies: ["React", "TypeScript", "Tailwind CSS", "Chart.js"],
    highlights: [
      "Borrow/lend-from-self budgeting mechanism preserving long-term savings",
      "Personal financial tracking and loan repayment milestones",
      "Live web deployment at richingness.nngtw.com"
    ],
    caseStudy: {
      overview: {
        id: "overview",
        label: "01 — Philosophy",
        content: {
          sections: [
            {
              title: "The Self-Lending Mechanism",
              body: "A budget and loan/borrowing management platform exploring a 'borrow/lend-from-self' budgeting mechanism to account for dipping into personal savings and restoring financial health."
            }
          ]
        }
      },
      design: {
        id: "design",
        label: "02 — Workflows",
        content: {
          sections: [
            {
              title: "Financial Restructuring",
              bullets: [
                "Automatic self-debt calculation when emergency savings are withdrawn",
                "Structured reimbursement scheduling integrated into regular budgets"
              ]
            }
          ]
        }
      },
      implementation: {
        id: "implementation",
        label: "03 — Web Architecture",
        content: {
          sections: [
            {
              title: "React Web App",
              bullets: [
                "Modular ledger state management",
                "Reactive financial chart visualizations"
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
  {
    id: "04",
    discipline: "game",
    slug: "arithmetic-destination",
    title: "Arithmetic Destination",
    shortTitle: "Arithmetic Dest.",
    category: "MOBILE GAMEPLAY & MATH PUZZLE",
    filterCategory: "games",
    meta: { role: "Game design & development", platform: "Android" },
    aspectRatio: "9/16",
    build: {
      platform: "Android (APK)",
      href: projectAssetUrl("AD/AD1.apk"),
      size: "41.2 MB",
    },
    controls: {
      input: "Touch",
      notes: [
        { label: "Levels", value: "12, rising difficulty" },
        { label: "Goal", value: "Solve along the path to reach the destination tile" },
        { label: "Pressure", value: "Every level runs against a countdown" },
      ],
    },
    statusBadge: "PLAYABLE PROTOTYPE",
    statusType: "playable",
    tags: ["GAMEPLAY", "PUZZLE", "MOBILE", "UNITY", "C#", "ANDROID"],
    description: "A mobile tile-based puzzle game prototype where character movement is dictated by solving arithmetic challenges within time limits. Players calculate valid moves along mathematical paths to reach destination tiles before the clock expires.",
    longDescription: "A mobile tile-based puzzle game prototype where character movement is dictated by solving arithmetic challenges within time limits. Players calculate valid moves along mathematical paths to reach destination tiles before the clock expires.",
    logo: projectAssetUrl("AD/ad_logo.png"),
    thumbnail: projectAssetUrl("AD/ad_thumbnail.png"),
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
      value: "12 PLAYABLE LEVELS · ANDROID APK"
    },
    technologies: ["Unity", "C#", "Android NDK", "Mobile Touch Controls", "UI Canvas"],
    highlights: [
      "12 Fully Playable Puzzle Levels with progressive difficulty",
      "Mathematical path navigation under strict countdown pressure",
      "Direct downloadable Android APK build"
    ],
    caseStudy: {
      overview: {
        id: "overview",
        label: "01 — Puzzle Mechanics",
        content: {
          sections: [
            {
              title: "Mental Math Movement",
              body: "A mobile tile-based puzzle game prototype where character movement is dictated by solving arithmetic challenges within time limits. Players calculate valid moves along mathematical paths to reach destination tiles before the clock expires."
            }
          ]
        }
      },
      design: {
        id: "design",
        label: "02 — Progression & Hazards",
        content: {
          sections: [
            {
              title: "12 Playable Levels",
              bullets: [
                "Addition & Subtraction pathway locks",
                "Multiplication maze tiles with crumbling floor hazards",
                "High-speed time attack challenges"
              ]
            }
          ]
        }
      },
      implementation: {
        id: "implementation",
        label: "03 — Unity Architecture",
        content: {
          sections: [
            {
              title: "C# Systems",
              bullets: [
                "Integer arithmetic solver validating tile transitions",
                "Mobile touch swipe input buffer",
                "State machine for level selection, live matches, and win/loss states"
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
    category: "AI & ADAPTIVE PRODUCTIVITY",
    filterCategory: "products",
    meta: { role: "Design & development", platform: "Web app" },
    statusBadge: "IN DEVELOPMENT",
    statusType: "dev",
    tags: ["AI", "PRODUCT", "GAMIFICATION", "DEVELOPMENT", "PRODUCTIVITY", "AUTOMATION"],
    description: "An AI-assisted life-management system combining task management, daily planning, activity tracking, and routine creation in one adaptive workspace.",
    longDescription: "AeiMate combines deterministic execution for predictable tasks (timers, schedules, app blocks, rule-based triggers) with AI-assisted decision making (interpreting context, evaluating priorities, roadmap generation) while keeping the human in control.",
    logo: projectAssetUrl("AM/aeimate_logo.png"),
    thumbnail: projectAssetUrl("AM/aeimate_logo.png"),
    aspectRatio: "16/10",
    previewImages: [
      projectAssetUrl("AM/Plan Table.png"),
      projectAssetUrl("AM/AI Chat.png"),
      projectAssetUrl("AM/Behind 49 Specialist with Each specific models.png"),
      projectAssetUrl("AM/Behind How Chat Works.png"),
      projectAssetUrl("AM/Behind Providers Model.png"),
      projectAssetUrl("AM/Behind the work Admin.png")
    ],
    links: [
      { label: "Visit Website", href: "https://aeimate.nngtw.com/", primary: true }
    ],
    metrics: {
      label: "ARCHITECTURE",
      value: "49 SPECIALIST MULTI-WORKER PIPELINE"
    },
    technologies: ["Next.js", "TypeScript", "Tailwind CSS", "OpenAI API", "Python", "Multi-Agent System", "Supabase"],
    highlights: [
      "7-Stage Distributed AI Multi-Worker Pipeline with 49 Specialized Domain Agents",
      "Living Activity Record converting daily actions into long-term personal analytics and feedback loops",
      "Context-Aware Distraction Interventions evaluating sustained effort before interrupting",
      "Goal Hierarchy structure connecting immediate daily tasks to overarching lifelong milestones (Goal → Milestones → Projects → Tasks)"
    ],
    isSelectedWork: true,
    caseStudy: {
      overview: {
        id: "overview",
        label: "01 — Overview & Philosophy",
        content: {
          sections: [
            {
              title: "The Problem",
              body: "Most productivity tools treat tasks as isolated items. Daily life is dynamic — priorities change, routines evolve, distractions appear, and progress is influenced by what actually happens throughout the day. AeiMate explores a more adaptive approach: connecting tasks, routines, activities, personal goals, and progress within one unified workspace."
            },
            {
              title: "The Philosophy",
              body: "Combines deterministic execution for predictable tasks (timers, schedules, app blocks, rule-based triggers) with AI-assisted decision making (interpreting context, evaluating priorities, roadmap generation) while keeping the human in control."
            },
            {
              title: "Key Product Goals",
              bullets: [
                "Reduce Distraction: Intervene when distracting apps are opened during scheduled work sessions; evaluate context (time, previous work duration, workload) to determine if a break is warranted.",
                "Intelligent Breaks: Suggest appropriate breaks according to sustained effort rather than treating interruptions as failure.",
                "Living Activity Record: Collect optional lightweight context throughout the day without constant interrogations.",
                "Activity to Feedback: Convert activities, completed sessions, and routines into long-term personal statistics and evolving patterns.",
                "Connect Daily Actions to Long-Term Goals: Structure: Goal -> Milestones -> Projects -> Tasks.",
                "Gamified Progression: Earn XP/points on meaningful tasks and milestone completions. Progress stats increase with consistency and decrease on repeated neglect.",
                "Reusable Systems: Allow users to export/share roadmaps and workflows as community templates.",
                "Open System: Extensible via external APIs."
              ]
            }
          ]
        }
      },
      design: {
        id: "design",
        label: "02 — Features & Mechanics",
        content: {
          sections: [
            {
              title: "Features Implemented",
              bullets: [
                "Task Management & Adaptive Queuing",
                "Daily Planning & Timetable Matrix",
                "Activity Tracking & Session Timers",
                "AI-Assisted Context Controls",
                "Personal Stats & Gamification Hub",
                "Manual Routine Maker & Template Builder"
              ]
            }
          ]
        }
      },
      implementation: {
        id: "implementation",
        label: "03 — Multi-Worker Architecture",
        content: {
          sections: [
            {
              title: "7-Stage Distributed AI Multi-Worker Pipeline",
              body: "A modular, multi-specialist routing pipeline ensuring low latency and specialized model selection for every query.",
              codeBlock: [
                "01 [Router]          -> Routes requests to appropriate domain specialists",
                "02 [Specialist]      -> 49 specialized domain agents with dedicated models",
                "03 [Planner]         -> Structures information into schedules and timetables",
                "04 [Reviewer]        -> Validates and optimizes generated workflows",
                "05 [Structured JSON] -> Converts results into validated UI data format",
                "06 [Memory]          -> Persists user preferences and progress context",
                "07 [Response]        -> The single user-facing worker that delivers the final message"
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
    statusType: "live",
    tags: ["UTILITY", "MOBILE TESTING", "DEVELOPER TOOLS", "ANDROID"],
    description: "A mobile browser-testing utility allowing developers to test responsive layouts, desktop viewport widths, and site behavior directly on Android phones when away from desktop workstations.",
    longDescription: "A mobile browser-testing utility allowing developers to test responsive layouts, desktop viewport widths, and site behavior directly on Android phones when away from desktop workstations.",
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
        label: "01 — Tooling Vision",
        content: {
          sections: [
            {
              title: "On-the-Go Responsive Testing",
              body: "A mobile browser-testing utility allowing developers to test responsive layouts, desktop viewport widths, and site behavior directly on Android phones when away from desktop workstations."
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
              title: "Testing Utilities",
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
        label: "03 — Native Android Architecture",
        content: {
          sections: [
            {
              title: "Custom WebView Stack",
              bullets: [
                "Dynamically injected viewport meta tag overrides",
                "Low memory footprint on Android OS"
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
    title: "WithEye (20/20/20 Reminder)",
    shortTitle: "WithEye",
    category: "COMPUTER VISION & ACCESSIBILITY",
    filterCategory: "ai",
    meta: { role: "Concept & prototype", platform: "Desktop (on-device CV)" },
    statusBadge: "EARLY CONCEPT",
    statusType: "dev",
    tags: ["COMPUTER VISION", "ACCESSIBILITY", "EXPERIMENTAL", "ERGONOMICS"],
    description: "A context-aware 20/20/20 eye break utility using on-device computer vision/cameras to verify whether the user is actively staring at the display, pausing unnecessary countdowns and verifying genuine distant gaze before completing breaks.",
    longDescription: "A context-aware 20/20/20 eye break utility using on-device computer vision/cameras to verify whether the user is actively staring at the display, pausing unnecessary countdowns and verifying genuine distant gaze before completing breaks.",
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
              title: "Context-Aware Eye Wellness",
              body: "A context-aware 20/20/20 eye break utility using on-device computer vision/cameras to verify whether the user is actively staring at the display, pausing unnecessary countdowns and verifying genuine distant gaze before completing breaks."
            }
          ]
        }
      },
      design: {
        id: "design",
        label: "02 — Privacy-First Design",
        content: {
          sections: [
            {
              title: "Local Edge Processing",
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
        label: "03 — Vision Engine",
        content: {
          sections: [
            {
              title: "Edge AI Architecture",
              bullets: [
                "Lightweight facial landmark and iris coordinate tracking",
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
    title: "Technical 3D Artist Showreel",
    shortTitle: "3D Showreel",
    category: "3D ART & REAL-TIME SHADING",
    filterCategory: "3d",
    meta: { role: "3D art, shading & lighting", year: "2024–2026", platform: "YouTube · 4K" },
    youtubeId: "wMPfjgD2la8",
    statusBadge: "SHOWREEL VIDEO",
    statusType: "live",
    tags: ["3D MODELING", "BLENDER", "UNREAL ENGINE", "SHADING", "SHOWREEL"],
    description: "Technical 3D modeling, PBR procedural texturing, real-time lighting, and asset optimization showreel showcasing high-fidelity environmental and hard-surface 3D assets.",
    longDescription: "Reagan's comprehensive Technical 3D Artist Showreel (2024–2026), highlighting hard-surface 3D modeling in Blender, procedural material graphs, real-time Unreal Engine 5 rendering, and performance-optimized topology for interactive games and XR.",
    thumbnail: projectAssetUrl("sr_thumbnail.jpg"),
    links: [
      { label: "Watch on YouTube", href: "https://www.youtube.com/watch?v=wMPfjgD2la8", primary: true }
    ],
    metrics: {
      label: "FORMAT",
      value: "4K 60FPS SHOWREEL · YOUTUBE"
    },
    technologies: ["Blender 3D", "Unreal Engine 5", "Substance 3D Painter", "Geometry Nodes", "PBR Shading"],
    highlights: [
      "Hard-surface mechanical and architectural 3D modeling",
      "Real-time cinematic lighting and Lumen rendering in UE5",
      "Procedural shader creation and texture optimization workflows"
    ],
    caseStudy: {
      overview: {
        id: "overview",
        label: "01 — Showreel Overview",
        content: {
          sections: [
            {
              title: "Technical 3D Art & Shading",
              body: "A curated reel of real-time 3D assets, procedural shaders, lighting setups, and game-ready environment props built with Blender, Substance Painter, and Unreal Engine 5."
            }
          ]
        }
      },
      design: {
        id: "design",
        label: "02 — Asset Disciplines",
        content: {
          sections: [
            {
              title: "Core Showreel Disciplines",
              bullets: [
                "High-to-Low Poly baking workflows with clean normal map projections",
                "Procedural edge wear, grime, and grunge mask generation in Substance Painter",
                "Optimized draw-call budgets and LOD hierarchy generation"
              ]
            }
          ]
        }
      },
      implementation: {
        id: "implementation",
        label: "03 — Engine & Video Deliverables",
        content: {
          sections: [
            {
              title: "Production Pipeline",
              bullets: [
                "Blender 3D modeling & UV layout",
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
    title: "Flyku: AI Town Generation & Club Automation",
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
        label: "01 — Scope & Deliverables",
        content: {
          sections: [
            {
              title: "3,000+ AI Town Generation",
              body: "Location data -> Structured location prompts -> OpenAI Batch API -> Asset post-processing & Quality Control."
            },
            {
              title: "3,000+ Automated Club Asset Production",
              body: "Created 20 master background templates in Photoshop; built automated scripts via Antigravity to inject club logos, decals, and variations automatically."
            }
          ]
        }
      },
      design: {
        id: "design",
        label: "02 — Scripting & Templates",
        content: {
          sections: [
            {
              title: "Automated Variation System",
              bullets: [
                "20 Master background compositions with dynamic decal anchors",
                "Automated color grading and contrast normalization",
                "High-throughput batch export for mobile production builds"
              ]
            }
          ]
        }
      },
      implementation: {
        id: "implementation",
        label: "03 — Batch Architecture",
        content: {
          sections: [
            {
              title: "OpenAI Batch Execution",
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
    title: "Hunter: AI Building Facade Generation Pipeline",
    shortTitle: "Hunter AI Facades",
    category: "PROPTECH 3D PIPELINE",
    filterCategory: "ai",
    meta: { role: "AI workflow specialist", year: "2025 – present", platform: "SystemStar Infotech" },
    statusBadge: "PRODUCTION PIPELINE",
    statusType: "scale",
    tags: ["OPENAI BATCH API", "CITYENGINE", "FACADEWIZARD", "3D MODELING", "PROPTECH"],
    description: "Built automated pipeline taking multi-angle reference photos into OpenAI Batch API prompts and exporting structured assets into FacadeWizard and CityEngine for ~19,000 residential building facades.",
    longDescription: "At SystemStar Infotech India Pvt. Ltd., built an automated pipeline for Hunter real estate and 3D urban simulation. Processed multi-angle reference photos into structured OpenAI Batch API prompts and exported textured assets into FacadeWizard and Esri CityEngine for ~19,000 residential building facades.",
    links: [],
    metrics: {
      label: "SCALE DELIVERED",
      value: "~19,000 RESIDENTIAL FACADES"
    },
    technologies: ["OpenAI Batch API", "Esri CityEngine", "FacadeWizard", "Blender 3D", "Python"],
    highlights: [
      "Generated ~19,000 residential building facade textures for 3D procedural urban modeling",
      "Integrated directly into Esri CityEngine and FacadeWizard",
      "Automated perspective correction and architectural segmentation"
    ],
    isCompanyWork: true,
    caseStudy: {
      overview: {
        id: "overview",
        label: "01 — Pipeline Overview",
        content: {
          sections: [
            {
              title: "PropTech 3D Facades at Scale",
              body: "Multi-angle reference photos -> Prompt generation -> OpenAI Batch API -> FacadeWizard & CityEngine 3D building generation."
            }
          ]
        }
      },
      design: {
        id: "design",
        label: "02 — Facade Structuring",
        content: {
          sections: [
            {
              title: "Architectural Segmentation",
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
        label: "03 — 3D Procedural Integration",
        content: {
          sections: [
            {
              title: "CityEngine Pipeline",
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
    title: "HeatFleet: 3D Product Rendering & Visual QA",
    shortTitle: "HeatFleet 3D & QA",
    category: "3D RENDERING & UI/UX QA",
    filterCategory: "3d",
    meta: { role: "3D artist & visual QA", year: "2025 – present", platform: "SystemStar Infotech" },
    statusBadge: "PRODUCTION WORK",
    statusType: "live",
    tags: ["BLENDER 3D", "3D RENDERING", "MARKETING GRAPHICS", "UI/UX QA"],
    description: "Produced photorealistic 3D truck renderings, seasonal marketing assets, and served as primary UI/UX design tester for web and mobile interfaces.",
    longDescription: "At SystemStar Infotech India Pvt. Ltd., produced photorealistic 3D truck renderings in Blender 3D, created seasonal marketing graphics, and served as primary UI/UX design tester across web and mobile product releases.",
    links: [],
    metrics: {
      label: "CADENCE",
      value: "WEEKLY RELEASES"
    },
    technologies: ["Blender 3D", "PBR Lighting", "Marketing Graphics", "UI/UX QA"],
    highlights: [
      "Produced photorealistic 3D truck renderings and seasonal campaign visuals in Blender 3D",
      "Executed primary UI/UX design QA across web and mobile releases",
      "Maintained visual consistency across weekly production drops"
    ],
    isCompanyWork: true,
    caseStudy: {
      overview: {
        id: "overview",
        label: "01 — Role & Deliverables",
        content: {
          sections: [
            {
              title: "3D Product Visualization",
              body: "Created photorealistic 3D truck renders and seasonal marketing visuals in Blender 3D for product and campaign releases."
            },
            {
              title: "Web & Mobile UI/UX QA",
              body: "Reviewed weekly web and mobile builds as primary UI/UX design tester to catch layout, spacing, and visual polish issues before shipping."
            }
          ]
        }
      },
      design: {
        id: "design",
        label: "02 — Visual Standards",
        content: {
          sections: [
            {
              title: "Rendering & Review Focus",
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
        label: "03 — Release QA Workflow",
        content: {
          sections: [
            {
              title: "Weekly Production Cycle",
              bullets: [
                "Blender 3D asset rendering and look-dev sign-off",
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
    title: "Arkham Archives: Unreal Engine 5 Systems",
    shortTitle: "Arkham UE5 Systems",
    category: "GAMEPLAY SYSTEMS & REAL-TIME 3D",
    filterCategory: "games",
    meta: { role: "Game design & development intern", year: "Aug 2024 – Apr 2025", platform: "Unreal Engine 5 · Arkham Archives" },
    statusBadge: "PROFESSIONAL WORK",
    statusType: "live",
    tags: ["UNREAL ENGINE 5", "METAHUMAN", "GAMEPLAY SYSTEMS", "BLUEPRINTS", "MULTIPLAYER"],
    description: "Prototyped gameplay systems, currency loops, level layouts, MetaHuman character customization (body modifications & clothing swapping), and multiplayer replication testing in Unreal Engine 5.",
    longDescription: "At Arkham Archives (Game Design & Development Intern, Aug 2024 – Apr 2025), prototyped gameplay systems, currency loops, level layouts, MetaHuman character customization (body feature modifications and dynamic clothing swapping), and assisted with multiplayer replication testing in Unreal Engine 5.",
    links: [],
    metrics: {
      label: "ROLE",
      value: "GAME DESIGN & DEV INTERN"
    },
    technologies: ["Unreal Engine 5", "MetaHuman Creator", "Blueprints", "GitLab", "Multiplayer Replication"],
    highlights: [
      "Constructed MetaHuman character customization pipeline with real-time body morphing and clothing swapping",
      "Prototyped core gameplay loops, transaction/currency systems, and level layouts",
      "Assisted with multiplayer replication testing and collaborative GitLab workflows"
    ],
    isCompanyWork: true,
    caseStudy: {
      overview: {
        id: "overview",
        label: "01 — Project Scope",
        content: {
          sections: [
            {
              title: "Unreal Engine 5 Contributions",
              body: "Prototyped gameplay systems, currency loops, level layouts, MetaHuman character customization (body modifications & clothing swapping), and multiplayer replication testing."
            }
          ]
        }
      },
      design: {
        id: "design",
        label: "02 — Character Systems",
        content: {
          sections: [
            {
              title: "MetaHuman Customization",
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
        label: "03 — Blueprints & Networking",
        content: {
          sections: [
            {
              title: "Gameplay & Replication",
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
    title: "Lamzing Technologies: 200+ 3D Assets & XR",
    shortTitle: "Lamzing 3D & XR",
    category: "3D MODELING & INTERACTIVE XR",
    filterCategory: "3d",
    meta: { role: "3D designer", year: "Nov 2022 – Aug 2024", platform: "Lamzing Technologies" },
    statusBadge: "PROFESSIONAL WORK",
    statusType: "live",
    tags: ["3D MODELING", "BLENDER", "UNITY", "AR/VR", "EDPOLY MARKETPLACE"],
    description: "Created 200+ optimized 3D assets in Blender for AR/VR and the EdPoly educational marketplace; developed Unity VR experiences including the G20 Kerala Red Panda interactive showcase.",
    longDescription: "At Lamzing Technologies Pvt. Ltd. (3D Designer / Creative & Technical Associate, Nov 2022 – Aug 2024), created 200+ optimized 3D assets in Blender for AR/VR applications and the EdPoly educational marketplace, and developed interactive Unity VR showcases including the G20 Kerala Red Panda wildlife experience.",
    links: [],
    metrics: {
      label: "ASSET VOLUME",
      value: "200+ 3D ASSETS DELIVERED"
    },
    technologies: ["Blender 3D", "Unity", "Substance 3D", "EdPoly Marketplace", "VR / AR"],
    highlights: [
      "Created 200+ optimized 3D assets in Blender for educational AR/VR and the EdPoly marketplace",
      "Developed interactive Unity VR wildlife showcase for the G20 event in Kerala",
      "Produced commercial 3D product rendering animations and promotional media"
    ],
    isCompanyWork: true,
    caseStudy: {
      overview: {
        id: "overview",
        label: "01 — 3D Production Scope",
        content: {
          sections: [
            {
              title: "EdPoly 3D Marketplace & G20 VR",
              body: "Created 200+ optimized 3D assets in Blender for AR/VR and the EdPoly educational marketplace; developed Unity VR experiences including the G20 Kerala Red Panda interactive showcase."
            }
          ]
        }
      },
      design: {
        id: "design",
        label: "02 — Optimization",
        content: {
          sections: [
            {
              title: "Topology & Performance",
              bullets: [
                "Clean quad-dominant topology optimized for mobile AR/VR draw calls",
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
              title: "G20 Kerala Unity VR Showcase",
              bullets: [
                "Spatial audio and interactive wildlife behavior trees",
                "Smooth VR locomotion and direct physics grabbing"
              ]
            }
          ]
        }
      }
    }
  }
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
    title: "KingSummon — Identity",
    shortTitle: "KingSummon ID",
    category: "GAME BRANDING & UI",
    filterCategory: "games",
    meta: { role: "Logo, palette & HUD", platform: "Game identity" },
    statusBadge: "IDENTITY",
    statusType: "live",
    tags: ["BRANDING", "LOGO", "GAME UI"],
    description: "The crest-style logo, warm gold palette and HUD language for KingSummon — a royal chase game that had to read as playful and regal at once.",
    logo: projectAssetUrl("KS/ks_logo.png"),
    thumbnail: projectAssetUrl("KS/ks_logo.png"),
    links: [],
    technologies: ["Photoshop", "Aseprite", "Unity UI"],
    highlights: [
      "Crest logo that holds up as an app icon and a title card",
      "Gold-on-umber palette shared by the logo and the in-game HUD",
      "HUD timers, stamina bars and buttons drawn in one style",
    ],
    brand: {
      boardSlot: "gd-kingsummon-board",
      productSlug: "kingsummon",
      palette: [
        { hex: "#19130B", name: "Umber" },
        { hex: "#E7A333", name: "Crown gold" },
        { hex: "#8E551A", name: "Bronze" },
        { hex: "#CAB29E", name: "Parchment" },
      ],
    },
  },
  {
    id: "G2",
    discipline: "graphic",
    slug: "aeimate-identity",
    title: "AeiMate — Identity",
    shortTitle: "AeiMate ID",
    category: "PRODUCT BRANDING & UI",
    filterCategory: "products",
    meta: { role: "Logo, palette & interface", platform: "Product identity" },
    statusBadge: "IDENTITY",
    statusType: "live",
    tags: ["BRANDING", "LOGO", "UX/UI"],
    description: "A gold triquetra mark and a quiet dark interface for AeiMate — three linked loops for tasks, routines and goals.",
    logo: projectAssetUrl("AM/aeimate_logo.png"),
    thumbnail: projectAssetUrl("AM/aeimate_logo.png"),
    links: [{ label: "Visit Website", href: "https://aeimate.nngtw.com/", primary: true }],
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
    title: "SanaEase — Identity",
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

export const ALL_PROJECTS: ProjectItem[] = [...SELECTED_WORKS, ...OTHER_PROJECTS, ...GRAPHIC_PROJECTS];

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
        title: "Flyku: AI Town & Location Generation",
        subtitle: "3,000+ Unique Geographic Environments",
        description: "Engineered automated prompt pipelines and OpenAI Batch API jobs generating over 3,000 unique, location-aware background environments for a global running and fitness app.",
        metrics: "3,000+ Location Images",
        tags: ["OpenAI Batch API", "Prompt Engineering", "Quality Control"]
      },
      {
        title: "Flyku: Automated Club Asset Production",
        subtitle: "Automated Variation Pipeline across 3,000+ Clubs",
        description: "Developed automated scripting in Photoshop and Antigravity to inject club logos, decals, and variations across 20 master background templates for over 3,000 fitness clubs.",
        metrics: "3,000+ Clubs Automated",
        tags: ["Photoshop Scripting", "Batch Processing", "Branding"]
      },
      {
        title: "Hunter: AI Building Facade Generation",
        subtitle: "PropTech Facade Pipeline (~19,000 Facades)",
        description: "Built automated pipeline taking multi-angle reference photos into OpenAI Batch API prompts and exporting structured assets into FacadeWizard and CityEngine for 3D building generation.",
        metrics: "~19,000 Residential Facades",
        tags: ["CityEngine", "FacadeWizard", "AI Batch Generation"]
      },
      {
        title: "HeatFleet: 3D Product Rendering & QA",
        subtitle: "Commercial Vehicle Visuals & Design Validation",
        description: "Produced photorealistic 3D truck renderings, seasonal marketing assets, weekly news graphics, and served as primary UI/UX design tester validating web and mobile interfaces.",
        metrics: "Weekly Marketing Graphics & QA",
        tags: ["Blender 3D", "Marketing Design", "UI/UX QA"]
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
    description: "Developed gameplay systems, currency economies, and constructed MetaHuman character customization pipelines with body feature modifications and dynamic clothing swapping in Unreal Engine 5.",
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
        title: "Unreal Engine 5 Core Gameplay Loops",
        subtitle: "Economy, Currency & Level Mechanics",
        description: "Designed and implemented interactive gameplay systems, transaction/currency systems, and level layouts using Unreal Engine 5 visual scripting.",
        tags: ["Blueprints", "Gameplay Systems", "Level Design"]
      },
      {
        title: "MetaHuman Customization Pipeline",
        subtitle: "Dynamic Morphing & Clothing Swapping",
        description: "Constructed character customization pipelines allowing players to morph body features, facial structures, and dynamically swap clothing and accessories in real time.",
        tags: ["MetaHuman Creator", "Character Tech", "Modular Meshes"]
      },
      {
        title: "Multiplayer Systems & Git Collaboration",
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
    description: "Created 200+ optimized 3D models in Blender for AR/VR applications and the EdPoly educational marketplace, and developed interactive Unity VR showcases including the G20 Kerala Red Panda experience.",
    scaleMetric: {
      label: "ASSET VOLUME",
      value: "200+ 3D MODELS DELIVERED"
    },
    technologies: [
      "Blender 3D",
      "Unity",
      "Substance 3D",
      "EdPoly Marketplace",
      "VR / AR"
    ],
    deliverables: [
      {
        title: "EdPoly Educational 3D Marketplace",
        subtitle: "200+ Production-Ready 3D Models",
        description: "Modeled, sculpted, unwrapped, and textured 200+ high-quality 3D assets optimized with clean topology and efficient draw calls for educational AR/VR experiences.",
        metrics: "200+ 3D Assets",
        tags: ["Blender", "Topology Optimization", "Texturing"]
      },
      {
        title: "G20 Kerala Red Panda VR Showcase",
        subtitle: "Interactive VR Experience Demonstration",
        description: "Developed interactive Unity VR environment demonstrating real-time wildlife interactions, spatial audio, and user navigation for the G20 event in Kerala.",
        metrics: "G20 Event VR Showcase",
        tags: ["Unity VR", "Interactive Simulation", "Environment Design"]
      },
      {
        title: "Product Animations & Asset Pipelines",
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
    projectTitle: "Flyku: AI Town & Location Backgrounds",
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
    projectTitle: "Hunter: AI Building Facade Generation",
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
    projectTitle: "Flyku: Automated Club Asset Production",
    category: "BATCH AUTOMATION",
    role: "Automation Specialist",
    period: "2025 – Present",
    scaleMetric: "3,000+ CLUBS",
    description: "Automated Photoshop asset-generation combining 20 master background templates with club logos and decals across 3,000+ fitness clubs.",
    tags: ["Photoshop Scripting", "Batch Processing", "Antigravity AI"]
  },
  {
    id: "cp-04",
    slug: "heatfleet-3d-qa",
    company: "SystemStar Infotech",
    shortCompany: "SystemStar",
    projectTitle: "HeatFleet: 3D Product Rendering & QA",
    category: "3D RENDERING & QA",
    role: "3D Artist & Visual QA",
    period: "2025 – Present",
    scaleMetric: "WEEKLY RELEASES",
    description: "Produced photorealistic 3D truck renderings, seasonal marketing assets, and served as primary UI/UX design tester for web and mobile interfaces.",
    tags: ["Blender 3D", "Marketing Graphics", "UI/UX QA"]
  },
  {
    id: "cp-05",
    slug: "arkham-unreal-systems",
    company: "Arkham Archives",
    shortCompany: "Arkham",
    projectTitle: "Arkham: MetaHuman Character Customization",
    category: "CHARACTER SYSTEMS",
    role: "Game Design & Dev Intern",
    period: "2024 – 2025",
    scaleMetric: "METAHUMAN PIPELINE",
    description: "Constructed character customization pipelines allowing players to morph body features and dynamically swap clothing and accessories in real time.",
    tags: ["Unreal Engine 5", "MetaHuman Creator", "Modular Meshes"]
  },
  {
    id: "cp-06",
    slug: "arkham-unreal-systems",
    company: "Arkham Archives",
    shortCompany: "Arkham",
    projectTitle: "Arkham: Unreal Engine 5 Gameplay Systems",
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
    projectTitle: "EdPoly: 200+ Educational 3D Assets",
    category: "3D MODELING & MARKETPLACE",
    role: "3D Designer",
    period: "2022 – 2024",
    scaleMetric: "200+ 3D ASSETS",
    description: "Modeled, sculpted, and textured 200+ high-quality 3D assets in Blender optimized with clean topology for the EdPoly educational marketplace.",
    tags: ["Blender 3D", "Topology Optimization", "Texturing"]
  },
  {
    id: "cp-08",
    slug: "lamzing-3d-xr",
    company: "Lamzing Technologies",
    shortCompany: "Lamzing",
    projectTitle: "G20 Kerala Red Panda VR Showcase",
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
  return ALL_PROJECTS.find((p) => p.slug === slug);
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
