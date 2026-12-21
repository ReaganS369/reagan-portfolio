@AGENTS.md

Before changing any UI, read docs/SITE_DECISIONS.md; never undo a decision listed there without boss's OK.

# UI rules

## 60 : 30 : 10 colour rule

Every screen, section and component splits its visible colour roughly like this:

| Share | Role | Colours | Used for |
|---|---|---|---|
| **60%** | Dominant | `--dark` `#1d1010` and its warm surface tints (`--surface-*`, card backgrounds) | Page and section backgrounds, large surfaces, negative space |
| **30%** | Secondary | `--light` / `--text` `#f2efe7` and muted text, `--border` `#352020`, neutral card fills | Headings, body copy, cards, dividers, imagery |
| **10%** | Accent | `--primary` `#f58a1f` (orange). `--secondary` `#df138a` (magenta) only as a rare highlight *inside* that 10% | Primary CTAs, active and focus states, eyebrows and index numbers, key data, small glows |

- Use the accent to point at things. If everything is orange, nothing stands out: at most one primary CTA per view, plus active and focus states.
- Magenta is never a fill or a background. It is only a rim, glow or tiny highlight.
- Don't add new hues. Every colour comes from the tokens in `app/globals.css` / `src/styles/tokens.css`. Use `color-mix()` for tints instead of new hex values.
- Imagery counts toward the 30%. If a bright image fills a section, reduce the accent elsewhere in that view.
- Check new or changed UI against this rule in screenshots at 390 and 1440. If the accent clearly goes over ~10% of a view, tone it down.

The same proportions guide spacing and layout weight: about 60% calm space, 30% content, 10% emphasis.

## Design rules (coding rules for all UI work)

[docs/DESIGN_RULES.md](docs/DESIGN_RULES.md) is the single rulebook for type, spacing, contrast and colour, written to be copied into other projects as-is (Reagan, Dec 2026). Follow it for every UI change:

- Spacing only from `--space-*`: **4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96 · 128 px** (1–2px only for borders). Neighbouring gaps equal or 2×, never 12 next to 14. No clamp/vw spacing.
- Contrast: different means clearly different (≥10%); headings ≥1.5× body; greys identical or ≥15 L apart; 3–4 levels per property.
- Run its "How to check" greps before finishing a UI task.

## Type scale

Every font size must follow [docs/TYPE_SCALE.md](docs/TYPE_SCALE.md) (Reagan, Dec 2026):

- Allowed sizes only: **12 · 14 · 16 · 18 · 20 · 24 · 32 · 40 · 48 · 64 · 96 · 128 px**. Never anything else, and never below 12px.
- Fixed size per breakpoint (phone ≤768 · tablet 769–1439 · desktop ≥1440). No fluid `clamp()`/`vw` font sizes.
- Use the `--fs-*` tokens, not raw px/rem. The role table (display, h1, h2, h3, lead, body, small, micro, button, ghost numbers) is in that file.

## SEO

Every route, title, description, heading, image alt and JSON-LD change follows [docs/SEO_RULES.md](docs/SEO_RULES.md); run `node scripts/seo-check.mjs` before finishing.

## Performance

Every change to loading, media, 3D, games, bundles, fonts or caching follows [docs/PERFORMANCE_RULES.md](docs/PERFORMANCE_RULES.md) (budgets, heavy-content rules, how to check).
