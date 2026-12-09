/** @format */

import type { ReactNode } from 'react';
import type { ProjectItem } from '../../data/projectsData';
import { getHeroScreens, getScreenSet, splitCaption, type ScreenSet } from '../../data/screens';
import { DeviceMockup } from './DeviceMockup';

/* =========================================================
   DeviceShowcase — a build's hero: the lead screen on a phone and in a
   browser, overlapping. `set.lead` picks the front frame: mobile-first
   products put the phone in front and the browser behind it. Both come from
   the set's manifest (placeholders until real screens are captured).
   `overlay` sits over the browser screen (e.g. "Try it here").
========================================================= */

export function DeviceShowcase({
  set,
  host,
  overlay,
  className,
}: {
  set: ScreenSet;
  host?: string;
  overlay?: ReactNode;
  className?: string;
}) {
  const { desktop, phone } = getHeroScreens(set);
  if (!desktop && !phone) return null;
  const lead = set.lead ?? 'phone';
  const only = !desktop ? 'phone' : !phone ? 'desktop' : null;
  const cls = ['ds', `ds--lead-${lead}`, only && `ds--only-${only}`, className].filter(Boolean).join(' ');

  const desktopMock = desktop && (
    <DeviceMockup
      device="browser"
      className="ds__desktop"
      src={desktop.src}
      alt={`${set.product} on desktop: ${desktop.alt}`}
      label={splitCaption(desktop.caption)[0]}
      logo={set.logo}
      width={desktop.width}
      height={desktop.height}
      host={host ?? set.host}
      sizes="(max-width: 600px) 60vw, 640px"
      preload={lead === 'desktop'}
    >
      {overlay}
    </DeviceMockup>
  );
  const phoneMock = phone && (
    <DeviceMockup
      device="phone"
      className="ds__phone"
      src={phone.src}
      alt={`${set.product} on a phone: ${phone.alt}`}
      label={splitCaption(phone.caption)[0]}
      logo={set.logo}
      width={phone.width}
      height={phone.height}
      screenBg={phone.bg}
      tone={phone.tone}
      sizes="(max-width: 600px) 48vw, 280px"
      preload={lead === 'phone'}
      float={lead === 'phone'}
    />
  );

  return (
    <div className={cls}>
      {lead === 'phone' ? (
        <>
          {phoneMock}
          {desktopMock}
        </>
      ) : (
        <>
          {desktopMock}
          {phoneMock}
        </>
      )}
    </div>
  );
}

/** For the app hero's media slot (APP_HERO_MEDIA): the build's screen set. */
export function ScreenSetHero({ project }: { project: ProjectItem }) {
  const set = getScreenSet(project.slug);
  return set ? <DeviceShowcase set={set} /> : null;
}
