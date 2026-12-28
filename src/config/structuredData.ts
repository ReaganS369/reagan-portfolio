/** @format */

/**
 * Page-level JSON-LD builders (schema.org). The site-wide graph — Person,
 * Organization, WebSite — lives in the root layout (src/config/seo.ts); every
 * node here points back at it by `@id`, never repeats it.
 * Rules: docs/SEO_RULES.md §2.
 */
import { SEO_CONFIG, PERSON_SCHEMA } from './seo';
import { metaDescription } from './pageMeta';

const BASE = SEO_CONFIG.baseUrl;
const PERSON = { '@id': PERSON_SCHEMA['@id'] };
const WEBSITE = { '@id': `${BASE}/#website` };

export type Crumb = { name: string; path: string };
export type JsonLdNode = Record<string, unknown>;

/** Absolute URL for a site path or an already-absolute URL. */
export function absUrl(pathOrUrl: string): string {
  if (/^https?:\/\//.test(pathOrUrl)) return pathOrUrl;
  return `${BASE}${pathOrUrl}`;
}

/** Home is always the first crumb; pass the rest in order, ending with this page. */
export function breadcrumbList(crumbs: Crumb[]): JsonLdNode {
  const all = [{ name: 'Home', path: '/' }, ...crumbs];
  const last = all[all.length - 1];
  return {
    '@type': 'BreadcrumbList',
    '@id': `${absUrl(last.path)}#breadcrumb`,
    itemListElement: all.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: absUrl(c.path),
    })),
  };
}

/** The WebPage node for a route (or a subtype: ProfilePage, ContactPage, CollectionPage). */
export function webPage({
  type = 'WebPage',
  path,
  name,
  description,
  image,
  crumbs,
  extra,
}: {
  type?: string;
  path: string;
  name: string;
  description: string;
  image?: string;
  crumbs?: Crumb[];
  extra?: JsonLdNode;
}): JsonLdNode {
  const url = absUrl(path);
  return {
    '@type': type,
    '@id': `${url}#webpage`,
    url,
    name,
    description: metaDescription(description),
    inLanguage: 'en',
    isPartOf: WEBSITE,
    author: PERSON,
    ...(image ? { primaryImageOfPage: { '@type': 'ImageObject', url: absUrl(image) } } : {}),
    ...(crumbs ? { breadcrumb: { '@id': `${url}#breadcrumb` } } : {}),
    ...extra,
  };
}

/** One build, as the schema type its discipline calls for (SEO_RULES §2).
    A 3D build with a live model on the page is a `3DModel`. */
export function projectWork({
  discipline,
  path,
  title,
  description,
  image,
  keywords,
  year,
  platforms,
  genre,
  images,
  isModel,
  producer,
  trailer,
}: {
  discipline: 'game' | '3d' | 'app' | 'graphic';
  path: string;
  title: string;
  description: string;
  image?: string;
  keywords?: string[];
  year?: string;
  platforms?: string[];
  genre: string;
  /** Every render on the page; the first is the share image. */
  images?: string[];
  isModel?: boolean;
  /** Organisation the work was made at/for (their IP), credited as producer. */
  producer?: string;
  /** A trailer hosted on this site (games). */
  trailer?: { src: string; poster: string; duration: string; uploadDate: string };
}): JsonLdNode {
  const url = absUrl(path);
  const type =
    discipline === 'game'
      ? 'VideoGame'
      : discipline === 'app'
        ? 'SoftwareApplication'
        : isModel
          ? '3DModel'
          : 'CreativeWork';
  const node: JsonLdNode = {
    '@type': type,
    '@id': `${url}#work`,
    name: title,
    url,
    description: metaDescription(description),
    creator: PERSON,
    author: PERSON,
    genre,
    mainEntityOfPage: { '@id': `${url}#webpage` },
  };
  const allImages = [...new Set([image, ...(images ?? [])].filter((x): x is string => !!x))].map(absUrl);
  if (allImages.length) node.image = allImages.length === 1 ? allImages[0] : allImages;
  if (type === '3DModel') node.encodingFormat = 'model/gltf-binary';
  if (producer) node.producer = { '@type': 'Organization', name: producer };
  if (keywords?.length) node.keywords = keywords.join(', ');
  if (year && /^\d{4}/.test(year)) node.dateCreated = year.slice(0, 4);
  if (platforms?.length) {
    if (type === 'VideoGame') node.gamePlatform = platforms;
    if (type === 'SoftwareApplication') node.operatingSystem = platforms.join(', ');
  }
  if (trailer && type === 'VideoGame') {
    node.trailer = {
      '@type': 'VideoObject',
      name: `${title} trailer`,
      description: metaDescription(description),
      thumbnailUrl: absUrl(trailer.poster),
      contentUrl: absUrl(trailer.src),
      duration: trailer.duration,
      uploadDate: trailer.uploadDate,
    };
  }
  if (type === 'SoftwareApplication') node.applicationCategory = 'Application';
  return node;
}

/** An ItemList of build URLs, for collection pages. */
export function itemList(path: string, items: { name: string; path: string }[]): JsonLdNode {
  return {
    '@type': 'ItemList',
    '@id': `${absUrl(path)}#list`,
    numberOfItems: items.length,
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      url: absUrl(it.path),
    })),
  };
}
