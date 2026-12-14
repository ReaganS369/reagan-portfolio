# Type scale (rule for every session)

## Allowed font sizes

**12 · 14 · 16 · 18 · 20 · 24 · 32 · 40 · 48 · 64 · 96 · 128 px.** Nothing else. No fractional px (no 12.5, 13, 15, 17, 22, 38, 106…).

## Breakpoints

| Name | Range |
|---|---|
| Phone | ≤ 768px |
| Tablet | 769 – 1439px |
| Desktop | ≥ 1440px |

Use a **fixed size per breakpoint**. No fluid font sizes: no `clamp()`, `vw`, `cqi` or `calc()` in `font-size`.

## Roles

| Role | Desktop | Tablet | Phone | Token |
|---|---|---|---|---|
| Display (hero name) | 96 | 64 | 40 | `--fs-display` |
| h1 (page title) | 64 | 48 | 40 | `--fs-h1` |
| h2 (section title) | 40 | 32 | 24 | `--fs-h2` |
| h3 (card title) | 24 | 20 | 20 | `--fs-h3` |
| Lead | 20 | 18 | 18 | `--fs-lead` |
| Body | 16 | 16 | 16 | `--fs-body` |
| Small | 14 | 14 | 14 | `--fs-small` |
| Micro (labels, kickers, chips, eyebrows) | 12 | 12 | 12 | `--fs-micro` |
| Button | 14 (large: 16) | 14 (16) | 14 (16) | `--btn-fs` |
| Ghost numbers | 128 | 96 | 64 | `--fs-ghost` |

If a role is missing, pick the nearest role above. Do not invent a size.

## Floor

**12px is the minimum. Nothing renders smaller**, including flags, counts, badges and container-query text.

## Tokens

- Every `font-size` must be a `--fs-*` token (or `--btn-fs`) from `src/styles/tokens.css`. No raw `px`/`rem`/`em` in component CSS or inline styles.
- The tokens switch value at the three breakpoints, so components never need their own media queries for type.
- **Exemptions (pending a decision):** the OG image route (`src/app/og/route.tsx`, a rendered image) and the footer wordmark (`.footer-name-line`).

## How to check

```powershell
# every font-size should be var(--fs-*) or var(--btn-fs)
rg "font-size:\s*(?!var\(--(fs-|btn-fs))" src --glob "*.css" -P
rg "fontSize|font:\s*['\"]?[0-9]" src --glob "*.tsx"
```

Any hit that is not an exemption must be moved onto a token. Then look at the page at 1440, 1024 and 390.

> Status: this is the target. Existing CSS is being migrated (see the 2026-12 type audit), so older files may still break the rule. New and edited code must follow it.
