/** @format */

/**
 * Games that are planned but not built yet. They show as small typographic
 * cards in the "In the works" block on /builds/game-development.
 *
 * Adding a game = one entry here (+ a `docs/games/<slug>.md` planning note).
 * See docs/games/UPCOMING.md → "How to add a game".
 *
 * Source of truth for the current three: the NNGTW Studio site
 * (`nngtwS/src/lib/data/content.ts` → `plannedGames`).
 * When a game gets a real build, move it into projectsData.tsx and delete it
 * from this list.
 */

export type UpcomingMotif = 'horizon' | 'routine' | 'stars' | 'grid';

export type UpcomingGameStatus = 'planned' | 'concept' | 'prototyping';

export interface UpcomingGame {
  slug: string;
  title: string;
  genre: string;
  platforms: string[];
  engine: string;
  /** One line, shown on the card. */
  pitch: string;
  /** Two or three sentences: the idea behind it. Shown under the pitch. */
  concept?: string;
  /** CSS-drawn poster motif (no images). Defaults by position. */
  motif?: UpcomingMotif;
  status: UpcomingGameStatus;
  /** Who it's made under, e.g. "NNGTW Studio". */
  studio?: string;
  /** Real concept art only, never AI art. With none, the card stays typographic. */
  art?: { src: string; alt: string };
}

export const UPCOMING_STATUS_LABEL: Record<UpcomingGameStatus, string> = {
  planned: 'Planned',
  concept: 'Concept',
  prototyping: 'Prototyping',
};

export const UPCOMING_GAMES: UpcomingGame[] = [
  {
    slug: 'on-earth',
    title: 'On Earth',
    genre: 'Narrative exploration',
    platforms: ['PC', 'XR'],
    engine: 'Unreal Engine',
    pitch: 'A quiet walk across an Earth that nature has started to take back.',
    concept:
      'No people, no rush. You find the story in what humanity left behind, and your choices decide how the world remembers us.',
    motif: 'horizon',
    status: 'planned',
    studio: 'NNGTW Studio',
  },
  {
    slug: 'bored-zombie',
    title: 'Bored Zombie',
    genre: 'Casual comedy',
    platforms: ['Mobile', 'PC'],
    engine: 'Unity',
    pitch: 'Life as an undead office worker: commutes, meetings and lunch breaks.',
    concept:
      'The zombie genre as office comedy. A day of mundane tasks, played for laughs, with a little meaning hiding in the monotony.',
    motif: 'routine',
    status: 'planned',
    studio: 'NNGTW Studio',
  },
  {
    slug: 'the-vastness',
    title: 'The Vastness',
    genre: 'Space exploration',
    platforms: ['PC', 'VR'],
    engine: 'Unreal Engine',
    pitch: 'Drift through star systems in VR. It is about scale, solitude and wonder.',
    concept:
      'VR-first exploration of generated star systems. Minimal UI; the scale comes through sound and light.',
    motif: 'stars',
    status: 'planned',
    studio: 'NNGTW Studio',
  },
];
