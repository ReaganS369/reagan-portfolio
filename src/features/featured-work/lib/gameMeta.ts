/** @format */

import type { ProjectCredit, ProjectGameplayLoop, ProjectItem, ProjectLink } from '../data/projectsData';
import { getGallery } from './projectMedia';

/**
 * Game pages: everything the hero and the games list derive from a build's
 * data. One place, so the detail hero and the category list never disagree.
 * (Ported by hand from the unmerged games-template commit 4bdb437.)
 */

export type GameCta = {
  kind: 'play' | 'download' | 'store' | 'source';
  href: string;
  label: string;
  note?: string;
  /** Same-site file: a download, not a new tab. */
  download?: boolean;
};

const STORE = /itch\.io|play\.google\.com|apps\.apple\.com|store\.steampowered\.com|steampowered\.com|epicgames\.com|gamejolt\.com/i;

const CTA_LABEL: Record<GameCta['kind'], string> = {
  play: 'Play in the browser',
  download: 'Download',
  store: 'Get it on the store',
  source: 'Read the source',
};

/** The ONE primary action: an explicit `game.cta` → `build` → a download
    link → a store link → the source repo. */
export function getGameCta(project: ProjectItem): GameCta | null {
  const c = project.game?.cta;
  if (c) {
    return { kind: c.kind, href: c.href, label: c.label ?? CTA_LABEL[c.kind], note: c.note, download: c.kind === 'download' };
  }
  if (project.build) {
    const os = project.build.platform.match(/android|ios|windows|mac|linux/i)?.[0];
    const file = /apk/i.test(project.build.platform + project.build.href) ? 'APK' : (os ?? '');
    return {
      kind: 'download',
      href: project.build.href,
      label: `Download${file ? ` ${file}` : ''}${project.build.size ? ` · ${project.build.size}` : ''}`,
      note: project.build.version ? `Version ${project.build.version}` : undefined,
      download: true,
    };
  }
  const dl = project.links.find((l) => l.download);
  if (dl) return { kind: 'download', href: dl.href, label: dl.label, download: true };
  const store = project.links.find((l) => STORE.test(l.href));
  if (store) return { kind: 'store', href: store.href, label: store.label };
  const src = project.links.find((l) => /github\.com|gitlab\.com/i.test(l.href));
  if (src) return { kind: 'source', href: src.href, label: CTA_LABEL.source, note: project.firstVersion ? 'No public build yet. The open code is the first version.' : 'No public build yet. The code is open.' };
  return null;
}

/** Links other than the CTA (and the build it already covers). */
export function getGameSecondaryLinks(project: ProjectItem, cta: GameCta | null): ProjectLink[] {
  const taken = new Set([cta?.href, project.build?.href].filter(Boolean));
  return project.links.filter((l) => !taken.has(l.href));
}

export type GameFact = { k: string; v: string };

/** Platform · Input · Status · When: the hero's quick facts. */
export function getGameFacts(project: ProjectItem): GameFact[] {
  const platform = project.game?.platforms?.join(' · ') ?? project.build?.platform ?? project.meta?.platform;
  return [
    platform && { k: 'Platform', v: platform },
    project.controls?.input && { k: 'Input', v: project.controls.input },
    { k: 'Status', v: titleCase(project.statusBadge) },
    project.meta?.year && { k: 'When', v: project.meta.year },
  ].filter(Boolean) as GameFact[];
}

/** Hero "Tools": explicit, else the stack with its first entry large. */
export function getGameTools(project: ProjectItem): { name: string; techniques: string[] }[] {
  if (project.game?.tools?.length) return project.game.tools;
  const [main, ...rest] = project.technologies ?? [];
  return main ? [{ name: main, techniques: rest }] : [];
}

const STANDARD_CREDITS = ['Engine', 'Art & assets', 'Music & SFX'];

/** Rows a game should normally credit, matched loosely by label. */
const STANDARD_MATCH: Record<string, RegExp> = {
  Engine: /engine|unity|unreal|godot/i,
  'Art & assets': /art|asset|sprite|graphic|tile|font/i,
  'Music & SFX': /music|sfx|sound|audio/i,
};

/**
 * "Credits & sources". Role first. In development the standard rows a game
 * hasn't filled in yet show as "to confirm" so the gap is visible; on the
 * live site only confirmed rows render. Studio work (no `game.credits`)
 * shows the role only.
 */
export function getGameCredits(project: ProjectItem, dev: boolean): ProjectCredit[] {
  const own = project.game?.credits ?? [];
  const role: ProjectCredit[] = project.meta?.role ? [{ label: 'Role', value: `Reagan Sagolsem · ${project.meta.role}` }] : [];
  const missing: ProjectCredit[] =
    dev && project.game
      ? STANDARD_CREDITS.filter((label) => !own.some((c) => STANDARD_MATCH[label].test(c.label))).map((label) => ({
          label,
          value: 'Not filled in yet',
          todo: true,
        }))
      : [];
  return [...role, ...own, ...missing].filter((c) => dev || !c.todo);
}

export type GameMediaKind = 'loop' | 'gif' | 'video' | 'reel' | 'none';

/** What the gameplay slot shows: a loop (video or gif) → the trailer →
    the real screenshots as a reel → an empty, labelled slot. */
export function getGameMediaKind(project: ProjectItem): GameMediaKind {
  const loop = project.gameplayLoop;
  if (loop) return loopKind(loop) === 'gif' ? 'gif' : 'loop';
  if (project.youtubeId) return 'video';
  if (getGallery(project).length > 0) return 'reel';
  return 'none';
}

export function loopKind(loop: ProjectGameplayLoop): 'video' | 'gif' {
  return loop.kind ?? (/\.gif(\?|$)/i.test(loop.src) ? 'gif' : 'video');
}

/** Frame shape of the gameplay slot. */
export function isPortraitGame(project: ProjectItem): boolean {
  const aspect = project.gameplayLoop?.aspect ?? project.aspectRatio;
  return aspect === '9/16';
}

/** A real frame from the game for the list: the loop's poster, else the
    first screenshot, else (real-media builds only) the thumbnail. Never a
    generated slot. */
export function getGamePoster(project: ProjectItem): { src: string; alt: string } | null {
  if (project.gameplayLoop?.poster) return { src: project.gameplayLoop.poster, alt: `${project.title} gameplay` };
  const first = getGallery(project)[0];
  if (first) return { src: first.src, alt: first.alt };
  if (project.realMediaOnly && project.thumbnail && project.thumbnail !== project.logo) {
    return { src: project.thumbnail, alt: project.title };
  }
  return null;
}

/** One line: the build's summary, else the description's first sentence. */
export function getGameSummary(project: ProjectItem): string {
  return project.summary ?? project.description.split(/(?<=\.)\s+(?=[A-Z])/)[0] ?? '';
}

function titleCase(s: string) {
  return s
    .toLowerCase()
    .replace(/\b([a-z])/g, (m) => m.toUpperCase())
    .replace(/\b(Ui|Ux|Ai|Xr|Vr|Ar|Ue5|V\d+)\b/g, (m) => m.toUpperCase());
}
