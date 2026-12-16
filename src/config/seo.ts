import { SOCIAL } from './site';

/**
 * Site-wide SEO facts. Every rule for using them is in docs/SEO_RULES.md.
 */
export const SEO_CONFIG = {
  baseUrl: 'https://reagan.nngtw.com',
  // ≤ 60 characters, name first (docs/SEO_RULES.md §1).
  title: 'Reagan Sagolsem — 3D Generalist & Game Developer',
  // 120–160 characters.
  description:
    'Reagan Sagolsem is a 3D generalist, technical artist and game developer from Manipur, India, building games, real-time 3D and XR from sketch to shipped build.',
  keywords: [
    'Reagan Sagolsem',
    'Reagan Sagolsem 3D generalist',
    'Reagan Sagolsem game developer',
    'Reagan designer',
    'Reagan technical artist',
    'Reagan technical 3D artist',
    'Reagan game developer',
    'Reagan animation',
    'Reagan XR',
    'Reagan Manipur',
    'Reagan NNGTW',
    'Reagan portfolio',
    'Reagan resume',
  ],
  author: {
    name: 'Reagan Sagolsem',
    url: 'https://reagan.nngtw.com',
  },
  social: {
    twitter: '@reagann369',
  },
};

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;

export const PERSON_SCHEMA = {
  '@type': 'Person',
  '@id': `${SEO_CONFIG.baseUrl}/#person`,
  name: 'Reagan Sagolsem',
  givenName: 'Reagan',
  familyName: 'Sagolsem',
  jobTitle: ['3D Generalist', 'Game Developer', 'Technical Artist', 'XR Creator'],
  description: SEO_CONFIG.description,
  url: SEO_CONFIG.baseUrl,
  // A real photo (the /origin portrait in Storage), not the favicon. Left
  // out, not broken, when the Storage URL isn't configured.
  ...(SUPABASE_URL
    ? { image: `${SUPABASE_URL}/storage/v1/object/public/nngtw-assets/profile/reagan_profile.png` }
    : {}),
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Manipur',
    addressCountry: 'IN',
  },
  knowsAbout: [
    '3D modelling',
    'Real-time 3D',
    'Game development',
    'Unreal Engine',
    'Unity',
    'Technical art',
    'XR',
    'Web and app development',
  ],
  worksFor: {
    '@id': `${SEO_CONFIG.baseUrl}/#organization`,
  },
  // From the site's own links (src/config/site.ts), so they never drift.
  sameAs: [
    SOCIAL.linkedin,
    SOCIAL.youtube,
    SOCIAL.instagram,
    SOCIAL.facebook,
    SOCIAL.x,
    SOCIAL.github,
    SOCIAL.studio,
  ],
};

export const ORGANIZATION_SCHEMA = {
  '@type': 'Organization',
  '@id': `${SEO_CONFIG.baseUrl}/#organization`,
  name: 'NNGTW Studio',
  url: SOCIAL.studio,
  founder: {
    '@id': `${SEO_CONFIG.baseUrl}/#person`,
  },
};

export const WEBSITE_SCHEMA = {
  '@type': 'WebSite',
  '@id': `${SEO_CONFIG.baseUrl}/#website`,
  url: SEO_CONFIG.baseUrl,
  name: 'Reagan Sagolsem Portfolio',
  publisher: {
    '@id': `${SEO_CONFIG.baseUrl}/#person`,
  },
};
