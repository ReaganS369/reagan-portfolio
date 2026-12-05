export const SEO_CONFIG = {
  baseUrl: 'https://reagan.nngtw.com',
  title: 'Reagan Sagolsem — Technical Artist · Game Developer · XR Creator',
  description:
    'Reagan Sagolsem designs and builds games, real-time 3D and XR — from the first sketch to the shipped build. Technical artist and game developer from Manipur, India; founder of NNGTW Studio.',
  keywords: [
    'Reagan Sagolsem',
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
    twitter: '@ReaganSagolsem',
  },
};

export const PERSON_SCHEMA = {
  '@type': 'Person',
  '@id': `${SEO_CONFIG.baseUrl}/#person`,
  name: 'Reagan Sagolsem',
  jobTitle: ['Technical Artist', 'Game Developer', 'XR Creator'],
  url: SEO_CONFIG.baseUrl,
  // A real photo (the /origin portrait in Storage), not the favicon.
  image: `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/nngtw-assets/profile/reagan_profile.png`,
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Manipur',
    addressCountry: 'IN',
  },
  worksFor: {
    '@id': `${SEO_CONFIG.baseUrl}/#organization`,
  },
  sameAs: [
    'https://nngtw.com',
    'https://www.linkedin.com/in/reagans369',
    'https://github.com/ReaganS369',
    'https://www.youtube.com/@reagans369',
  ],
};

export const ORGANIZATION_SCHEMA = {
  '@type': 'Organization',
  '@id': `${SEO_CONFIG.baseUrl}/#organization`,
  name: 'NNGTW Studio',
  url: 'https://nngtw.com',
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
