# Laser Focus Projects & Portfolio Archive (Extracted Master)

This document contains the complete project catalog, case study content, architecture, media references, and technical breakdowns extracted from the **Apply Laser Focus** codebase (`laser-focus-2026` and `career-master.md`).

---

## Table of Contents
1. [Featured Project 01: AeiMate](#1-aeimate)
2. [Featured Project 02: KingSummon](#2-kingsummon)
3. [Featured Project 03: SanaEase](#3-sanaease)
4. [Other Project 01: Arithmetic Destination](#4-arithmetic-destination)
5. [Other Project 02: Richingness](#5-richingness)
6. [Other Project 03: NngTest](#6-nngtest)
7. [Experimental Concept: WithEye (20/20/20 Reminder)](#7-witheye-202020-reminder)
8. [Professional Pipelines & Industry Work](#8-professional-pipelines--industry-work)
   - [Flyku: AI Town & Location Background Generation (3,000+ Assets)](#81-flyku-ai-town--location-background-generation)
   - [Flyku: Automated Club Asset Production (3,000+ Clubs)](#82-flyku-automated-club-asset-production)
   - [Hunter: Real Estate AI Building Facade Pipeline (19,000+ Facades)](#83-hunter-real-estate-ai-building-facade-pipeline)
   - [Arkham Archives: Unreal Engine 5 Gameplay & Character Customization](#84-arkham-archives-unreal-engine-5-gameplay--character-customization)
   - [Lamzing Technologies: 200+ 3D Assets & AR/VR Experiences](#85-lamzing-technologies-200-3d-assets--arvr-experiences)
9. [Media & Asset Inventory](#9-media--asset-inventory)

---

## 1. AeiMate

- **Category / Tags:** `AI`, `PRODUCT`, `GAMIFICATION`, `DEVELOPMENT`, `PRODUCTIVITY`, `AUTOMATION`
- **Status:** IN DEVELOPMENT (Completeness: ~3–4 / 10)
- **Live URL:** [https://aeimate.nngtw.com/](https://aeimate.nngtw.com/)
- **Logo:** `/Projects/AM/aeimate_logo.png`
- **Gallery & System Diagrams:**
  - `AI Chat.png`
  - `Plan Table.png`
  - `Behind the work Admin.png`
  - `Behind Providers Model.png`
  - `Behind How Chat Works.png`
  - `Behind 49 Specialist with Each specific models.png`

### Description & Philosophy
An AI-assisted life-management system combining task management, daily planning, activity tracking, and routine creation in one adaptive workspace.
- **The Problem:** Most productivity tools treat tasks as isolated items. Daily life is dynamic—priorities change, routines evolve, distractions appear, and progress is influenced by what actually happens throughout the day.
- **The Idea:** Combines deterministic execution for predictable tasks (timers, schedules, app blocks, rule-based triggers) with AI-assisted decision making (interpreting context, evaluating priorities, roadmap generation) while keeping the human in control.

### Key Goals
1. **Reduce Distraction:** Intervene when distracting apps are opened during scheduled work sessions; evaluate context (time, previous work duration, workload) to determine if a break is warranted.
2. **Intelligent Breaks:** Suggest appropriate breaks according to sustained effort rather than treating interruptions as failure.
3. **Living Activity Record:** Collect optional lightweight context throughout the day without constant interrogations.
4. **Activity to Feedback:** Convert activities, completed sessions, and routines into long-term personal statistics and evolving patterns.
5. **Connect Daily Actions to Long-Term Goals:** Structure: `Goal -> Milestones -> Projects -> Tasks`.
6. **Gamified Progression:** Earn XP/points on meaningful tasks and milestone completions. Progress stats increase with consistency and decrease on repeated neglect.
7. **Reusable Systems:** Allow users to export/share roadmaps and workflows as community templates.
8. **Open System:** Extensible via external APIs.

### Implementation & Architecture
- **Features Implemented:** Task Management, Daily Planning, Activity Tracking, AI-Assisted Controls, Personal Stats, Manual Routine Maker.
- **AI Multi-Worker Pipeline:**
  - `01 Router`: Routes requests to domain specialists.
  - `02 Specialist`: 49 specialized domain agents with dedicated models.
  - `03 Planner`: Structures information into schedules/timetables.
  - `04 Reviewer`: Validates and optimizes generated workflows.
  - `05 Structured Output`: Converts results to UI data format.
  - `06 Memory`: Persists user preferences and progress context.
  - `07 Response`: The single user-facing worker that delivers the final message.

---

## 2. KingSummon

- **Category / Tags:** `GAME DESIGN`, `GAMEPLAY`, `UNITY`, `MULTIPLAYER`, `STRATEGY`
- **Status:** IN DEVELOPMENT (Unity V1 Prototype; Unreal Engine V2 Planned)
- **Repository:** [https://github.com/ReaganS369/KingSummon](https://github.com/ReaganS369/KingSummon)
- **Context:** B.Tech Final-Year Project (Manipur Technical University)
- **Logo & Thumbnails:** `/Projects/KS/ks_logo.png`, `/Projects/KS/ks_thumbnail.png`
- **Gameplay Screenshots:**
  - `Menu.png`
  - `Explore.png`
  - `Reach Castle.png`
  - `King Attack.png`
  - `King Defend.png`
  - `In Zone.png`
  - `HUD Offline Multiplayer.png`
  - `Win.png`

### Description & Gameplay Loop
KingSummon is a 2D top-down multiplayer game inspired by the Manipuri childhood street game **"king-shwa"**. It adapts physical chasing rules into a digital multiplayer format with hidden roles, asymmetrical objectives, and territory control.
- **Game Loop:** `SETUP -> KING SELECTION -> RUNNERS ESCAPE -> CHASERS HUNT -> TEAM INTERACTIONS -> KING REACHES END / IS ELIMINATED -> WIN / LOSE`

### Team Rules & Mechanics
- **Runners (Blue Team):**
  - Begin from Runner starting line / safe zone.
  - One player is secretly designated as the King (voted or random).
  - Win condition: King reaches the end line safely.
  - Teammates who reach the end line can merge with the King into an Attack/Defend formation.
  - Runners can eliminate Chasers who trespass inside the Runner safe zone.
  - Broad minimap visibility of ally and enemy positions.
  - Temporary boosters: Speed Boosters, Shields.
- **Chasers (Red Team):**
  - Area between starting line and end line acts as Chaser zone.
  - Win condition: Eliminate the Runner King before the King reaches the goal.
  - Do NOT know which Runner is the King (hidden identity).
  - Eliminated if they enter the Runner safe zone.
  - Minimap visibility is restricted until Runners leave their safe zone.
  - Temporary abilities: Traps, Path Blockers.
- **Anti-Camping System:** Safe zones dynamically shrink or degrade over time, forcing movement and risk-taking.

### Technical Stack
- **Engine:** Unity (C#)
- **Systems:** Custom physics-driven top-down movement, secret King role manager, dynamic safe-zone collision boundaries, asymmetric minimap visibility renderer.

---

## 3. SanaEase

- **Category / Tags:** `PRODUCT`, `UX/UI`, `E-COMMERCE`, `DEVELOPMENT`, `LOCAL COMMERCE`
- **Status:** IN DEVELOPMENT (V2 MVP Live)
- **Live URL:** [https://sanaease.nngtw.com/](https://sanaease.nngtw.com/)
- **Figma Design V1:** [Figma Project Link](https://www.figma.com/design/6pw8m92s2S9UDcCPZ4GE1O/SanaEase-All?node-id=0-1&t=BQunTJ7ay2s5caAy2s5caAy1)
- **Logo & Thumbnails:** `/Projects/SE/se_logo.png`, `/Projects/SE/se_thumbnail.png`
- **Mobile/Web Screenshots:**
  - `Complete the order to gain trust.jpeg`
  - `Find Shops with Location.jpeg`
  - `Find Shops.jpeg`
  - `Find shop with Scanner 1.jpeg`
  - `Find shop with Scanner 2.jpeg`
  - `Place orders for your Customers.jpeg`
  - `Push notification Updates.jpeg`
  - `Share your shop to Customers.jpeg`

### Description & Product Vision
A multi-vendor and local commerce platform designed to bridge local neighborhood shops and customers through digital discovery, loyalty rewards, cashback, and QR connections.
- **Customer Flow:** `AUTHENTICATE -> DISCOVER -> BROWSE -> PRODUCT -> CART -> PURCHASE -> EARN REWARDS`
- **Seller Flow:** `REGISTER -> SELLER SETUP -> PRODUCT/INVENTORY MANAGEMENT -> CONFIGURE REWARD WALLET -> SELL`

### Technology Stack
- **Web Frontend:** Next.js (App Router), React, TypeScript, Tailwind CSS
- **Mobile Application:** React Native
- **Backend & Database:** Supabase (PostgreSQL, Realtime, Storage, Auth, Row Level Security), Prisma ORM
- **Key Modules:** Role-based authentication (Customer vs. Seller), persistent cart state engine, location-based shop discovery, seller reward wallet engine.

---

## 4. Arithmetic Destination

- **Category / Tags:** `GAMEPLAY`, `PUZZLE`, `MOBILE`, `UNITY`, `C#`
- **Status:** PLAYABLE PROTOTYPE (12 Playable Levels)
- **Repository:** [https://github.com/ReaganS369/Arithmetic-Destination](https://github.com/ReaganS369/Arithmetic-Destination)
- **Downloadable APK:** `/Projects/AD/AD1.apk`
- **Logo & Screenshots:** `/Projects/AD/ad_logo.png`, `/Projects/AD/ad_thumbnail.png`, `HUD.png`, `Menu.png`, `Death.png`, `Death 2.png`, `Win.png`

### Description
A mobile tile-based puzzle game prototype where character movement is dictated by solving arithmetic challenges within time limits. Players calculate valid moves along mathematical paths to reach destination tiles before the clock expires.

---

## 5. Richingness

- **Category / Tags:** `FINTECH`, `BUDGETING`, `PERSONAL FINANCE`, `WEB`
- **Status:** IN DEVELOPMENT (Early Base ~2/10)
- **Live URL:** [https://richingness.nngtw.com/](https://richingness.nngtw.com/)
- **Repository:** [https://github.com/ReaganS369/richingness](https://github.com/ReaganS369/richingness)

### Description
A budget and loan/borrowing management platform exploring a "borrow/lend-from-self" budgeting mechanism to account for dipping into personal savings and restoring financial health.

---

## 6. NngTest

- **Category / Tags:** `UTILITY`, `MOBILE TESTING`, `DEVELOPER TOOLS`
- **Status:** ~90% COMPLETE / READY TO TEST
- **Downloadable APK:** `/Projects/NT/NngTest.apk`

### Description
A mobile browser-testing utility allowing developers to test responsive layouts, desktop viewport widths, and site behavior directly on Android phones when away from desktop workstations.

---

## 7. WithEye (20/20/20 Reminder)

- **Category / Tags:** `COMPUTER VISION`, `ACCESSIBILITY`, `EXPERIMENTAL`
- **Status:** EARLY CONCEPT (~1/10)

### Description
A context-aware 20/20/20 eye break utility using on-device computer vision/cameras to verify whether the user is actively staring at the display, pausing unnecessary countdowns and verifying genuine distant gaze before completing breaks.

---

## 8. Professional Pipelines & Industry Work

### 8.1 Flyku: AI Town & Location Background Generation
- **Company:** SystemStar Infotech India Pvt. Ltd.
- **Scale:** **3,000+ unique, location-aware background images** generated via OpenAI Batch API.
- **Pipeline:** Location data -> Structured location prompts -> OpenAI Batch API -> Asset post-processing & Quality Control.

### 8.2 Flyku: Automated Club Asset Production
- **Company:** SystemStar Infotech India Pvt. Ltd.
- **Scale:** Asset generation across **3,000+ fitness clubs**.
- **Pipeline:** Created 20 master background templates in Photoshop; built automated scripts via Antigravity to inject club logos, decals, and variations automatically.

### 8.3 Hunter: Real Estate AI Building Facade Pipeline
- **Company:** SystemStar Infotech India Pvt. Ltd.
- **Scale:** **~19,000 residential building facades**.
- **Pipeline:** Multi-angle reference photos -> Prompt generation -> OpenAI Batch API -> FacadeWizard & CityEngine 3D building generation.

### 8.4 Arkham Archives: Unreal Engine 5 Gameplay & Character Customization
- **Company:** Arkham Archives (Game Design & Development Intern, Aug 2024 – Apr 2025)
- **Contributions:** Prototyped gameplay systems, currency loops, level layouts, MetaHuman character customization (body modifications & clothing swapping), and multiplayer replication testing.

### 8.5 Lamzing Technologies: 200+ 3D Assets & AR/VR Experiences
- **Company:** Lamzing Technologies Pvt. Ltd. (3D Designer, Nov 2022 – Aug 2024)
- **Contributions:** Created **200+ optimized 3D assets** in Blender for AR/VR and the EdPoly educational marketplace; developed Unity VR experiences including the G20 Kerala Red Panda interactive showcase.

---

## 9. Media & Asset Inventory

The following media assets are located in the Laser Focus public repository (`laser-focus-2026/public/Projects`):

| Project | File Path | Type |
|---|---|---|
| **Arithmetic Destination** | `/Projects/AD/AD1.apk` | Playable Android APK |
| | `/Projects/AD/ad_logo.png` | Brand Logo |
| | `/Projects/AD/ad_thumbnail.png` | Grid Thumbnail |
| | `/Projects/AD/HUD.png`, `Menu.png`, `Death.png`, `Death 2.png`, `Win.png` | Gameplay Screenshots |
| **AeiMate** | `/Projects/AM/aeimate_logo.png` | Brand Logo |
| | `/Projects/AM/AI Chat.png` | Chat Interface Screenshot |
| | `/Projects/AM/Plan Table.png` | Timetable / Schedule View |
| | `/Projects/AM/Behind 49 Specialist with Each specific models.png` | Architecture Diagram |
| | `/Projects/AM/Behind How Chat Works.png` | Pipeline Diagram |
| | `/Projects/AM/Behind Providers Model.png` | Model Provider Matrix |
| | `/Projects/AM/Behind the work Admin.png` | Admin Operations View |
| **KingSummon** | `/Projects/KS/ks_logo.png` | Brand Logo |
| | `/Projects/KS/ks_thumbnail.png` | Thumbnail |
| | `/Projects/KS/Explore.png`, `HUD Offline Multiplayer.png`, `In Zone.png` | Gameplay Screenshots |
| | `/Projects/KS/King Attack.png`, `King Defend.png`, `Menu.png`, `Reach Castle.png`, `Win.png` | Action & Loop Screenshots |
| **SanaEase** | `/Projects/SE/se_logo.png` | Brand Logo |
| | `/Projects/SE/se_thumbnail.png` | Thumbnail |
| | `/Projects/SE/Complete the order to gain trust.jpeg` | Order Trust Flow |
| | `/Projects/SE/Find Shops with Location.jpeg`, `Find Shops.jpeg` | Location Search Flow |
| | `/Projects/SE/Find shop with Scanner 1.jpeg`, `Find shop with Scanner 2.jpeg` | QR Scan Experience |
| | `/Projects/SE/Place orders for your Customers.jpeg` | Merchant Ordering Flow |
| | `/Projects/SE/Push notification Updates.jpeg` | Notification System |
| | `/Projects/SE/Share your shop to Customers.jpeg` | Merchant Marketing Flow |
| **NngTest** | `/Projects/NT/NngTest.apk` | Working Android APK |
| **Showreels** | `/Projects/sr_thumbnail.jpg` (YouTube ID: `wMPfjgD2la8`) | Video Showcase |
