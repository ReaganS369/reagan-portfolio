# Design rules

Portable: copy this file into any project. Part 1 is generic; the appendix maps it to one repo's tokens, so rewrite the appendix when you copy.

## 1. Type scale

- **Allowed sizes (px):** 12 · 14 · 16 · 18 · 20 · 24 · 32 · 40 · 48 · 64 · 96 · 128. Nothing else. No fractional px.
- **Fixed per breakpoint:** phone ≤768 · tablet 769–1439 · desktop ≥1440. Pick one size per role per breakpoint. No `clamp()`, `vw`, `cqi` or `calc()` in `font-size`.
- **Floor:** 12px. Nothing renders smaller, including badges, counts and flags.
- **Tokens only:** every size comes from a type token. No raw px/rem in component CSS.
- Role table (display, h1, h2, h3, lead, body, small, micro, button, ghost): see [TYPE_SCALE.md](TYPE_SCALE.md).

## 2. Spacing scale

- **Allowed spacing (px):** 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96 · 128. 8px grid; 4 is the half-step.
- **Borders and hairlines** may be 1–2px. Nothing else is allowed off-scale.
- **Neighbouring gaps are equal, or one is twice the other.** Never 12 next to 14, never 16 next to 20.
- **Space groups things:** tighter inside a group, larger between groups (≥2×).
- **About 3 spacing values per screen or section.** More means no hierarchy.
- **Padding follows type size:** small text 8–12, body 16, cards 24, sections 64–128.
- **Section rhythm is fixed per breakpoint** (for example 128 / 96 / 64). No `clamp()` or `vw` spacing.
- Tokens only: margin, padding, gap and inset come from spacing tokens. Positioning offsets and component sizes are not spacing, but should still land on the scale where they can.

## 3. Contrast rules

1. If two things differ, make them **clearly** different. A difference under 10% reads as a mistake.
2. A heading is **at least 1.5×** its body size.
3. Two greys are **identical or at least 15 lightness points apart** (OKLCH/LCH L).
4. Gaps are **equal or 2×**.
5. Use **3–4 clear levels** per property (size, weight, grey, space), with nothing in between.

## 4. Colour: 60 : 30 : 10

| Share | Role | Used for |
|---|---|---|
| 60% | Dominant: the background colour and its tints | Page and section backgrounds, large surfaces, negative space |
| 30% | Secondary: text colour, muted text, borders, neutral card fills | Headings, body, cards, dividers, imagery |
| 10% | Accent: one brand colour | Primary action, active and focus states, key data |

- Use the accent to point at things. At most one primary action per view, plus active/focus states.
- A second accent is only a rare highlight inside the 10%, never a fill or background.
- No new hues. Tints come from `color-mix()` on existing tokens.
- Imagery counts toward the 30%: a bright image means less accent elsewhere.

## 5. How to check

Run from the repo root; every hit must be a token or a documented exemption.

```sh
# font sizes that are not tokens
rg -P "font-size:\s*(?!var\(--)" src --glob "*.css"
# raw spacing (px/rem/em/vw numbers) in margin, padding, gap, inset
rg -P "^\s*(margin|padding|gap|row-gap|column-gap|inset)[a-z-]*:\s*[^;]*\b(?<![-\w])\d+(\.\d+)?(px|rem|em|vw|%)" src --glob "*.css"
# fluid sizing that should be fixed per breakpoint
rg "clamp\(|[0-9]vw|cqi" src --glob "*.css"
# below the floor
rg -P "font-size:\s*(1[01]|[0-9])(\.\d+)?px" src --glob "*.css"
```

Then look at the page at 1440, 1024 and 390: no overlap, no sideways scroll.

---

## Appendix: this repo's tokens

Defined in `src/styles/tokens.css` (imported from `src/app/globals.css`).

**Type** (switch at ≤768 / 769–1439 / ≥1440):

| Token | Desktop | Tablet | Phone |
|---|---|---|---|
| `--fs-display` | 96 | 64 | 40 |
| `--fs-h1` | 64 | 48 | 40 |
| `--fs-h2` | 40 | 32 | 24 |
| `--fs-h3` | 24 | 20 | 20 |
| `--fs-lead` | 20 | 18 | 18 |
| `--fs-body` / `--fs-small` / `--fs-micro` | 16 / 14 / 12 | same | same |
| `--fs-ghost` | 128 | 96 | 64 |
| `--btn-fs` | 14 (large 16) | same | same |

**Spacing:** `--space-1…10` = 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96 · 128.
**Rhythm:** `--section-pad-y` 128 / 96 / 64; `--section-head-gap` 48 / 32 / 32 (desktop / tablet / phone).
**Colour:** `--dark` `#1d1010` and `--surface-*` (60%); `--text` / `--ink`, `--ink-2`, `--ink-3`, `--line`, `--line-strong` (30%); `--primary` `#f58a1f` (10%); `--secondary` `#df138a` (rim or glow only).
**Exemptions:** the OG image route and the footer wordmark (type); `cqi`-scaled device-mockup internals in `screens.css`.
