@AGENTS.md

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
