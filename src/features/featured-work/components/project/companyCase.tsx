/** @format */

'use client';

import type { CSSProperties } from 'react';
import Image from 'next/image';
import { Check, Clock, ImageIcon } from 'lucide-react';
import type { ProjectItem, ProjectPlaceholder } from '../../data/projectsData';
import { Block } from './media';
import './company.css';

/* =========================================================
   Company case studies (SystemStar client work).
   The real renders and screenshots are not here yet, so the hero is a
   drawing in the site's own colours and every image slot is a clean frame.
   "Replace later" shows in development only.
========================================================= */

const DEV = process.env.NODE_ENV !== 'production';

/* ---------- seeded random, so server and client draw the same city ---------- */

function seeded(seed: number) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

type Bldg = { x: number; w: number; h: number; home: boolean; tall: boolean; windows: { x: number; y: number }[] };

function city(seed: number, width: number, height: number, scale: number, gap: boolean): Bldg[] {
  const rnd = seeded(seed);
  const out: Bldg[] = [];
  let x = -8;
  while (x < width) {
    const w = 14 + rnd() * 30;
    const tall = rnd() < 0.08;
    const h = (tall ? 0.82 : 0.18 + rnd() * 0.42) * height * scale;
    const home = gap && !tall && rnd() < 0.28;
    const windows: { x: number; y: number }[] = [];
    if (gap && !home) {
      for (let wy = height - h + 8; wy < height - 6; wy += 10)
        for (let wx = x + 4; wx < x + w - 4; wx += 7) if (rnd() < 0.3) windows.push({ x: wx, y: wy });
    }
    out.push({ x, w, h, home, tall, windows });
    x += w + (gap ? 2 + rnd() * 3 : 0);
  }
  return out;
}

const SKY_W = 640;
const SKY_H = 400;
const SKY_BACK = city(11, SKY_W, SKY_H, 0.62, false);
const SKY_MID = city(23, SKY_W, SKY_H, 0.8, false);
const SKY_FRONT = city(7, SKY_W, SKY_H, 1, true);

function Skyline() {
  return (
    <div className="cs-ill cs-ill--sky">
      <svg viewBox={`0 0 ${SKY_W} ${SKY_H}`} preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
        <circle cx={SKY_W * 0.8} cy={SKY_H * 0.2} r={18} className="cs-moon" />
        {SKY_BACK.map((b, i) => (
          <rect key={`b${i}`} x={b.x} y={SKY_H - b.h} width={b.w} height={b.h} className="cs-bldg cs-bldg--back" />
        ))}
        {SKY_MID.map((b, i) => (
          <rect key={`m${i}`} x={b.x} y={SKY_H - b.h} width={b.w} height={b.h} className="cs-bldg cs-bldg--mid" />
        ))}
        {SKY_FRONT.map((b, i) =>
          b.home ? (
            <rect key={`f${i}`} x={b.x + 0.75} y={SKY_H - b.h + 0.75} width={b.w - 1.5} height={b.h} className="cs-bldg cs-bldg--home" />
          ) : (
            <g key={`f${i}`}>
              <rect x={b.x} y={SKY_H - b.h} width={b.w} height={b.h} className="cs-bldg cs-bldg--built" />
              {b.windows.map((w, j) => (
                <rect key={j} x={w.x} y={w.y} width={3} height={4} className="cs-win" />
              ))}
            </g>
          ),
        )}
      </svg>
      <ul className="cs-legend">
        <li>
          <span className="cs-key cs-key--built" aria-hidden="true" />
          Lit: built 3D models
        </li>
        <li>
          <span className="cs-key cs-key--home" aria-hidden="true" />
          Outlined: homes waiting for textures
        </li>
      </ul>
    </div>
  );
}

/* ---------- QA toolkit: a metro map of the zip hand-offs ---------- */

const STATIONS = [
  { id: 'shots', label: 'Screenshot taker', x: 12, y: 18 },
  { id: 'claude', label: 'Claude project', x: 86, y: 50 },
  { id: 'hub', label: 'Bug tracker', x: 46, y: 50, hub: true },
  { id: 'auto', label: 'Auto checks', x: 12, y: 82 },
  { id: 'live', label: 'Live test', x: 86, y: 82 },
];

function Metro() {
  return (
    <div className="cs-ill cs-ill--metro">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <path d="M12 18 H66 L86 50" className="cs-line cs-line--a" />
        <path d="M46 50 H86" className="cs-line cs-line--b" />
        <path d="M12 82 H30 L46 50" className="cs-line cs-line--c" />
        <path d="M46 50 L62 82 H86" className="cs-line cs-line--d" />
      </svg>
      {STATIONS.map((s) => (
        <span
          key={s.id}
          className={`cs-stop${s.hub ? ' cs-stop--hub' : ''}${s.x > 60 ? ' cs-stop--end' : ''}`}
          style={{ left: `${s.x}%`, top: `${s.y}%` }}
        >
          <span className="cs-stop__dot" aria-hidden="true" />
          <span className="cs-stop__label">{s.label}</span>
        </span>
      ))}
      <p className="cs-ill__note">Every hand-off is a zip file</p>
    </div>
  );
}

/* ---------- Heat Fleet: one master truck, four decal panels ---------- */

function Fleet() {
  return (
    <div className="cs-ill cs-ill--fleet">
      <svg viewBox="0 0 640 400" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
        <line x1="40" y1="300" x2="600" y2="300" className="cs-ground" />
        {/* tank body */}
        <rect x="70" y="150" width="330" height="120" rx="56" className="cs-truck" />
        {/* cab */}
        <path d="M410 270 V170 Q410 150 430 150 H500 Q520 150 532 172 L566 232 Q572 244 572 256 V270 Z" className="cs-truck" />
        <path d="M432 168 H494 Q506 168 514 182 L538 226 H432 Z" className="cs-glass" />
        {/* four decal panels */}
        <rect x="104" y="176" width="66" height="66" rx="8" className="cs-decal" />
        <rect x="182" y="176" width="66" height="66" rx="8" className="cs-decal" />
        <rect x="260" y="176" width="66" height="66" rx="8" className="cs-decal" />
        <rect x="442" y="236" width="40" height="24" rx="4" className="cs-decal" />
        {/* wheels */}
        {[130, 330, 500].map((cx) => (
          <g key={cx}>
            <circle cx={cx} cy="276" r="26" className="cs-wheel" />
            <circle cx={cx} cy="276" r="10" className="cs-hub" />
          </g>
        ))}
      </svg>
      <ul className="cs-legend">
        <li>
          <span className="cs-key cs-key--decal" aria-hidden="true" />
          4 decal panels from one SVG logo
        </li>
      </ul>
      <p className="cs-ill__note">OTT · SPI · RP90 × Bucket, Canopy, Bikini, Propane + RVT van = 13 renders</p>
    </div>
  );
}

/* ---------- NYC towers: three towers × three times of day ---------- */

type Time = 'noon' | 'dawn' | 'night';

/** One tower's silhouette, drawn in a 100 × 200 box. */
function TowerShape({ tower, time }: { tower: 0 | 1 | 2; time: Time }) {
  const lit = time === 'night';
  const windows: { x: number; y: number }[] = [];
  const shapes = [
    // Central Park Tower: a broad slab with a stepped side
    { body: 'M30 200 V40 H62 V20 H70 V200 Z', x0: 32, x1: 68, top: 44 },
    // Steinway Tower: very slender, stepping back to a point
    { body: 'M42 200 V30 Q48 10 54 4 Q58 10 58 30 V200 Z', x0: 44, x1: 56, top: 36 },
    // 432 Park Avenue: a plain square tube on a grid
    { body: 'M36 200 V16 H64 V200 Z', x0: 38, x1: 62, top: 20 },
  ][tower];
  if (lit) {
    const rnd = seeded(31 + tower * 7);
    for (let y = shapes.top; y < 196; y += 8) for (let x = shapes.x0; x < shapes.x1 - 2; x += 6) if (rnd() < 0.45) windows.push({ x, y });
  }
  return (
    <svg viewBox="20 0 60 200" preserveAspectRatio="xMidYMax meet" className={`cs-tower cs-tower--${time}`} aria-hidden="true" focusable="false">
      <path d={shapes.body} className="cs-tower__body" />
      {tower === 2 &&
        !lit &&
        [40, 70, 100, 130, 160].map((y) => <line key={y} x1="36" x2="64" y1={y} y2={y} className="cs-tower__band" />)}
      {windows.map((w, i) => (
        <rect key={i} x={w.x} y={w.y} width="2" height="3" className="cs-win" />
      ))}
    </svg>
  );
}

const TIMES: { id: Time; label: string }[] = [
  { id: 'noon', label: 'Noon' },
  { id: 'dawn', label: 'Dawn' },
  { id: 'night', label: 'Night' },
];

function Towers() {
  return (
    <div className="cs-ill cs-ill--towers">
      {TIMES.map((t) => (
        <div key={t.id} className={`cs-col cs-sky cs-sky--${t.id}`}>
          <div className="cs-col__row">
            {([0, 1, 2] as const).map((i) => (
              <TowerShape key={i} tower={i} time={t.id} />
            ))}
          </div>
          <span className="cs-col__label">{t.label}</span>
        </div>
      ))}
    </div>
  );
}

const ILLUSTRATIONS = { skyline: Skyline, metro: Metro, fleet: Fleet, towers: Towers } as const;

export function hasCompanyCase(project: ProjectItem) {
  return Boolean(project.client && project.illustration);
}

/** The drawing alone, for listing cards (legends hidden by .cs-card-art). */
export function CompanyArt({ project }: { project: ProjectItem }) {
  const Ill = project.illustration ? ILLUSTRATIONS[project.illustration] : null;
  if (!Ill) return null;
  return (
    <span className="cs-card-art" aria-hidden="true">
      <Ill />
    </span>
  );
}

/** Hero visual for a company case study (sits where the cover would). */
export function CompanyHero({ project }: { project: ProjectItem }) {
  const Ill = project.illustration ? ILLUSTRATIONS[project.illustration] : null;
  if (!Ill) return null;
  return (
    <div className="pj-hero__media cs-hero" role="img" aria-label={`${project.shortTitle ?? project.title}: diagram`}>
      <Ill />
    </div>
  );
}

/* ---------- body ---------- */

const TOWER_NAMES = ['Central Park Tower', 'Steinway Tower', '432 Park Avenue'];

function towerArt(label: string) {
  const tower = TOWER_NAMES.findIndex((n) => label.startsWith(n));
  const time = (['noon', 'dawn', 'night'] as Time[]).find((t) => label.toLowerCase().endsWith(t));
  if (tower < 0 || !time) return null;
  return <TowerShape tower={tower as 0 | 1 | 2} time={time} />;
}

function Placeholder({ item }: { item: ProjectPlaceholder }) {
  const art = towerArt(item.label);
  const time = art ? (['noon', 'dawn', 'night'] as Time[]).find((t) => item.label.toLowerCase().endsWith(t)) : undefined;
  return (
    <figure className={`cs-ph cs-ph--${(item.aspect ?? '16/9').replace('/', 'x')}`}>
      {/* REPLACE LATER: the real image is on Reagan's other PC. */}
      {item.src ? (
        <div className="cs-ph__frame">
          <Image src={item.src} alt={item.alt ?? item.label} fill sizes="(max-width: 768px) 100vw, 50vw" style={{ objectFit: 'cover' }} />
        </div>
      ) : (
        <div className={`cs-ph__frame${art ? ` cs-ph__frame--art cs-sky cs-sky--${time}` : ''}`} data-replace-later="true">
          {art ?? <ImageIcon size={24} strokeWidth={1.5} aria-hidden="true" className="cs-ph__icon" />}
          {DEV && <span className="cs-ph__dev">Replace later</span>}
        </div>
      )}
      <figcaption className="cs-ph__cap">
        <span className="cs-ph__label">{item.label}</span>
        {item.caption && <span className="cs-ph__sub">{item.caption}</span>}
      </figcaption>
    </figure>
  );
}

/** Towers: the render dashboard as a 3 × 3 shot tracker (tower × time of
    day), each cell a small drawing of that shot. It stands in for the nine
    renders until they are cleared for sharing. */
function ShotTracker() {
  return (
    <div className="cs-shots">
      <table className="cs-shots__table">
        <caption className="sr-only">Render tracker: three towers, each rendered at noon, dawn and night</caption>
        <thead>
          <tr>
            <th scope="col">
              <span className="sr-only">Tower</span>
            </th>
            {TIMES.map((t) => (
              <th key={t.id} scope="col">
                {t.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {TOWER_NAMES.map((name, i) => (
            <tr key={name}>
              <th scope="row">{name}</th>
              {TIMES.map((t) => (
                <td key={t.id}>
                  <span className={`cs-shot cs-sky cs-sky--${t.id}`} data-replace-later="true">
                    <TowerShape tower={i as 0 | 1 | 2} time={t.id} />
                    {DEV && <span className="cs-ph__dev">Replace later</span>}
                  </span>
                  <span className="cs-shot__state">
                    <Check size={14} aria-hidden="true" />
                    Rendered
                  </span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="cs-gallery__note">The final renders are added once cleared for sharing; the drawings mark each shot.</p>
    </div>
  );
}

function Pipeline({ project }: { project: ProjectItem }) {
  const steps = project.pipeline?.steps ?? [];
  if (steps.length === 0) return null;
  // Whole rows on desktop: 4 → 4, 6 → 3 + 3, 7 → 4 + 3.
  const cols = steps.length <= 4 ? Math.max(steps.length, 1) : steps.length % 3 === 0 ? 3 : 4;
  return (
    <Block title={project.pipeline?.title ?? 'Pipeline'} kicker="Pipeline" id="pj-pipeline">
      <ol className="cs-pipe" style={{ '--cols-wide': cols } as CSSProperties}>
        {steps.map((s, i) => {
          const next = s.status === 'next';
          const rowEnd = (i + 1) % cols === 0;
          return (
            <li key={s.title} className={`cs-step${next ? ' cs-step--next' : ''}${rowEnd ? ' cs-step--row-end' : ''}`}>
              <span className="cs-step__num" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              <h3 className="cs-step__title">{s.title}</h3>
              <p className="cs-step__detail">{s.detail}</p>
              <span className="cs-step__state">
                {next ? <Clock size={14} aria-hidden="true" /> : <Check size={14} aria-hidden="true" />}
                {next ? 'Next' : s.status === 'built' ? 'Built' : 'Done'}
              </span>
            </li>
          );
        })}
      </ol>
    </Block>
  );
}

export function CompanyTemplate({ project }: { project: ProjectItem }) {
  const towers = project.illustration === 'towers';
  const did = project.whatWeDid?.length ? (
    <Block title="What I did" kicker={project.meta?.role ?? 'Role'} id="pj-did">
      <ul className="pj-list pj-did">
        {project.whatWeDid.map((b) => (
          <li key={b}>{b}</li>
        ))}
      </ul>
    </Block>
  ) : null;
  return (
    <>
      {towers ? (
        // No renders to show yet: lead with how the set is made and tracked.
        <>
          <Pipeline project={project} />
          <Block title="Render tracker" kicker="Dashboard" id="pj-gallery">
            <ShotTracker />
          </Block>
          {did}
        </>
      ) : (
        <>
          {project.stats?.length ? (
            <Block title="By the numbers" kicker={project.client?.note ?? 'Scale'} id="pj-stats">
              <dl className="cs-stats">
                {project.stats.map((s) => (
                  <div key={s.label} className="cs-stat">
                    <dd>{s.value}</dd>
                    <dt>{s.label}</dt>
                  </div>
                ))}
              </dl>
            </Block>
          ) : null}
          {did}
          <Pipeline project={project} />
          {/* Production hides the grid while every slot is still a drawn
              frame (four empty boxes read as missing work); it comes back on
              its own once any slot has a real src. Development always shows it. */}
          {project.placeholders?.length && (DEV || project.placeholders.some((p) => p.src)) ? (
            <Block title="Inside the work" kicker="Screens and renders" id="pj-gallery">
              <div className="cs-gallery">
                {project.placeholders.map((p) => (
                  <Placeholder key={p.label} item={p} />
                ))}
              </div>
              {project.placeholders.some((p) => !p.src) && (
                <p className="cs-gallery__note">Client images are added once cleared for sharing. The drawings above show the set-up.</p>
              )}
            </Block>
          ) : null}
        </>
      )}

      {project.highlights?.length ? (
        <Block title="Why it works" kicker="Highlights" id="pj-beats">
          <ul className="pj-list">
            {project.highlights.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
        </Block>
      ) : null}

      {project.technologies?.length ? (
        <Block title="Built with" kicker="Tools" id="pj-stack">
          <ul className="pj-chips" aria-label="Tools and stack">
            {project.technologies.map((t) => (
              <li key={t} className="pj-chip">
                {t}
              </li>
            ))}
          </ul>
        </Block>
      ) : null}
    </>
  );
}
