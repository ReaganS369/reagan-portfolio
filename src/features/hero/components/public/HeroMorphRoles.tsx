/** @format */

/* eslint-disable @next/next/no-img-element */
'use client';

import { useEffect, useId, useRef } from 'react';
import { useReducedMotion } from 'motion/react';
import { getStorageUrl } from '@/src/lib/storage';
import type { HeroRole } from '../../types';

interface HeroMorphRolesProps {
  roles: HeroRole[];
  /** Seconds spent morphing between two roles. */
  morphDuration?: number;
  /** Seconds a role holds fully in view before the next morph starts. */
  cooldownDuration?: number;
  /** False while the loading screen or intro clip covers the page: the roles
      stay hidden (still in the layout and the HTML) and start their reveal
      the moment it turns true. */
  active?: boolean;
}

interface LayerRefs {
  container: HTMLDivElement;
  icon: HTMLImageElement | null;
  text: HTMLSpanElement | null;
  appliedRoleId: string | null;
}

function applyRoleToLayer(layer: LayerRefs, role: HeroRole) {
  if (layer.appliedRoleId === role.id) return;
  layer.appliedRoleId = role.id;

  if (layer.text) layer.text.textContent = role.title;
  if (layer.icon) layer.icon.src = getStorageUrl(role.icon_url);
}

export function HeroMorphRoles({
  roles,
  morphDuration = 1.2,
  cooldownDuration = 5,
  active = true,
}: HeroMorphRolesProps) {
  const reduced = useReducedMotion() ?? false;
  const uid = useId().replace(/:/g, '');
  const filterId = `morph-hero-${uid}`;

  const container1Ref = useRef<HTMLDivElement | null>(null);
  const icon1Ref = useRef<HTMLImageElement | null>(null);
  const text1Ref = useRef<HTMLSpanElement | null>(null);

  const container2Ref = useRef<HTMLDivElement | null>(null);
  const icon2Ref = useRef<HTMLImageElement | null>(null);
  const text2Ref = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const c1 = container1Ref.current;
    const c2 = container2Ref.current;
    if (!c1 || !c2 || roles.length === 0) return;
    // Nothing runs under the intro: both layers keep their opacity 0 inline
    // style, so the reveal below starts from nothing once it is gone.
    if (!active) return;

    const layer1: LayerRefs = {
      container: c1,
      icon: icon1Ref.current,
      text: text1Ref.current,
      appliedRoleId: null,
    };
    const layer2: LayerRefs = {
      container: c2,
      icon: icon2Ref.current,
      text: text2Ref.current,
      appliedRoleId: null,
    };

    // The lead layer already shows (base.css, from the server HTML; the role
    // line's entrance is the hero's CSS one): it stays as it is, with no
    // second reveal. Only a hidden lead layer gets the blur-in below.
    const shown = parseFloat(getComputedStyle(c2).opacity) >= 0.99;

    // Both layers start on the same role so the initial cooldown hold
    // shows one clean role (layer2 visible, layer1 hidden underneath);
    // layer2 only swaps to the next role once the first morph begins.
    applyRoleToLayer(layer1, roles[0]);
    applyRoleToLayer(layer2, roles[0]);

    let index = 0;
    let morph = 0;
    let cooldown = cooldownDuration;
    let lastTime: number | null = null;
    let animationFrameId = 0;
    // First reveal on load: the same blur + opacity ramp the role switch uses,
    // played on layer 2 alone (the role line itself is always in the layout,
    // so nothing below it moves). Skipped for reduced motion.
    let intro = reduced || shown ? 1 : 0;

    const setStyles = (fraction: number) => {
      const safeFraction = Math.max(fraction, 0.0001);
      layer2.container.style.filter = `blur(${Math.min(8 / safeFraction - 8, 100)}px)`;
      layer2.container.style.opacity = `${Math.pow(fraction, 0.4) * 100}%`;

      const invertedFraction = Math.max(1 - fraction, 0.0001);
      layer1.container.style.filter = `blur(${Math.min(8 / invertedFraction - 8, 100)}px)`;
      layer1.container.style.opacity = `${Math.pow(1 - fraction, 0.4) * 100}%`;

      applyRoleToLayer(layer1, roles[index % roles.length]);
      applyRoleToLayer(layer2, roles[(index + 1) % roles.length]);
    };

    const doMorph = () => {
      morph -= cooldown;
      cooldown = 0;

      let fraction = morph / morphDuration;
      if (fraction > 1) {
        cooldown = cooldownDuration;
        fraction = 1;
      }

      setStyles(fraction);

      if (fraction === 1) {
        index++;
      }
    };

    const doCooldown = () => {
      morph = 0;
      layer2.container.style.filter = 'none';
      layer2.container.style.opacity = '100%';
      layer1.container.style.filter = 'none';
      layer1.container.style.opacity = '0%';
    };

    const animate = (now: number) => {
      animationFrameId = requestAnimationFrame(animate);

      if (lastTime === null) lastTime = now;
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      if (intro < 1) {
        intro = Math.min(intro + dt / morphDuration, 1);
        const safe = Math.max(intro, 0.0001);
        layer2.container.style.filter = intro >= 1 ? 'none' : `blur(${Math.min(8 / safe - 8, 100)}px)`;
        layer2.container.style.opacity = `${Math.pow(intro, 0.4) * 100}%`;
        layer1.container.style.filter = 'none';
        layer1.container.style.opacity = '0%';
        return;
      }

      cooldown -= dt;

      if (roles.length > 1) {
        if (cooldown <= 0) doMorph();
        else doCooldown();
      } else {
        doCooldown();
      }
    };

    animationFrameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrameId);
  }, [roles, morphDuration, cooldownDuration, reduced, active]);

  const firstRole = roles[0];

  const layerStyle: React.CSSProperties = {
    position: 'absolute',
    top: 0,
    left: 0,
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    whiteSpace: 'nowrap',
    opacity: 0,
  };
  // The lead layer's opacity comes from base.css until the effect runs (shown
  // at once with no intro, hidden under the intro).
  const leadStyle: React.CSSProperties = { ...layerStyle, opacity: undefined };

  return (
    <>
      <svg
        width="0"
        height="0"
        style={{ position: 'absolute', pointerEvents: 'none' }}
      >
        <defs>
          <filter id={filterId}>
            <feColorMatrix
              in="SourceGraphic"
              type="matrix"
              values="1 0 0 0 0
                      0 1 0 0 0
                      0 0 1 0 0
                      0 0 0 25 -9"
            />
          </filter>
        </defs>
      </svg>

      <div
        className="hero-role-container"
        style={{ filter: `url(#${filterId})` }}
      >
        <div ref={container1Ref} className="hero-role-layer" style={layerStyle}>
          <img
            ref={icon1Ref}
            alt=""
            aria-hidden="true"
            className="hero-role-icon"
          />
          <span ref={text1Ref} />
        </div>
        {/* Layer 2 shows the first role, so it carries it in the markup from
            the first render (the text is in the DOM, and the icon is fetched
            while the intro still covers the page). The effect takes over from
            there. */}
        <div ref={container2Ref} className="hero-role-layer hero-role-layer--lead" style={leadStyle}>
          <img
            ref={icon2Ref}
            src={firstRole ? getStorageUrl(firstRole.icon_url) : undefined}
            alt=""
            aria-hidden="true"
            className="hero-role-icon"
          />
          <span ref={text2Ref}>{firstRole?.title}</span>
        </div>
      </div>
    </>
  );
}
