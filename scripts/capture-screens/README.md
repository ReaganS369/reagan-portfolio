# Screen captures for the device mockups

Real screenshots of a build, taken from the running app, for the build page's
device mockups (`DeviceMockup`, `DeviceShowcase`, `ScreenGallery` in
`src/features/featured-work/components/screens/`).

The frames are drawn in CSS. The screenshots are only data in a manifest
(`src/features/featured-work/data/screens/<slug>.json`). A screen without
`src` shows as a labelled placeholder of the same size. So **to update a
screen, recapture it**; the frame and layout never change.

> **Status (Dec 2026): draft.** Richingness ships with placeholders only.
> Its UI is still being polished, and Reagan reviews every screenshot before
> it goes on the page. That's why a capture lands in a review folder first.

## Richingness

1. Start the Richingness web app in **dev mode** (dev builds expose the store
   as `window.__rch`, which the script uses to type in demo data). By default
   the script expects it at `http://localhost:3004`.
2. Make `playwright-core` available. It isn't a project dependency, and it
   drives your installed Chrome, so there's no browser download:

   ```powershell
   npm i --no-save playwright-core
   ```

   Or point the script at a copy you already have:
   `$env:PLAYWRIGHT_CORE = "C:\path\to\node_modules\playwright-core"`.
3. **Capture for review.** Images and a manifest go to `.capture-review/richingness/`
   (git-ignored). Nothing reaches the page:

   ```powershell
   node scripts/capture-screens/richingness.mjs
   ```

   To recapture only some screens, name them:
   `node scripts/capture-screens/richingness.mjs dashboard recurring`.
4. **Publish once approved.** This writes the images to
   `public/builds/richingness/screens/<name>-<device>.webp` and fills in `src` in
   the manifest. Screens you don't name keep their entries (still
   placeholders, if they were):

   ```powershell
   node scripts/capture-screens/richingness.mjs --publish
   ```

5. **Back to placeholders.** This rewrites the manifest with empty slots only
   (delete the published webp files by hand):

   ```powershell
   node scripts/capture-screens/richingness.mjs --placeholders
   ```

Phone screens are 390×844 @2x (780×1688). Desktop screens are 1440×900 @2x,
capped at 2400 px wide. Each entry records the screen's top-edge colour
(`bg` / `tone`), which the phone frame uses so its status bar continues the
app.

### Options (environment variables)

| Variable | Default |
| --- | --- |
| `RICHINGNESS_URL` | `http://localhost:3004` |
| `CHROME_PATH` | `C:/Program Files/Google/Chrome/Application/chrome.exe` |
| `RICHINGNESS_SCREENSHOTS` | the Richingness repo's `docs/screenshots` |

### Demo data

Each run uses a fresh browser context: an empty guest (offline) profile. The
data is seeded through the app's own store actions, so balances, envelopes,
the ledger and borrow records are exactly what the app itself would produce.
All of it is fictional: "Demo Bank", "Flat 4B rent", "Green Basket Mart" and
so on. Nothing is synced, and the context is thrown away afterwards. Never
point the script at a signed-in profile.

### Fallbacks

If a screen can't be reached (say a selector changed in the app), the script
warns and uses that screen's older real screenshot from
`RICHINGNESS_SCREENSHOTS`, if its `fallback` field lists one, and records
`source: "fallback:<file>"`. If there's no fallback, the screen stays a
placeholder.

### Editing the screen list

The `SCREENS` array in `richingness.mjs` is the one source for names,
captions, alt text, the hero screen (`hero: true`) and how each screen is
reached (`tab`, `open`, `fresh`). `SET` holds the product name, host, which
frame leads (`lead: 'phone'`, because Richingness is mobile-first) and the
logo shown on placeholders. Captions use `Title — description`: the title
becomes the placeholder label and the bold line in the gallery.

## Another build

Copy `richingness.mjs`, change `SLUG`, `SET`, the URL, the seed and the screen
list, run it with `--placeholders`, then register the JSON in
`src/features/featured-work/data/screens/index.ts`:

- The gallery appears automatically (AppTemplate looks the set up by slug).
- The hero needs one line in `components/project/heroMedia.tsx`:
  `<slug>: ScreenSetHero`.
