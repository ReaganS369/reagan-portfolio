/** @format */

import type { JsonLdNode } from '@/src/config/structuredData';

/**
 * One JSON-LD script for a page: its nodes in a single `@graph`. `<` is
 * escaped so no string in the data can close the script tag (Next's JSON-LD
 * guide). Server component; renders nothing visible. See docs/SEO_RULES.md §2.
 */
export function JsonLd({ nodes }: { nodes: JsonLdNode[] }) {
  const data = { '@context': 'https://schema.org', '@graph': nodes };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  );
}
