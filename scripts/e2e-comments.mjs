/**
 * End-to-end check of guest-pass comments on a project page.
 *
 *   npm run build && npm start            (or any running instance)
 *   node scripts/e2e-comments.mjs [baseUrl] [chromePath]
 *
 * Needs playwright-core (install it outside the repo, e.g. `npm i -g
 * playwright-core`, or run from a folder that has it). Works both before the
 * database migration (local-only mode) and after it (live).
 *
 * Flow: post as a new guest → rename → the old comment shows the new name →
 * edit (Ctrl+Enter) → delete → Undo → clear storage → the ⋯ menu is gone.
 */
import { chromium } from 'playwright-core';

const BASE = process.argv[2] || 'http://127.0.0.1:3000';
const CHROME = process.argv[3] || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const URL = `${BASE}/builds/kingsummon`;
const stamp = Date.now().toString(36);
const first = `E2E comment ${stamp}: the anti-camping zones are a great idea.`;
const edited = `E2E comment ${stamp} (edited): the shrinking safe zones are a great idea.`;

const browser = await chromium.launch({ executablePath: CHROME });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
await ctx.addInitScript(() => sessionStorage.setItem('reagan-intro-watched', '1'));
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));

let failed = 0;
const step = async (name, fn) => {
  try {
    await fn();
    console.log(`PASS  ${name}`);
  } catch (e) {
    failed++;
    console.log(`FAIL  ${name}\n      ${String(e.message || e).split('\n')[0]}`);
  }
};

const section = () => page.locator('#comments');
let myId = '';
// by its stable id once known (its text changes while it's being edited)
const myComment = () => (myId ? page.locator(`#${myId}`) : section().locator('.cm-item', { hasText: stamp }).first());

await page.goto(URL, { waitUntil: 'load' });
await section().scrollIntoViewIfNeeded();
await page.waitForSelector('#comments .cm-composer');

await step('post as a new guest (name + body)', async () => {
  await section().getByLabel('Your name').fill('E2E Tester');
  await section().getByLabel('Your comment').fill(first);
  await section().getByRole('button', { name: 'Post' }).click();
  await myComment().waitFor({ timeout: 15000 });
  await page.waitForFunction((s) => {
    const li = [...document.querySelectorAll('#comments .cm-item')].find((x) => x.textContent.includes(s));
    return li && !li.id.includes('pending-');
  }, stamp);
  myId = await myComment().getAttribute('id');
  const name = await myComment().locator('.cm-item__name').textContent();
  if (name !== 'E2E Tester') throw new Error(`name shown: ${name}`);
});

await step('a returning visitor sees the identity chip, not the name field', async () => {
  await section().locator('.cm-id').waitFor();
  if (await section().getByLabel('Your name').count()) throw new Error('name field still shown');
});

await step('rename → the earlier comment shows the new name', async () => {
  await section().locator('.cm-id').getByRole('button', { name: 'Change' }).click();
  await page.getByRole('menuitem', { name: /Edit name/ }).click();
  await section().locator('.cm-pop input').fill('Renamed Tester');
  await section().locator('.cm-pop').getByRole('button', { name: 'Save' }).click();
  await page.waitForFunction(
    (s) => [...document.querySelectorAll('#comments .cm-item')].some((li) => li.textContent.includes(s) && li.querySelector('.cm-item__name')?.textContent === 'Renamed Tester'),
    stamp,
  );
});

await step('edit in place with Ctrl+Enter → "edited" label', async () => {
  await myComment().getByRole('button', { name: /edit or delete/ }).click();
  await page.getByRole('menuitem', { name: 'Edit' }).click();
  const box = myComment().locator('textarea');
  await box.fill(edited);
  await box.press('Control+Enter');
  await myComment().locator('.cm-item__body', { hasText: '(edited)' }).waitFor();
  await myComment().locator('.cm-item__time', { hasText: 'edited' }).waitFor();
});

await step('Esc cancels an edit', async () => {
  await myComment().getByRole('button', { name: /edit or delete/ }).click();
  await page.getByRole('menuitem', { name: 'Edit' }).click();
  await myComment().locator('textarea').fill('this should not be saved');
  await myComment().locator('textarea').press('Escape');
  await myComment().locator('.cm-item__body', { hasText: '(edited)' }).waitFor();
});

await step('delete hides it at once, Undo brings it back', async () => {
  await myComment().getByRole('button', { name: /edit or delete/ }).click();
  await page.getByRole('menuitem', { name: 'Delete' }).click();
  await page.waitForFunction((id) => !document.getElementById(id), myId);
  await page.getByRole('button', { name: 'Undo' }).click();
  await myComment().waitFor({ timeout: 10000 });
});

await step('an element thread: lightbox → speech bubble → drawer → post → count badge', async () => {
  await page.locator('.pj-frame__screen').first().click();
  await page.locator('.pj-lightbox').waitFor();
  await page.locator('.pj-lightbox .cm-anchor').click();
  const drawer = page.locator('.cm-drawer');
  await drawer.waitFor();
  await drawer.getByLabel('Your comment').fill(`Anchor note ${stamp} on this frame.`);
  await drawer.getByRole('button', { name: 'Post' }).click();
  await drawer.locator('.cm-item', { hasText: stamp }).waitFor();
  await page.keyboard.press('Escape'); // closes the drawer
  await page.locator('.pj-lightbox .cm-anchor__count').waitFor();
  await page.keyboard.press('Escape'); // closes the lightbox
  await page.locator('.pj-thumb__dot').first().waitFor();
});

await step('clear browser data → the ⋯ menu is gone', async () => {
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'load' });
  await section().scrollIntoViewIfNeeded();
  await page.waitForSelector('#comments .cm-composer');
  await page.waitForTimeout(1500);
  const menus = await section().locator('.cm-item', { hasText: stamp }).getByRole('button', { name: /edit or delete/ }).count();
  if (menus !== 0) throw new Error(`${menus} menu(s) still shown`);
  if (!(await section().getByLabel('Your name').count())) throw new Error('expected a fresh composer');
});

await step('no uncaught page errors', async () => {
  if (errors.length) throw new Error(errors.join(' | '));
});

await browser.close();
console.log(failed ? `\n${failed} step(s) failed.` : '\nAll steps passed.');
process.exit(failed ? 1 : 0);
