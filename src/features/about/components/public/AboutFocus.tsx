/** @format */

import { CURRENT_FOCUS } from '../../constants';
import { SectionHead } from '@/src/components/site/SectionHead';
import '../../styles/origin-page.css';
import '../../styles/about-focus.css';

export function AboutFocus() {
  return (
    <section id="current-focus" className="op-section about-focus" aria-labelledby="origin-focus-title">
      <div className="op-split">
        <SectionHead
          index="06"
          eyebrow="Right Now"
          id="origin-focus-title"
          title="What I’m Building"
          variant="bare"
        />

        <ul className="about-focus__list">
          {CURRENT_FOCUS.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.label} className="about-focus__item">
                <span className="about-focus__icon" aria-hidden>
                  <Icon size={20} strokeWidth={1.7} />
                </span>
                <span className="about-focus__label">{item.label}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
