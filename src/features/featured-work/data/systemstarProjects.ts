/** @format */

import type { ProjectItem } from './projectsData';

/* =========================================================================
   SYSTEMSTAR — client work Reagan did at SystemStar Infotech (2025 – 2026).

   Sources (read-only, 15 Dec 2026): Reagan's own status pages for the
   Manhattan 3D project and the QA toolkit (private Claude artifacts), the
   Heat Fleet render brief and templates in E:\SystemStar, and the overnight
   brief. The real renders and screenshots are on Reagan's other PC, so every
   image slot is a `placeholders` entry (drawn as a clean frame; "replace
   later" shows in development only).

   Public-copy rules: credit SystemStar only. Never name the end client's own
   customers (the dealers on Heat Fleet), people, internal URLs, ports,
   passwords or any residential list data.
========================================================================= */

const SYSTEMSTAR = { name: 'SystemStar Infotech', note: 'Client work at SystemStar Infotech' };

export const SYSTEMSTAR_PROJECTS: ProjectItem[] = [
  {
    id: 'S1',
    discipline: '3d',
    slug: 'manhattan-3d',
    title: 'Manhattan 3D: every building as its own model',
    shortTitle: 'Manhattan 3D',
    category: '3D CITY PIPELINE · 46,357 MODELS',
    filterCategory: '3d',
    client: SYSTEMSTAR,
    isCompanyWork: true,
    meta: { role: '3D pipeline developer', year: '2026', platform: 'GLB models · web 3D viewer · desktop tool' },
    statusBadge: 'IN PROGRESS · TEXTURING NEXT',
    statusType: 'dev',
    tags: ['3D CITY', 'GLB', 'OPEN DATA', 'PIPELINE', 'WEB VIEWER'],
    summary: 'All of Manhattan split into 46,357 separate building models, ready for texturing.',
    description:
      'A pipeline that turns all of Manhattan into separate 3D models: 46,357 buildings across 11 neighbourhoods, each saved as its own GLB, with 18,894 homes pulled out for texturing. A hybrid builder merges the NYC city model with OpenStreetMap, and a web viewer shows the whole island in one scene.',
    longDescription:
      'Client work at SystemStar. The NYC DoITT 3D city model is the base; OpenStreetMap fills in towers built since, but only as one-for-one swaps where it is better. Every building is cut out and saved as its own GLB, sorted by neighbourhood, and the homes are split into a second set, one model each, for photo-based AI texturing. A desktop Reference Picker lets a person choose one to three photos per home; texturing with Meshy is the next step and has not started.',
    illustration: 'skyline',
    stats: [
      { value: '46,357', label: 'Building models (GLB)' },
      { value: '11', label: 'Neighbourhoods, all of Manhattan' },
      { value: '18,894', label: 'Homes, one model each' },
      { value: '7,105', label: 'Buildings in Midtown, the largest set' },
    ],
    pipeline: {
      title: 'Five steps built, two to go',
      steps: [
        { title: 'Source data', detail: 'NYC DoITT 3D city model, plus OpenStreetMap for newer towers', status: 'done' },
        { title: 'Hybrid builder', detail: 'NYC first; OSM only as one-for-one swaps where it is better', status: 'done' },
        { title: 'Full-island viewer', detail: '11 neighbourhoods in one 3D scene in the browser', status: 'done' },
        { title: 'Building models', detail: 'Each building saved as its own GLB, by neighbourhood', status: 'done' },
        { title: 'Homes set', detail: '18,894 homes split out, one model each', status: 'done' },
        { title: 'Reference Picker', detail: 'Desktop tool: choose 1 to 3 photos per home', status: 'built' },
        { title: 'AI texturing', detail: 'Model + photo to Meshy', status: 'next' },
      ],
    },
    placeholders: [
      { label: 'Full-Manhattan viewer', caption: 'All 11 neighbourhoods in one scene', aspect: '16/9' },
      { label: 'Midtown close-up', caption: '7,105 separate building models', aspect: '4/3' },
      { label: 'Reference Picker', caption: 'Choosing photos for one home', aspect: '4/3' },
      { label: 'One building, one GLB', caption: 'A single model out of the set', aspect: '1/1' },
    ],
    links: [],
    metrics: { label: 'SCALE', value: '46,357 BUILDINGS · 11 NEIGHBOURHOODS' },
    whatWeDid: [
      'Built a hybrid builder: the NYC DoITT city model first, with OpenStreetMap used only for one-for-one swaps where it is newer or better.',
      'Cut the whole island into 46,357 separate GLB building models, sorted into 11 neighbourhood folders (368 MB in all).',
      'Split out 18,894 homes as their own models, grouped for texturing, and tested a Draco-compressed copy against them.',
      'Made a browser viewer that loads every neighbourhood into one 3D scene.',
      'Built a desktop Reference Picker: choose 1 to 3 photos per home from search, Street View or a Google Earth snip; they save next to the model.',
    ],
    technologies: ['NYC DoITT 3D city model', 'OpenStreetMap', 'glTF / GLB', 'Draco compression', 'Web 3D viewer', 'Meshy (planned)'],
    highlights: [
      'Every building is a separate, named GLB, so any one can be opened, swapped or textured alone',
      'Open data merged with care: the city model wins unless OpenStreetMap has a clearly better one-for-one match',
      'Homes are a second, separate set, sized for AI texturing from real photos',
      'Honest status: models and tools are built; no home has reference photos yet and texturing has not started',
    ],
    caseStudy: {
      overview: {
        id: 'overview',
        label: '01 — The goal',
        content: {
          sections: [
            {
              title: 'A city you can open one building at a time',
              body: 'City models usually come as large tiles, where one building can\u2019t be lifted out. This project turns Manhattan into 46,357 separate models so each building can be viewed, replaced or textured on its own.',
            },
            {
              title: 'Buildings per neighbourhood',
              stats: [
                { label: 'Midtown', value: '7,105' },
                { label: 'Upper East Side', value: '6,012' },
                { label: 'Harlem', value: '5,637' },
                { label: 'Greenwich Village & SoHo', value: '5,292' },
                { label: 'Upper West Side', value: '4,786' },
                { label: 'Washington Heights & Inwood', value: '4,542' },
                { label: 'East Village & Gramercy', value: '4,490' },
                { label: 'East Harlem', value: '3,277' },
                { label: 'Lower Manhattan', value: '2,956' },
                { label: 'Chelsea & Hudson Yards', value: '2,191' },
                { label: 'Central Park', value: '69' },
              ],
            },
          ],
        },
      },
      design: {
        id: 'design',
        label: '02 — The builder',
        content: {
          sections: [
            {
              title: 'Two sources, one rule',
              bullets: [
                'The NYC DoITT 3D city model is the base for every building.',
                'OpenStreetMap is used only to swap in a building one-for-one where it is better, such as towers finished after the city model.',
                'Each result is saved as its own GLB in its neighbourhood folder.',
              ],
            },
            {
              title: 'Homes as their own set',
              body: '18,894 homes are split out, one model each, so they can be matched with real photos and textured without touching the rest of the city.',
            },
          ],
        },
      },
      implementation: {
        id: 'implementation',
        label: '03 — Tools and next steps',
        content: {
          sections: [
            {
              title: 'Built so far',
              bullets: [
                'Full-island viewer: every neighbourhood in one browser 3D scene',
                'Reference Picker: a desktop tool to pick 1 to 3 photos per home and save them beside its model',
                'A Draco-compressed copy of the homes for size comparison',
              ],
            },
            {
              title: 'Next',
              body: 'Pick reference photos for each home, then send each model with its photo to Meshy for AI texturing. Neither step has started yet.',
            },
          ],
        },
      },
    },
  },
  {
    id: 'S2',
    discipline: '3d',
    slug: 'heat-fleet-render',
    title: 'Heat Fleet Render: a studio app for 900+ fleets',
    shortTitle: 'Heat Fleet Render',
    category: 'RENDER AUTOMATION · BLENDER',
    filterCategory: '3d',
    client: SYSTEMSTAR,
    isCompanyWork: true,
    meta: { role: '3D artist & pipeline developer', year: '2025 – 2026', platform: 'Local studio app · Blender · Photoshop' },
    statusBadge: 'IN PRODUCTION',
    statusType: 'scale',
    tags: ['BLENDER', 'RENDER AUTOMATION', 'PYTHON', 'DECALS', 'PHOTOSHOP'],
    summary: 'One local app that renders a branded truck fleet, hero image and flag for each of 900+ companies.',
    description:
      'A local studio app (Python servers with a browser UI) that drives Blender in the background to render a branded truck set for each heating-oil company on Heat Fleet: 13 truck images, a hero composite, a logo and a 3D flag, plus custom app assets. Worklists cover 900+ companies.',
    longDescription:
      'Client work at SystemStar for Heat Fleet. Each company on the platform needs the same set of images in its own colours and logo. Instead of building each one by hand, a studio app reads a worklist, puts the company\u2019s SVG logo on the four decal panels of one master truck model (DECAL SYSTEM v3.5) and renders every truck type in Blender\u2019s background mode, one render at a time. Photoshop builds the hero composite, and a 3D flag carries the logo. Earlier, the same role covered photoreal product renders, seasonal marketing graphics and UI checks on weekly releases.',
    illustration: 'fleet',
    stats: [
      { value: '900+', label: 'Companies on the worklists (923)' },
      { value: '13', label: 'Truck images per company' },
      { value: '4', label: 'Decal panels per truck, from one SVG' },
      { value: '1', label: 'Blender render at a time, in background mode' },
    ],
    pipeline: {
      title: 'From a worklist to a finished folder',
      steps: [
        { title: 'Worklists', detail: 'Five batches: 7, 168, 102, 157 and 489 companies', status: 'done' },
        { title: 'Studio: Trucks', detail: 'SVG logo on 4 decal panels; OTT, SPI and RP90 in Bucket, Canopy, Bikini and Propane, plus the RVT van', status: 'done' },
        { title: 'Studio: Hero', detail: 'Selected trucks composited on a background in Photoshop', status: 'done' },
        { title: 'Studio: Logo & flag', detail: 'Clean logo plus a 3D flag render', status: 'done' },
        { title: 'Studio: Custom app', detail: 'Asset sets sized for the company\u2019s app', status: 'done' },
        { title: 'Output', detail: 'One folder per company, named the same way every time', status: 'done' },
      ],
    },
    placeholders: [
      { label: 'Studio app: Trucks tab', caption: 'Worklist on the left, render queue on the right', aspect: '16/9' },
      { label: 'One company\u2019s truck set', caption: '13 renders from one master model', aspect: '16/9' },
      { label: 'Hero composite', caption: 'Trucks on a background, built in Photoshop', aspect: '16/9' },
      { label: 'Logo and 3D flag', caption: 'Same logo, rendered as a flag', aspect: '1/1' },
    ],
    links: [],
    metrics: { label: 'SCALE', value: '900+ COMPANIES · 13 TRUCKS EACH' },
    whatWeDid: [
      'Built the master truck model in Blender (DECAL SYSTEM v3.5) with four decal panels that take any company\u2019s SVG logo.',
      'Wrote a local studio app, Python servers with a browser UI, with four tabs: Trucks, Hero, Logo & Flag and Custom App.',
      'Set the render rules: Blender runs in background mode, one render at a time, with fixed size rules per image type.',
      'Automated hero composites in Photoshop and added a 3D flag render for each logo.',
      'Ran five worklists covering 923 companies, each ending in one tidy output folder.',
    ],
    technologies: ['Blender', 'Python', 'Browser UI', 'Photoshop', 'SVG decals', 'Illustrator'],
    highlights: [
      'One master model, many fleets: a company\u2019s logo goes on four decal panels from a single SVG',
      '13 truck images per company: OTT, SPI and RP90 in four body types, plus a repair van',
      'Background-mode Blender, one render at a time, so a long worklist runs unattended',
      'Same file names and folders for every company, ready to upload',
    ],
    caseStudy: {
      overview: {
        id: 'overview',
        label: '01 — The job',
        content: {
          sections: [
            {
              title: 'Hundreds of fleets, one look',
              body: 'Every heating-oil company on Heat Fleet gets trucks, a hero image and a flag in its own branding. The studio app turns that repeat work into a queue that runs unattended.',
            },
            {
              title: 'Per company',
              gridItems: [
                { title: 'Trucks', description: 'OTT, SPI and RP90 in Bucket, Canopy, Bikini and Propane, plus the RVT repair van: 13 images.' },
                { title: 'Hero', description: 'A composite of the trucks the company actually runs, on a fitting background.' },
                { title: 'Logo & flag', description: 'A clean logo file and a 3D flag render.' },
              ],
            },
          ],
        },
      },
      design: {
        id: 'design',
        label: '02 — Rules',
        content: {
          sections: [
            {
              title: 'Rules the app enforces',
              bullets: [
                'One Blender render at a time, always in background mode',
                'The logo is placed as an SVG decal on four panels',
                'Fixed size rules per image type',
                'Only the trucks a company actually runs go in its hero (at most three)',
              ],
            },
          ],
        },
      },
      implementation: {
        id: 'implementation',
        label: '03 — Built with',
        content: {
          sections: [
            {
              title: 'Studio app',
              body: 'Local Python servers with a browser UI. Each tab (Trucks, Hero, Logo & Flag, Custom App) reads the worklist, queues the jobs and writes the results into the company\u2019s folder.',
            },
            {
              title: 'Before the app',
              body: 'The same role started with photoreal truck renders, seasonal marketing graphics and UI checks on weekly web and mobile releases.',
            },
          ],
        },
      },
    },
  },
  {
    id: 'S3',
    discipline: 'app',
    slug: 'qa-toolkit',
    title: 'QA Toolkit: bug tracker, screenshots and auto checks',
    shortTitle: 'QA Toolkit',
    category: 'QA TOOLING · WEB',
    filterCategory: 'products',
    client: SYSTEMSTAR,
    isCompanyWork: true,
    meta: { role: 'QA tooling · design & development', year: '2026', platform: 'Local web apps · Node + Chrome' },
    statusBadge: 'BUILT · NOT HOSTED YET',
    statusType: 'dev',
    tags: ['QA', 'REACT', 'VITE', 'NODE', 'AUTOMATION', 'CLAUDE'],
    summary: 'Three local QA tools and a Claude project that pass work to each other as zip files.',
    description:
      'A website QA toolkit built in four phases: a bug tracker (React + Vite) as the hub, a screenshot taker and an automatic visual checker (Node + Chrome), and a live test view. The tools and a Claude project hand work to each other as zip files.',
    longDescription:
      'Client work at SystemStar. Testers needed one place for bugs, clear screenshots at every screen size and a way to spot what changed between releases. All four phases are built and run locally. Storage is local for now; a shared team mode on Supabase is built but not connected, and the toolkit is not hosted yet.',
    illustration: 'metro',
    stats: [
      { value: '4', label: 'Phases, all built' },
      { value: '3', label: 'Local tools plus a Claude project' },
      { value: '50', label: 'Screenshots per batch, with resume' },
      { value: '3', label: 'Screen sizes per automatic check' },
    ],
    pipeline: {
      title: 'How the work moves',
      steps: [
        { title: 'Screenshot taker', detail: 'Captures pages and pop-ups at many sizes, zips them for Claude', status: 'done' },
        { title: 'Claude project', detail: 'Turns screenshots into tasks under written rules, returns one zip', status: 'done' },
        { title: 'Bug tracker', detail: 'Imports the zip; the hub for every task', status: 'done' },
        { title: 'Auto checks', detail: 'Compares pages with the last run and sends changes to the tracker', status: 'done' },
        { title: 'Live test view', detail: 'Opens the live page beside a task, bug area highlighted', status: 'done' },
        { title: 'Team mode & hosting', detail: 'Supabase storage built, not connected; not hosted yet', status: 'next' },
      ],
    },
    placeholders: [
      { label: 'Bug tracker: dashboard', caption: 'Tasks by product and status', aspect: '16/9' },
      { label: 'Screenshot editor', caption: 'Crop, box, arrow and note', aspect: '16/9' },
      { label: 'Auto check: changes found', caption: 'Before and after, changed areas marked', aspect: '16/9' },
      { label: 'Live test view', caption: 'Live page beside the task', aspect: '16/9' },
    ],
    links: [],
    metrics: { label: 'STATUS', value: '4 PHASES BUILT · LOCAL' },
    whatWeDid: [
      'Bug tracker (React + Vite): tasks with priority, owner and lead; statuses from Assigned to Approved, with "Retest failed" sending a task back.',
      'Screenshots on every task (reference, before, after, design, short videos) with a crop, box, arrow and note editor, plus history and a dashboard per product.',
      'Screenshot taker (Node + Chrome): full-page and pop-up captures at many device sizes, in batches of 50 with resume, zipped for Claude.',
      'Automatic checks: screenshots test pages at phone, tablet and desktop, compares them with the last run and flags what changed; by button, on a schedule or from the command line.',
      'Live test view: the live page beside the task with the bug area highlighted, an error list, recorded steps and a bug report.',
    ],
    technologies: ['React 18', 'Vite', 'Node.js', 'Chrome automation', 'Supabase (team mode)', 'GitHub Actions', 'Claude'],
    highlights: [
      'Zip files are the contract: every tool can export or import, so nothing needs a shared server yet',
      'Safe by design: it never clicks Log out, Delete, Submit or Pay, and refuses production pages',
      'Looks at sites like a visitor and never touches the developers\u2019 code',
      'Ready for CI: a GitHub Actions file is written, waiting for the developers to add it',
    ],
    caseStudy: {
      overview: {
        id: 'overview',
        label: '01 — The problem',
        content: {
          sections: [
            {
              title: 'One place for bugs, proof for every fix',
              body: 'Bugs arrived as chat messages and loose screenshots. The toolkit gives each bug a page, a section and a screenshot trail from reference to approved, and catches visual changes between releases before a person has to.',
            },
          ],
        },
      },
      design: {
        id: 'design',
        label: '02 — The four phases',
        content: {
          sections: [
            {
              title: 'Phases',
              gridItems: [
                { title: '1 · Bug tracker', description: 'The hub: tasks, filters, statuses, screenshots with an editor, history, dashboard, zip export and import.' },
                { title: '2 · Screenshot taker', description: 'Live preview, full-page and pop-up captures at many sizes, batches of 50, "Pick parts", zip for Claude.' },
                { title: '3 · Automatic checks', description: 'Screenshots test pages, compares with the last run and flags changed areas for the tracker.' },
                { title: '4 · Live test view', description: 'The live site beside a task: highlight, inspect, errors, recorded steps and a report.' },
              ],
            },
          ],
        },
      },
      implementation: {
        id: 'implementation',
        label: '03 — Ground rules',
        content: {
          sections: [
            {
              title: 'Rules built in',
              bullets: [
                'Practice only on public test sites for now; company sites are on a never-check list',
                'Production is always checked by hand; the auto checker refuses it',
                'The screenshot taker never presses Log out, Delete, Submit, Pay or similar',
                'The screenshot taker only listens on the local machine',
              ],
            },
            {
              title: 'Still open',
              body: 'Choosing shared storage (the Supabase team mode is built), hosting, and adding the CI check to the developers\u2019 repos.',
            },
          ],
        },
      },
    },
  },
  {
    id: 'S4',
    discipline: '3d',
    slug: 'nyc-tower-renders',
    title: 'NYC towers: noon, dawn and night',
    shortTitle: 'NYC Tower Renders',
    category: 'ARCHITECTURAL RENDERING · LIGHTING',
    filterCategory: '3d',
    client: SYSTEMSTAR,
    isCompanyWork: true,
    meta: { role: '3D lighting & rendering', year: '2026', platform: 'Stills · render pipeline & dashboard' },
    statusBadge: 'RENDERED · IMAGES TO COME',
    statusType: 'dev',
    tags: ['ARCHITECTURE', 'LIGHTING', 'RENDERING', 'PIPELINE'],
    summary: 'Three Manhattan supertalls, each rendered at noon, dawn and night.',
    description:
      'Central Park Tower, Steinway Tower and 432 Park Avenue, each lit and rendered at noon, at dawn and at night: nine stills, made through a small render pipeline with a dashboard to track every shot.',
    longDescription:
      'Client work at SystemStar. Three of Manhattan\u2019s tallest towers, each rendered under the same three lighting set-ups: hard noon sun, low warm dawn light and a lit night scene. A render dashboard tracks which tower and time of day is done, so the set can be re-run as one batch.',
    illustration: 'towers',
    stats: [
      { value: '9', label: 'Final renders' },
      { value: '3', label: 'Towers' },
      { value: '3', label: 'Lighting set-ups: noon, dawn, night' },
    ],
    pipeline: {
      title: 'One set-up, nine shots',
      steps: [
        { title: 'Tower models', detail: 'Central Park Tower, Steinway Tower, 432 Park Avenue', status: 'done' },
        { title: 'Lighting set-ups', detail: 'Noon, dawn and night, shared by all three', status: 'done' },
        { title: 'Render pipeline', detail: 'Each tower × each time of day as one batch', status: 'done' },
        { title: 'Dashboard', detail: 'Tracks every shot and its status', status: 'done' },
      ],
    },
    placeholders: [
      { label: 'Central Park Tower · Noon', aspect: '9/16' },
      { label: 'Central Park Tower · Dawn', aspect: '9/16' },
      { label: 'Central Park Tower · Night', aspect: '9/16' },
      { label: 'Steinway Tower · Noon', aspect: '9/16' },
      { label: 'Steinway Tower · Dawn', aspect: '9/16' },
      { label: 'Steinway Tower · Night', aspect: '9/16' },
      { label: '432 Park Avenue · Noon', aspect: '9/16' },
      { label: '432 Park Avenue · Dawn', aspect: '9/16' },
      { label: '432 Park Avenue · Night', aspect: '9/16' },
    ],
    links: [],
    metrics: { label: 'OUTPUT', value: '3 TOWERS × 3 TIMES OF DAY' },
    whatWeDid: [
      'Set up three supertalls: Central Park Tower, Steinway Tower and 432 Park Avenue.',
      'Built three lighting set-ups (noon, dawn, night) and used the same ones on every tower.',
      'Rendered all nine shots through one pipeline, with a dashboard to track each shot.',
    ],
    technologies: ['3D rendering', 'Lighting', 'Render pipeline', 'Dashboard'],
    highlights: [
      'The same three lights on every tower, so the set reads as one series',
      'Night scenes with lit windows; dawn with low, warm side light',
      'Re-runnable: the whole set renders again as one batch',
    ],
  },
];
