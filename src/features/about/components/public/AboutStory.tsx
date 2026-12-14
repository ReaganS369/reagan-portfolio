/** @format */

import { SectionHead } from '@/src/components/site/SectionHead';
import '../../styles/origin-page.css';
import '../../styles/about-story.css';

const LEAD =
  'My first Unity prototypes made me curious about every part of making a game, from writing the gameplay code to building the world it ran in.';

const PARAGRAPHS = [
  'Learning to model in 3D and work with real-time engines drew me toward technical art. At Manipur Technical University, I brought those interests together in KingSummon, a multiplayer strategy game I built for my final-year project.',
  'That same curiosity now takes me from game systems to interactive websites and production tools. Each project is a chance to see how the way something is built changes how it feels to use.',
];

export function AboutStory() {
  return (
    <section id="story" className="op-section about-story" aria-labelledby="origin-story-title">
      <div className="op-split">
        <SectionHead index="01" eyebrow="Background" id="origin-story-title" title="My Story" variant="bare" />

        <div className="about-story__body">
          <p className="about-story__lead">{LEAD}</p>

          <div className="about-story__columns">
            {PARAGRAPHS.map((paragraph) => (
              <p key={paragraph} className="about-story__paragraph">
                {paragraph}
              </p>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
