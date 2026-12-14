/** @format */

import { FadeImage } from '../project/media';
import {
  UPCOMING_GAMES,
  UPCOMING_STATUS_LABEL,
  type UpcomingGame,
  type UpcomingMotif,
} from '../../data/upcomingGames';
import '../../styles/upcoming-games.css';

const MOTIFS: UpcomingMotif[] = ['horizon', 'routine', 'stars', 'grid'];

/**
 * "In the works" on /builds/game-development: planned games as poster cards.
 * The poster is real concept art when a game has some; otherwise a CSS-drawn
 * motif with a ghost index number (never generated art). Cards are not links
 * because a planned game has no build page yet. The grid fills rows of up to
 * three, so 3–6 planned games all read as a full block.
 */
function UpcomingCard({ game, index }: { game: UpcomingGame; index: number }) {
  const num = String(index + 1).padStart(2, '0');
  const motif = game.motif ?? MOTIFS[index % MOTIFS.length];
  return (
    <li className="ug-card">
      <span className={`ug-poster${game.art ? '' : ` ug-poster--${motif}`}`}>
        {game.art ? (
          <FadeImage src={game.art.src} alt={game.art.alt} sizes="(max-width: 900px) 92vw, 440px" fit="cover" />
        ) : (
          <span aria-hidden="true">
            <span className="ug-poster__motif" />
            <span className="ug-poster__num">{num}</span>
            <span className="ug-poster__genre">{game.genre}</span>
          </span>
        )}
        <span className="ug-chip">{UPCOMING_STATUS_LABEL[game.status]}</span>
      </span>

      <span className="ug-body">
        <span className="ug-top">
          <span className="ug-num">{num}</span>
          {game.studio && <span className="ug-studio">{game.studio}</span>}
        </span>
        <h3 className="ug-title">{game.title}</h3>
        <p className="ug-pitch">{game.pitch}</p>
        {game.concept && <p className="ug-concept">{game.concept}</p>}
        <dl className="ug-facts">
          <div className="ug-fact">
            <dt>Genre</dt>
            <dd>{game.genre}</dd>
          </div>
          <div className="ug-fact">
            <dt>Platforms</dt>
            <dd>{game.platforms.join(' · ')}</dd>
          </div>
          <div className="ug-fact">
            <dt>Engine</dt>
            <dd>{game.engine}</dd>
          </div>
        </dl>
      </span>
    </li>
  );
}

/** "Unreal Engine ×2 · Unity" and the union of platforms, from the data. */
function summarize(games: UpcomingGame[]) {
  const engines = new Map<string, number>();
  const platforms = new Set<string>();
  for (const g of games) {
    engines.set(g.engine, (engines.get(g.engine) ?? 0) + 1);
    g.platforms.forEach((p) => platforms.add(p));
  }
  return {
    engines: [...engines].map(([name, n]) => (n > 1 ? `${name} ×${n}` : name)),
    platforms: [...platforms],
  };
}

export function UpcomingGames({ games = UPCOMING_GAMES }: { games?: UpcomingGame[] }) {
  if (games.length === 0) return null;
  const { engines, platforms } = summarize(games);
  return (
    <>
      <div className="ug-intro">
        <p className="ug-lede">
          Ideas I&rsquo;m planning at NNGTW Studio. There are no dates or builds yet, only the direction. These are the
          worlds I keep coming back to between milestones.
        </p>
        <dl className="ug-strip">
          <div>
            <dt>Planned</dt>
            <dd>{games.length}</dd>
          </div>
          <div>
            <dt>Engines</dt>
            <dd>{engines.join(' · ')}</dd>
          </div>
          <div>
            <dt>Platforms</dt>
            <dd>{platforms.join(' · ')}</dd>
          </div>
        </dl>
      </div>
      <ul className="ug">
        {games.map((g, i) => (
          <UpcomingCard key={g.slug} game={g} index={i} />
        ))}
      </ul>
    </>
  );
}
