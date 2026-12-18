#!/usr/bin/env node
/**
 * SEO check (docs/SEO_RULES.md §7). Read-only: fetches every URL in the
 * sitemap from a running server and fails on any rule it breaks.
 *
 *   node scripts/seo-check.mjs                    # dev server on :3000
 *   node scripts/seo-check.mjs http://localhost:3005   # a `next start` build
 *
 * Exit code 1 when anything fails, so it can gate a deploy.
 */
const BASE = (process.argv[2] ?? 'http://localhost:3000').replace(/\/$/, '');
const SITE = 'https://reagan.nngtw.com';
const NAME = 'Reagan Sagolsem';
const NOINDEX = ['/avatar-gallery'];
const UA = 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)';

const dec = (s) =>
  s?.replace(/&amp;/g, '&').replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const get = async (path) => {
  const res = await fetch(BASE + path, { headers: { 'user-agent': UA }, redirect: 'manual' });
  return { status: res.status, text: await res.text() };
};

const failures = [];
const fail = (path, msg) => failures.push(`${path}  ${msg}`);

// robots.txt
const robots = (await get('/robots.txt')).text;
// Dev-only routes need no robots line once they're deleted; the NOINDEX loop below covers them while they exist.
for (const rule of ['Disallow: /api/', `Sitemap: ${SITE}/sitemap.xml`]) {
  if (!robots.includes(rule)) fail('/robots.txt', `missing "${rule}"`);
}

// sitemap
const sitemap = (await get('/sitemap.xml')).text;
const paths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)]
  .map((m) => m[1].replace(SITE, '') || '/')
  .filter((p) => !p.includes('/v2-assets/') && !/\.(png|jpe?g|webp)/.test(p));
if (paths.length < 10) fail('/sitemap.xml', `only ${paths.length} URLs`);
for (const p of paths) {
  if (NOINDEX.some((n) => p.startsWith(n)) || p.startsWith('/api/')) fail('/sitemap.xml', `lists non-public ${p}`);
}

const seenTitles = new Map();
const seenDescs = new Map();
for (const path of paths) {
  const { status, text: html } = await get(path);
  if (status !== 200) {
    fail(path, `status ${status} (sitemap URLs must be 200, never a redirect)`);
    continue;
  }
  const m = (re) => dec(html.match(re)?.[1] ?? null);
  const title = m(/<title[^>]*>([^<]*)<\/title>/);
  const desc = m(/<meta name="description" content="([^"]*)"/);
  const canonical = m(/<link rel="canonical" href="([^"]*)"/);
  const ogImage = m(/<meta property="og:image" content="([^"]*)"/);
  const twImage = m(/<meta name="twitter:image" content="([^"]*)"/);
  const robotsMeta = m(/<meta name="robots" content="([^"]*)"/);
  const h1 = (html.match(/<h1[\s>]/g) ?? []).length;
  const imgs = html.match(/<img\b[^>]*>/g) ?? [];
  const ld = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((x) => x[1]);

  if (!title) fail(path, 'no <title>');
  else {
    if (title.length > 60) fail(path, `title ${title.length} chars > 60: "${title}"`);
    if (!title.includes(NAME)) fail(path, `title lacks "${NAME}"`);
    if (seenTitles.has(title)) fail(path, `duplicate title with ${seenTitles.get(title)}`);
    seenTitles.set(title, path);
  }
  if (!desc) fail(path, 'no meta description');
  else {
    if (desc.length > 160 || desc.length < 70) fail(path, `description ${desc.length} chars (want 70–160)`);
    if (seenDescs.has(desc)) fail(path, `duplicate description with ${seenDescs.get(desc)}`);
    seenDescs.set(desc, path);
  }
  const want = SITE + (path === '/' ? '' : path);
  if (canonical !== want && canonical !== `${want}/`) fail(path, `canonical ${canonical} ≠ ${want}`);
  if (!ogImage) fail(path, 'no og:image');
  if (!twImage) fail(path, 'no twitter:image');
  if (robotsMeta?.includes('noindex')) fail(path, 'indexable page is noindex');
  if (h1 !== 1) fail(path, `${h1} <h1> (want exactly 1)`);
  const noAlt = imgs.filter((i) => !/\balt=/.test(i)).length;
  if (noAlt) fail(path, `${noAlt} <img> without an alt attribute`);

  const types = [];
  for (const raw of ld) {
    try {
      const j = JSON.parse(raw);
      for (const n of j['@graph'] ?? [j]) types.push(n['@type']);
    } catch {
      fail(path, 'JSON-LD does not parse');
    }
  }
  if (!types.includes('Person')) fail(path, 'site graph (Person) missing');
  if (path !== '/' && !types.includes('BreadcrumbList')) fail(path, 'no BreadcrumbList');
  if (/^\/builds\/[^/]+\/[^/]+$/.test(path) && !types.some((t) => ['VideoGame', 'SoftwareApplication', 'CreativeWork', '3DModel'].includes(t)))
    fail(path, 'build page has no VideoGame / SoftwareApplication / CreativeWork');
}

// Dev-only routes: noindex when they render at all (production 404s them).
for (const path of NOINDEX) {
  const { status, text } = await get(path);
  if (status === 200 && !/<meta name="robots" content="[^"]*noindex/.test(text)) fail(path, 'renders without noindex');
}

console.log(`Checked ${paths.length} sitemap URLs on ${BASE}.`);
if (failures.length) {
  console.log(`\n${failures.length} problem(s):`);
  for (const f of failures) console.log(`  ✗ ${f}`);
  process.exit(1);
}
console.log('All SEO rules pass.');
