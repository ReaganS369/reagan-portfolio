/** @format */

'use client';

import { useState } from 'react';
import { ArrowRight, Check, ChevronDown, CircleDashed, FlaskConical, Play } from 'lucide-react';
import type { GameBlock, GddSection, ProjectTrailer } from '../../data/gameDeepDive';
import { Filmstrip } from './galleries';
import { Block, FadeImage } from './media';
import './game-deep.css';

/** The trailer: a poster until it is clicked, then the browser's own player. */
export function GameTrailer({ trailer, title }: { trailer: ProjectTrailer; title: string }) {
  const [playing, setPlaying] = useState(false);
  return (
    <Block title="Trailer" kicker="Watch" id="pj-trailer">
      <div className={`pj-video gd-trailer${trailer.aspect === '9/16' ? ' gd-trailer--tall' : ''}`}>
        {playing ? (
          <video
            className="gd-trailer__video"
            src={trailer.src}
            poster={trailer.poster}
            controls
            autoPlay
            playsInline
            aria-label={`${title} trailer`}
          />
        ) : (
          <button type="button" className="pj-video__facade" onClick={() => setPlaying(true)}>
            <FadeImage src={trailer.poster} alt="" sizes={trailer.aspect === '9/16' ? '360px' : '(max-width: 1320px) 92vw, 1200px'} />
            <span className="pj-video__play" aria-hidden="true">
              <Play size={28} fill="currentColor" />
            </span>
            <span className="sr-only">{`Play the ${title} trailer, ${trailer.length}`}</span>
          </button>
        )}
      </div>
      <p className="gd-note">{[trailer.length, trailer.note].filter(Boolean).join(' · ')}</p>
    </Block>
  );
}

const STATE = {
  built: { label: 'Built', icon: Check },
  testing: { label: 'In testing', icon: FlaskConical },
  planned: { label: 'Planned', icon: CircleDashed },
} as const;

function Document({ sections }: { sections: GddSection[] }) {
  return (
    <div className="gd-doc">
      {sections.map((s, i) => (
        <details key={s.title} className="gd-doc__item" open={i === 0}>
          <summary className="gd-doc__summary">
            <span className="gd-doc__num" aria-hidden="true">
              {String(i + 1).padStart(2, '0')}
            </span>
            <h3 className="gd-doc__title">{s.title}</h3>
            <ChevronDown className="gd-doc__chevron" size={20} aria-hidden="true" />
          </summary>
          <div className="gd-doc__body">
            {s.body && <p className="pj-prose">{s.body}</p>}
            {s.bullets && (
              <ul className="pj-list">
                {s.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            )}
            {s.table && (
              <div className="gd-table" tabIndex={0} role="group" aria-label={`${s.title}, table`}>
                <table>
                  <thead>
                    <tr>
                      {s.table.head.map((h) => (
                        <th key={h} scope="col">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {s.table.rows.map((r) => (
                      <tr key={r[0]}>
                        {r.map((c, n) => (n === 0 ? <th key={n} scope="row">{c}</th> : <td key={n}>{c}</td>))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </details>
      ))}
    </div>
  );
}

function BlockBody({ block, title }: { block: GameBlock; title: string }) {
  switch (block.kind) {
    case 'steps':
      return (
        <ol className="gd-steps">
          {block.items.map((s, i) => (
            <li key={s.title} className="gd-step">
              <span className="gd-step__n" aria-hidden="true">
                {i + 1}
              </span>
              <h3 className="pj-card__title">{s.title}</h3>
              <p className="pj-card__body">{s.body}</p>
            </li>
          ))}
        </ol>
      );
    case 'cards':
      return (
        <ul className={`pj-grid gd-cards gd-cards--${block.columns ?? 3}`}>
          {block.items.map((c) => (
            <li key={c.title} className="pj-card gd-card">
              {c.image && (
                <span className="gd-card__media" style={{ aspectRatio: (block.ratio ?? '16/9').replace('/', ' / ') }}>
                  <FadeImage
                    src={c.image.src}
                    alt={c.image.alt}
                    sizes={block.columns === 2 ? '(max-width: 768px) 92vw, 640px' : '(max-width: 768px) 92vw, 420px'}
                  />
                </span>
              )}
              {c.tag && <span className="gd-card__tag">{c.tag}</span>}
              <h3 className="pj-card__title">{c.title}</h3>
              <p className="pj-card__body">{c.body}</p>
            </li>
          ))}
        </ul>
      );
    case 'changes':
      return (
        <ul className="gd-changes">
          {block.items.map((c) => (
            <li key={c.topic} className="gd-change">
              <h3 className="gd-change__topic">{c.topic}</h3>
              <p className="gd-change__from">
                <span>{block.labels[0]}</span>
                {c.from}
              </p>
              <ArrowRight className="gd-change__arrow" size={20} aria-hidden="true" />
              <p className="gd-change__to">
                <span>{block.labels[1]}</span>
                {c.to}
              </p>
            </li>
          ))}
        </ul>
      );
    case 'gallery':
      return <Filmstrip items={block.items} title={`${title}: ${block.title}`} frame={block.frame ?? 'none'} />;
    case 'gdd':
      return <Document sections={block.sections} />;
    case 'next':
      return (
        <ul className="gd-next">
          {block.items.map((n) => {
            const { label, icon: Icon } = STATE[n.state];
            return (
              <li key={n.title} className="gd-next__row">
                <span className={`gd-state gd-state--${n.state}`}>
                  <Icon size={14} aria-hidden="true" /> {label}
                </span>
                <h3 className="pj-card__title">{n.title}</h3>
                <p className="pj-card__body">{n.body}</p>
              </li>
            );
          })}
        </ul>
      );
  }
}

/** The long-form sections of a game page, in the order of its data. */
export function GameDeepDive({ blocks, title }: { blocks: GameBlock[]; title: string }) {
  return blocks.map((b) => (
    <Block key={b.id} title={b.title} kicker={b.kicker} id={b.id}>
      {b.lede && <p className="pj-prose">{b.lede}</p>}
      <BlockBody block={b} title={title} />
    </Block>
  ));
}
