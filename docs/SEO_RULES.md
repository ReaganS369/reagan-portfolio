# SEO rules

Portable: copy this file into any Next.js (App Router) project. Sections 1–7 are generic; the appendix maps them to this repo, so rewrite the appendix when you copy.

**Goal:** rank first for the owner's name, and keep every page indexable, described and linked as the site grows. Every new page and every change follows these rules. Run §7 before finishing any change that touches a route, its copy, its images or its headings.

## 1. Metadata on every route

Use Next's Metadata API (`export const metadata` or `generateMetadata`) in each `page.tsx`. Never hand-write `<meta>` tags. In this Next version `params` is a Promise: `const { slug } = await params`.

| Field | Rule |
|---|---|
| **Title** | Pattern `<Page> — <qualifier> \| <Full Name>`. The layout template adds `\| <Full Name>`, so a page sets only `<Page> — <qualifier>`. **At most 60 characters including the suffix.** The home title puts the name first and sets it with `absolute`. The name appears in every title. No two pages share a title. |
| **Description** | **70–160 characters**, whole sentences, written for a person who is choosing a result. Include the name and one or two role words when they fit naturally. Never stuff keywords. No two pages share a description. |
| **Canonical** | Every indexable route sets `alternates.canonical` to its own path. Never put a canonical in the root layout: every page would then point at the homepage. Dynamic routes use the one canonical URL, and any other URL that reaches the same content redirects there with a 308 (`permanentRedirect`). |
| **Open Graph / Twitter** | `og:title`, `og:description`, `og:url`, `og:image` and `twitter:card = summary_large_image` with `twitter:image`. The image is a local file in `public/` (or a generated `ImageResponse` route) and is ideally 1200×630. Never link to an image you don't control. |
| **Robots** | Indexable by default. Error pages, not-found pages, dev-only tools and admin screens set `robots: { index: false }` in metadata **and** are left out of the sitemap. |
| **`metadataBase`** | Set once in the root layout to the production origin, so relative canonical and OG URLs resolve correctly. |

Fitting titles: give the full wording first and shorter fallbacks after it (for example `fitTitle(full, short, shortest)`). Never cut a title mid-word.

## 2. Structured data (JSON-LD)

- **Site graph (root layout, every page):** `Person` + `Organization` + `WebSite`, each with a stable `@id` (`<origin>/#person`, `/#organization`, `/#website`).
  - `Person` has `name`, `givenName`, `familyName`, `jobTitle` (the roles you want to rank for, most important first), `description`, `url`, `image` (a real photo, never a logo), `address`, `knowsAbout` and `worksFor`.
  - `sameAs` lists the owner's real profiles (LinkedIn, GitHub, YouTube, studio site), **read from the site's own social constants** so they can't drift from the links in the footer.
- **Page graph (each page):** one `<script type="application/ld+json">` with a single `@graph`. Nodes refer to the site graph by `@id` and never repeat it.
  - Every page: a `WebPage` node (or a subtype: `ProfilePage` for the about page, `ContactPage`, `CollectionPage` for lists) with `isPartOf` set to the WebSite and `author` set to the Person.
  - Every page except home: a `BreadcrumbList` (Home › Section › Page). Its names match the visible labels.
  - Each project or build: a work node chosen by discipline. Games use `VideoGame` (with `gamePlatform`), apps and tools use `SoftwareApplication` (with `operatingSystem` and `applicationCategory`), and 3D, art and design use `CreativeWork` (a 3D build with a live model on the page is a `3DModel` with `encodingFormat`, and every render goes in `image`). Work made at or for another organisation (an employer's or client's IP, named on the page) credits it as `producer`. Each has `creator` and `author` set to the Person, plus `name`, `description`, `url`, `image`, `keywords` and `dateCreated` when they're known. The page's `WebPage.mainEntity` points at the work node.
  - List pages: an `ItemList` of the URLs they link to.
- **Facts only.** Never invent ratings, prices, offers, dates or review counts to earn a rich result. Google may warn that `SoftwareApplication` lacks `offers` and `aggregateRating`. Leave the warning; don't fake the data.
- **No client names or logos** in structured data for work done under an employer's NDA.
- **Escape it:** serialise with `JSON.stringify(data).replace(/</g, '\\u003c')` (see Next's JSON-LD guide). Render it with the shared `<JsonLd>` component, not ad-hoc script tags.

## 3. Headings and images

- **Exactly one `<h1>` per page.** It names the page's subject and matches the title's leading words in meaning. Section titles are `<h2>`, subsections `<h3>`. Never skip a level for looks; style with classes instead.
- Headings are real text, not images or canvas. An eyebrow or kicker above the h1 is a `<p>`, not a heading.
- **Every `<img>` has an `alt` attribute.**
  - **Content images** (screenshots, renders, a project's hero, a portrait; in this repo via `previewAlts` in the project data) get specific alt text that says what is shown and names the project, for example "KingSummon: the king defending the castle gate". Up to about 125 characters. Don't start with "image of".
  - **Decorative or duplicate images** use `alt=""`. That covers textures, backgrounds, a card image whose link already has visible text, and a thumbnail whose button has an `aria-label`. Never omit `alt`.
  - Don't stuff alt text with keywords or the owner's name on every image.
- Use `next/image` (or the project's wrapper) with real `width` and `height`. Use descriptive file names (`kingsummon-king-attack.webp`, not `IMG_0042.png`) for new assets.

## 4. Sitemap and robots

- `app/sitemap.ts` lists **every public, indexable URL** and nothing else: no redirects, no `noindex` pages, no API routes, no dev tools.
  - New routes and new projects appear automatically, because the sitemap is built from the same data the pages use. Never keep a hand-written list.
  - Each entry has a stable `lastModified` date (a constant you bump when content really changes, never `new Date()`). Give each entry its share image under `images` so it's in the image sitemap.
- `app/robots.ts` allows `/`, disallows `/api/` and every dev-only route that still exists, and points to the absolute sitemap URL. A disallow is not a noindex, so pages that must stay out of results also set `robots: { index: false }`.
- Dev-only pages return 404 in production (`notFound()` when `NODE_ENV === 'production'`).

## 5. Internal linking

- Every indexable page is reachable through normal `<a href>` links (`next/link`) within three clicks of the homepage. JS-only navigation, buttons and `onClick` routing don't count.
- Link text describes the target ("KingSummon case study", "All game builds"), never "click here".
- Each project page links back to its category and to the main list (breadcrumb), and onward to related and next/previous projects.
- The site header and footer link to every top-level section. The footer links to the owner's profiles (LinkedIn, GitHub), the same URLs as `sameAs`.
- When a URL changes, keep the old one as a 308 redirect to the new one. Never let a published URL 404.

## 6. Name ranking

- The full name appears in the home `<title>`, the home `<h1>` (or right beside it as visible text), the home description, `Person.name` and every page's title suffix.
- Use one spelling of the name everywhere, including the og:site_name, the footer, the alt text of the portrait and the `sameAs` profiles.
- The about or profile page (`ProfilePage` with `mainEntity` set to the Person) tells the story in plain text: where they're from, the roles they hold and what they've shipped. Search engines read text, not animation.
- Off-site (the owner does this, not code): the same name, photo and link back to the site on LinkedIn, GitHub, YouTube and the studio site. Verify the domain in Google Search Console and submit the sitemap.

## 7. How to check

Run all of these before finishing any change to a route, its metadata, headings or images.

```bash
# 1. Every sitemap URL against §1–§4 (dev server on :3000, or pass a `next start` URL).
#    Exit 1 on any failure: titles ≤ 60 and contain the name, descriptions 70–160 and unique,
#    canonical = own URL, og/twitter image, exactly one h1, alt on every img,
#    JSON-LD parses + Person + BreadcrumbList + a work node on build pages, robots + noindex rules.
node scripts/seo-check.mjs
node scripts/seo-check.mjs http://localhost:3005

# 2. Every page.tsx exports metadata or generateMetadata (no output = good)
grep -rL "export const metadata\|export async function generateMetadata\|permanentRedirect" src/app --include=page.tsx

# 3. No canonical in the root layout (no output = good)
grep -n "canonical" src/app/layout.tsx | grep -v "^.*//"

# 4. No hand-written meta tags or raw ld+json outside the JsonLd component and the root layout (no output = good)
grep -rn "<meta \|application/ld+json" src --include=*.tsx | grep -v "components/seo/JsonLd.tsx\|app/layout.tsx\|FeaturedWork.tsx"

# 5. Images without alt (no output = good; review each alt="" as decorative or not)
grep -rnE "<(img|Image|SlotImage|FadeImage)\b[^>]*>" src --include=*.tsx | grep -v "alt="

# 6. More than one h1 in a component tree: review each hit (one per page)
grep -rn "<h1" src --include=*.tsx

# 7. Robots and sitemap
curl -s localhost:3000/robots.txt
curl -s localhost:3000/sitemap.xml | grep -c "<loc>https://reagan.nngtw.com/[^v]"
```

Then validate one page of each type in Google's [Rich Results Test](https://search.google.com/test/rich-results) and the [Schema validator](https://validator.schema.org/) after deploying.

---

## Appendix A: this repo

| Rule | Where it lives |
|---|---|
| Site facts (base URL, home title, description, keywords) | `src/config/seo.ts` → `SEO_CONFIG` |
| Person / Organization / WebSite graph | `src/config/seo.ts` (rendered in `src/app/layout.tsx`) |
| Social profiles (`sameAs`, footer links) | `src/config/site.ts` → `SOCIAL` |
| Per-route metadata (title fit, description trim, canonical, OG/Twitter) | `src/config/pageMeta.ts` → `pageMetadata()`, `fitTitle()`, `metaDescription()`, `ogImage()` |
| Share images | `og-*` slots in `public/v2-assets/` via `ogImage(slot, fallback)`; the fallback is the generated card at `src/app/og/route.tsx` |
| Page JSON-LD builders | `src/config/structuredData.ts` → `webPage()`, `breadcrumbList()`, `projectWork()`, `itemList()` |
| JSON-LD renderer | `src/components/seo/JsonLd.tsx` |
| Sitemap / robots | `src/app/sitemap.ts`, `src/app/robots.ts` |
| Dev-only, noindex | `/api/*` (the `/avatar-gallery` dev page was removed in Dec 2026) |
| Redirect-only routes (no metadata needed) | `/builds/category/[category]`, old flat `/builds/<slug>` URLs |
| Check script | `scripts/seo-check.mjs` |

A new page: add `export const metadata = pageMetadata({ title, description, path, ogSlot })`, render `<JsonLd nodes={[webPage({...}), breadcrumbList([...])]} />`, give it one `<h1>`, and add it to `sitemap.ts` if it isn't data-driven. A new build is picked up by the sitemap, the metadata and the JSON-LD from `projectsData.tsx` automatically. Give it a `shortTitle` if `"<title> — <discipline> | Reagan Sagolsem"` is longer than 60 characters.

## Appendix B: before / after (v3, 2026-12-16)

Audited all 31 sitemap URLs (home, /builds, 4 categories, 22 builds, /origin, /stats, /comms) plus /avatar-gallery and the 404 page on the dev server.

| Check | Before | After |
|---|---|---|
| Titles ≤ 60 characters | 21 / 31 (10 longer, up to 77: home, /comms, 3 categories, 5 builds) | **31 / 31** (`fitTitle` falls back to the short title) |
| Descriptions 70–160 characters | 13 / 31 (18 longer, up to 324: home and most builds) | **31 / 31** (`metaDescription` keeps whole sentences) |
| Home title | "Reagan Sagolsem — Technical Artist · Game Developer · XR Creator" (64) | "Reagan Sagolsem — 3D Generalist & Game Developer" (48) |
| `Person.jobTitle` | Technical Artist, Game Developer, XR Creator | **3D Generalist, Game Developer**, Technical Artist, XR Creator, plus `givenName`, `familyName`, `knowsAbout` and `description` |
| `Person.sameAs` | Hard-coded copy | Read from `SOCIAL` (same as the footer) |
| Canonical = own URL | 31 / 31 | 31 / 31 |
| OG + Twitter image | 31 / 31 (5 builds use the generated `/og` card) | 31 / 31 (unchanged) |
| Exactly one `<h1>` | 31 / 31 | 31 / 31 |
| `<img>` without `alt` | 0 | 0 (empty alts are duplicates, card art inside labelled links, or textures) |
| Page JSON-LD beyond the site graph | Home only (`ItemList`) | **Every page.** Home `WebPage`; /origin `ProfilePage`; /comms `ContactPage`; /stats `WebPage`; /builds and categories `CollectionPage` + `ItemList`; builds `WebPage` + `VideoGame` / `SoftwareApplication` / `CreativeWork` |
| `BreadcrumbList` | 0 pages | 30 / 30 inner pages |
| JSON-LD `<` escaped | No | Yes (layout + `JsonLd`) |
| Image sitemap | None | 26 of 31 URLs carry their share image (the 5 on the generated card are skipped) |
| Sitemap `lastmod` | 2026-12-05 (v2) | 2026-12-16 (v3) |
| robots.txt | Disallow `/api/` | Disallow `/api/` and `/avatar-gallery` |
| `/avatar-gallery` | noindex in dev, 404 in prod | Same, plus a robots disallow |
| Automated check | None | `node scripts/seo-check.mjs`: all rules pass |
