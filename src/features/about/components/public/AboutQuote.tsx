/** @format */

import { Quote } from 'lucide-react';
import '../../styles/about-quote.css';

export function AboutQuote() {
  return (
    <figure className="about-quote">
      <Quote className="about-quote__mark" size={30} strokeWidth={1.6} aria-hidden />
      <blockquote className="about-quote__text">
        The most memorable experiences emerge when <em>code and design</em> operate as a single force.
      </blockquote>
    </figure>
  );
}
