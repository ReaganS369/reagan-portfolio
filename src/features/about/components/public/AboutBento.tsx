/** @format */

import { WHAT_I_DO } from '../../constants';
import { SectionHead } from '@/src/components/site/SectionHead';
import '../../styles/origin-page.css';
import '../../styles/about-bento.css';

export function AboutBento() {
  return (
    <section className="op-section about-bento">
      <SectionHead index="02" eyebrow="What I Do" title="Core Disciplines" variant="rule" />

      <ul className="about-bento__grid">
        {WHAT_I_DO.map((item) => {
          const Icon = item.icon;
          return (
            <li key={item.title} className="about-bento__item">
              <span className="about-bento__icon">
                <Icon size={22} strokeWidth={1.7} aria-hidden />
              </span>
              <div>
                <h3 className="about-bento__title">{item.title}</h3>
                <p className="about-bento__desc">{item.description}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
