/**
 * Capture real Richingness screens for the portfolio's device mockups.
 * DRAFT: Reagan reviews screenshots before any go on the page.
 *
 *   node scripts/capture-screens/richingness.mjs                # all → .capture-review/ (not on the page)
 *   node scripts/capture-screens/richingness.mjs dashboard      # just one screen
 *   node scripts/capture-screens/richingness.mjs --publish      # after review: → public/ + manifest
 *   node scripts/capture-screens/richingness.mjs --placeholders # manifest of empty, labelled slots
 *
 * Needs the Richingness web app running locally in dev mode (default
 * http://localhost:3004, override with RICHINGNESS_URL) — dev builds expose
 * the store as `window.__rch`, which is how the demo data gets in.
 *
 * Published output:
 *   public/builds/richingness/screens/<name>-<device>.webp
 *   src/features/featured-work/data/screens/richingness.json   (the manifest)
 *
 * The mockups read only the manifest, so a new capture never touches a
 * frame. All data is fictional demo data typed in by this script; nothing
 * personal is ever captured. See README.md next to this file.
 */

import { mkdir, writeFile, readFile, access } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const require = createRequire(path.join(ROOT, 'package.json'));
const sharp = require('sharp');

const BASE = (process.env.RICHINGNESS_URL ?? 'http://localhost:3004').replace(/\/$/, '');
const CHROME = process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
/** Real screenshots kept in the app's own repo; used for any screen we can't reach. */
const FALLBACK_DIR = process.env.RICHINGNESS_SCREENSHOTS ?? 'E:/ReaganS369/Projects/Apps-Sites/Richingness/docs/screenshots';
const SLUG = 'richingness';
const ARGS = process.argv.slice(2);
const PUBLISH = ARGS.includes('--publish');
const PLACEHOLDERS = ARGS.includes('--placeholders');
const ONLY = ARGS.filter((a) => !a.startsWith('--'));
/** Review first: unless --publish, nothing lands where the page can see it. */
const OUT_DIR = PUBLISH ? path.join(ROOT, 'public/builds', SLUG, 'screens') : path.join(ROOT, '.capture-review', SLUG);
const PUBLIC_PATH = `/builds/${SLUG}/screens`;
const MANIFEST =
  PUBLISH || PLACEHOLDERS ? path.join(ROOT, 'src/features/featured-work/data/screens', `${SLUG}.json`) : path.join(OUT_DIR, 'manifest.json');
/** Set-level fields of the manifest. Mobile-first: the phone leads. */
const SET = {
  slug: SLUG,
  product: 'Richingness',
  host: 'richingness.nngtw.com',
  lead: 'phone',
  logo: { src: `/builds/${SLUG}/brand/wordmark.webp`, width: 1489, height: 294 },
};

async function loadPlaywright() {
  try {
    return await import('playwright-core');
  } catch {
    const dir = process.env.PLAYWRIGHT_CORE;
    if (!dir) {
      throw new Error(
        'playwright-core not found. Either `npm i --no-save playwright-core`, or set PLAYWRIGHT_CORE to an installed copy (…/node_modules/playwright-core).',
      );
    }
    return await import(pathToFileURL(path.join(dir, 'index.mjs')).href);
  }
}

/* -------------------------------------------------------------------------
   Devices. Screens are captured at 2x and stored at that resolution (phone)
   or capped at 2400px wide (desktop), which is plenty for a mockup.
------------------------------------------------------------------------- */
const DEVICES = {
  phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, maxW: 780, slot: [780, 1688] },
  desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, isMobile: false, hasTouch: false, maxW: 2400, slot: [2400, 1500] },
};

/* -------------------------------------------------------------------------
   The screens. `hero` marks the pair the build page opens on; the rest fill
   the gallery in this order. `fallback` names a file in FALLBACK_DIR.
------------------------------------------------------------------------- */
const SCREENS = [
  {
    name: 'dashboard',
    hero: true,
    caption: 'Home — balances, this month, and every category at a glance',
    alt: 'Richingness home screen: total balance, income and spending this month, and category envelopes with what is left in each.',
    tab: 'dashboard',
  },
  {
    name: 'welcome',
    caption: 'Welcome — Split · Spend · Save, no account needed',
    alt: 'Richingness welcome screen: "Money, finally making sense." with a Get started button and the Split, Spend, Save tagline.',
    fresh: true,
    fallback: { phone: '01-welcome-mobile.jpg' },
  },
  {
    name: 'budget',
    caption: 'Budget — every rupee given a purpose',
    alt: 'Richingness budget screen: categories with their share of income, amount spent and amount still available.',
    tab: 'budget',
  },
  {
    name: 'smart-recovery',
    caption: 'Smart Recovery — cover an overspend from another category',
    alt: 'Richingness Smart Recovery sheet for an overspent category, offering to borrow from another category and repay it later, or move the money for good.',
    tab: 'budget',
    open: 'recovery',
    fallback: { phone: '04-smart-recovery-mobile.jpg' },
  },
  {
    name: 'borrowed',
    caption: 'Borrowed — what each category owes, and how it gets paid back',
    alt: 'Richingness borrowed and repayments screen: open internal loans between categories with their repayment plan and progress.',
    tab: 'borrowed',
    fallback: { phone: '05-borrowed-auto-repaid-mobile.jpg' },
  },
  {
    name: 'history',
    caption: 'History — an append-only ledger; mistakes are reversed, never erased',
    alt: 'Richingness history screen: a dated list of income, spends and category moves from the append-only ledger.',
    tab: 'transactions',
    fallback: { phone: '06-history-reversal-mobile.jpg' },
  },
  {
    name: 'recurring',
    caption: 'Bills & recurring — rent, EMIs and subscriptions, with due dates',
    alt: 'Richingness bills and recurring screen: upcoming bills, EMIs and subscriptions with amounts and next due dates.',
    tab: 'recurring',
    fallback: { phone: '03-bills-recurring-mobile.jpg', desktop: '08-recurring-desktop.jpg' },
  },
];

/* -------------------------------------------------------------------------
   Demo data — obviously fictional. Runs inside the page, through the app's
   own store actions, so the ledger, envelopes and borrow records are exactly
   what a real user would produce.
------------------------------------------------------------------------- */
async function seed(page) {
  await page.evaluate(async () => {
    const store = window.__rch;
    if (!store) throw new Error('window.__rch missing — is the app running in dev mode?');
    const wait = async (ok, ms = 15000) => {
      const t0 = Date.now();
      while (!ok()) {
        if (Date.now() - t0 > ms) throw new Error('timed out waiting for the store');
        await new Promise((r) => setTimeout(r, 100));
      }
    };
    await wait(() => store.getState().storeReady && store.getState().session);
    const s = () => store.getState();
    const rs = (r) => BigInt(Math.round(r * 100)); // rupees → paise

    if (s().accounts.length) return; // already seeded in this context

    await s().addAccount('Demo Bank · Salary', 'checking', 'INR');
    await s().addAccount('Cash wallet', 'cash', 'INR');
    const [bank, cash] = s().accounts;

    await s().syncCategoryAllocations([
      { name: 'Rent & bills', percentage: 35 },
      { name: 'Groceries', percentage: 15 },
      { name: 'Transport', percentage: 8 },
      { name: 'Eating out', percentage: 7 },
      { name: 'Fun', percentage: 10 },
      { name: 'Emergency fund', percentage: 15 },
      { name: 'Travel savings', percentage: 10 },
    ]);
    await wait(() => s().categories.length >= 7);
    const cat = (n) => s().categories.find((c) => c.name === n)?.id;

    await s().addIncomeSource({
      name: 'Monthly salary (demo)',
      amount: rs(68000),
      frequency: 'MONTHLY',
      dayOfMonth: 1,
      targetAccountId: bank.id,
      allocationMode: 'SPREAD',
      isActive: true,
      startDate: new Date().toISOString(),
    });
    await s().depositFromIncomeSource(s().incomeSources[0].id);
    await s().addTransaction(cash.id, 'INCOME', rs(3000), 'INR', '', 'Birthday gift (demo)', null, 'Dynamic Category Spread');

    const spend = (acct, amt, c, who) => s().addTransaction(acct, 'EXPENSE', rs(amt), 'INR', cat(c), who);
    await spend(bank.id, 21000, 'Rent & bills', 'Flat 4B rent');
    await spend(bank.id, 1340, 'Rent & bills', 'City Power Co.');
    await spend(bank.id, 2860, 'Groceries', 'Green Basket Mart');
    await spend(cash.id, 640, 'Groceries', 'Corner vegetable stall');
    await spend(bank.id, 1950, 'Groceries', 'Green Basket Mart');
    await spend(bank.id, 1200, 'Transport', 'Metro card top-up');
    await spend(cash.id, 380, 'Transport', 'Auto ride');
    await spend(bank.id, 2450, 'Eating out', 'Saffron Table');
    await spend(bank.id, 1680, 'Eating out', 'Noodle Bar 21');
    await spend(cash.id, 920, 'Eating out', 'Chai & Bun Café');
    await spend(bank.id, 1499, 'Fun', 'Weekend cinema');
    await spend(bank.id, 699, 'Fun', 'Indie game sale');

    // An internal loan: Eating out ran short, Fun covered it, auto-repaid on payday.
    await s().borrowFromCategory(cat('Fun'), cat('Eating out'), rs(1200), bank.id, { kind: 'borrow', mode: 'auto', source: 'smart-recovery' });
    // A second one, partly paid back already.
    await s().borrowFromCategory(cat('Travel savings'), cat('Groceries'), rs(1500), bank.id, { kind: 'borrow', mode: 'flexible', source: 'smart-recovery' });
    await s().repayBorrow(cat('Travel savings'), cat('Groceries'), rs(600), 'manual');
    // And Eating out overspent again, so Smart Recovery has something to show.
    await spend(bank.id, 1850, 'Eating out', 'Friday team dinner');

    const day = (d) => Math.min(28, Math.max(1, d));
    const today = new Date().getDate();
    const bills = [
      { name: 'Flat 4B rent', amount: 21000, kind: 'BILL', frequency: 'MONTHLY', dueDay: 1, c: 'Rent & bills' },
      { name: 'City Power Co.', amount: 1400, kind: 'BILL', frequency: 'MONTHLY', dueDay: day(today + 4), c: 'Rent & bills' },
      { name: 'Fibre broadband', amount: 799, kind: 'SUBSCRIPTION', frequency: 'MONTHLY', dueDay: day(today + 9), c: 'Rent & bills' },
      { name: 'Scooter EMI', amount: 3250, kind: 'EMI', frequency: 'MONTHLY', dueDay: day(today + 12), c: 'Transport' },
      { name: 'Music streaming', amount: 119, kind: 'SUBSCRIPTION', frequency: 'MONTHLY', dueDay: day(today + 16), c: 'Fun' },
      { name: 'Health insurance', amount: 9600, kind: 'BILL', frequency: 'YEARLY', dueDay: day(today + 20), c: 'Emergency fund' },
    ];
    for (const b of bills) {
      await s().addScheduledSpend({
        name: b.name,
        amount: rs(b.amount),
        frequency: b.frequency,
        dueDay: b.dueDay,
        accountId: bank.id,
        categoryId: cat(b.c),
        kind: b.kind,
        startDate: new Date().toISOString(),
      });
    }
    await s().setSetting('alertPrefs', { almostUsedUp: true, overspent: true, billsDue: true, repaymentDue: true });
  });
}

/** Onboarding, tour and the one-time alerts sheet are done; dark theme. */
const SKIP_ONBOARDING = () => {
  localStorage.setItem('richingness_onboarding_completed', 'true');
  localStorage.setItem('richingness_alerts_setup_seen', '1');
  localStorage.setItem('richingness_tour_step', 'done');
};

async function settle(page) {
  await page.waitForLoadState('networkidle').catch(() => {});
  // Fonts, then any entry animations.
  await page.evaluate(() => document.fonts?.ready);
  await page.waitForTimeout(1200);
}

async function openRecovery(page) {
  // The budget screen marks an overspent category with a "Fix" chip that
  // opens the Smart Recovery sheet.
  const btn = page.getByRole('button', { name: /^\s*fix\b/i }).first();
  await btn.waitFor({ state: 'visible', timeout: 6000 });
  await btn.click();
  await page.waitForTimeout(900);
}

async function capture(browser, device, screens) {
  const d = DEVICES[device];
  const out = {};
  const ctx = await browser.newContext({
    viewport: d.viewport,
    deviceScaleFactor: d.deviceScaleFactor,
    isMobile: d.isMobile,
    hasTouch: d.hasTouch,
    colorScheme: 'dark',
    locale: 'en-IN',
    timezoneId: 'Asia/Kolkata',
  });
  // Guest data lives in this context's IndexedDB only; it is thrown away at the end.
  const page = await ctx.newPage();

  // Fresh screens first, before any data exists.
  for (const sc of screens.filter((x) => x.fresh)) {
    try {
      await page.goto(`${BASE}/?welcome=1`, { waitUntil: 'domcontentloaded' });
      await settle(page);
      out[sc.name] = await page.screenshot({ type: 'png' });
    } catch (e) {
      console.warn(`  ! ${sc.name}-${device}: ${e.message}`);
    }
  }

  const rest = screens.filter((x) => !x.fresh);
  if (rest.length) {
    await page.addInitScript(SKIP_ONBOARDING);
    await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });
    await settle(page);
    await seed(page);
    for (const sc of rest) {
      try {
        await page.goto(`${BASE}/?tab=${sc.tab}`, { waitUntil: 'domcontentloaded' });
        await settle(page);
        if (sc.open === 'recovery') await openRecovery(page);
        out[sc.name] = await page.screenshot({ type: 'png' });
      } catch (e) {
        console.warn(`  ! ${sc.name}-${device}: ${e.message}`);
      }
    }
  }
  await ctx.close();
  return out;
}

async function exists(p) {
  try {
    await access(p);
    return true;
  } catch {
    return false;
  }
}

/** Empty, labelled slots for every screen: the page layout before any capture. */
function placeholderEntries(screens) {
  return Object.keys(DEVICES).flatMap((device) =>
    screens.map((sc) => ({
      name: sc.name,
      device,
      width: DEVICES[device].slot[0],
      height: DEVICES[device].slot[1],
      caption: sc.caption,
      alt: sc.alt,
      ...(sc.hero ? { hero: true } : {}),
      source: 'placeholder',
    })),
  );
}

async function writeManifest(entries, previous, captured) {
  const order = SCREENS.map((s) => s.name);
  const devices = Object.keys(DEVICES);
  const merged = [...previous.filter((p) => !entries.some((e) => e.name === p.name && e.device === p.device)), ...entries].sort(
    (a, b) => order.indexOf(a.name) - order.indexOf(b.name) || devices.indexOf(a.device) - devices.indexOf(b.device),
  );
  const manifest = { ...SET, ...(captured ? { captured } : {}), screens: merged };
  await mkdir(path.dirname(MANIFEST), { recursive: true });
  await writeFile(MANIFEST, JSON.stringify(manifest, null, 2) + '\n');
  const shots = merged.filter((m) => m.src).length;
  console.log(`manifest → ${path.relative(ROOT, MANIFEST)} (${shots} images, ${merged.length - shots} placeholders)`);
}

async function main() {
  const screens = ONLY.length ? SCREENS.filter((s) => ONLY.includes(s.name)) : SCREENS;
  if (!screens.length) throw new Error(`No screen named ${ONLY.join(', ')}. Known: ${SCREENS.map((s) => s.name).join(', ')}`);

  if (PLACEHOLDERS) {
    await writeManifest(placeholderEntries(SCREENS), [], null);
    return;
  }

  const { chromium } = await loadPlaywright();
  const browser = await chromium.launch({ executablePath: CHROME });
  await mkdir(OUT_DIR, { recursive: true });

  // Keep entries for screens not re-shot this run (placeholders included).
  let previous = [];
  if (await exists(MANIFEST)) previous = JSON.parse(await readFile(MANIFEST, 'utf8')).screens ?? [];
  else previous = placeholderEntries(SCREENS);

  const entries = [];
  for (const device of Object.keys(DEVICES)) {
    console.log(`${device}…`);
    const shots = await capture(browser, device, screens);
    for (const sc of screens) {
      let input = shots[sc.name];
      let source = 'capture';
      if (!input && sc.fallback?.[device]) {
        const f = path.join(FALLBACK_DIR, sc.fallback[device]);
        if (await exists(f)) {
          input = f;
          source = `fallback:${sc.fallback[device]}`;
        }
      }
      if (!input) {
        console.warn(`  - ${sc.name}-${device}: nothing captured, no fallback (stays a placeholder)`);
        continue;
      }
      const file = `${sc.name}-${device}.webp`;
      const { width, height } = await sharp(input)
        .resize({ width: DEVICES[device].maxW, withoutEnlargement: true })
        .webp({ quality: 82, effort: 6 })
        .toFile(path.join(OUT_DIR, file));
      // The screen's own top-edge colour, so the phone frame's status bar
      // continues the app instead of drawing a band in a colour of ours.
      const { data } = await sharp(path.join(OUT_DIR, file)).extract({ left: 0, top: 0, width: 8, height: 4 }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
      const [r, g, b] = [0, 1, 2].map((i) => Math.round(data.filter((_, j) => j % 3 === i).reduce((a, v) => a + v, 0) / (data.length / 3)));
      const bg = `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
      const tone = 0.2126 * r + 0.7152 * g + 0.0722 * b < 140 ? 'dark' : 'light';
      console.log(`  ✓ ${file} ${width}×${height} (${source})`);
      entries.push({
        name: sc.name,
        device,
        src: PUBLISH ? `${PUBLIC_PATH}/${file}` : file,
        width,
        height,
        bg,
        tone,
        caption: sc.caption,
        alt: sc.alt,
        ...(sc.hero ? { hero: true } : {}),
        source,
      });
    }
  }
  await browser.close();
  await writeManifest(entries, previous, new Date().toISOString().slice(0, 10));
  if (!PUBLISH) console.log(`Review the images in ${path.relative(ROOT, OUT_DIR)}, then re-run with --publish to put them on the page.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
