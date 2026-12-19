// Bereich: Packen
// «Mutiger bedienen» (Noah «1-5a» 19.12.2026, docs/decisions/ux-mutiger.md): on the packing day «Pack as a card stack» shows the open
// items one card at a time (right in the bag, left stays at home, up another bag, Undo), and the drawn bike shows each bag's weight and
// the front / rear share. Both are trials behind a switch in Me › Appearance › To try out. Fictional fixture; nothing leaves the preview server.
import { test, expect } from './clock.js';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import DE from '../../src/lib/i18n/de/index.js';
import { openData, settle } from './settle.js';
import { STEP_BAR as BAR } from '../../src/lib/stepbar.js';

const T = (en) => DE[en] ?? en.replace(/\|[a-z]+$/, '');
const base = JSON.parse(readFileSync(fileURLToPath(new URL('./fixture.json', import.meta.url)), 'utf8'));

async function packDay(page, context, info, off = []) {
  const file = info.outputPath('stapel-fixture.json');
  writeFileSync(file, JSON.stringify(base));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript((keys) => {
    localStorage.setItem('lang', 'de');
    for (const k of keys) localStorage.setItem(`ops.${k}`, '0');
  }, off);
  await page.goto('./');
  const panel = await openData(page);
  await panel.getByLabel(T('Import backup')).setInputFiles(file);
  await panel.getByRole('button', { name: T('Replace all data') }).press('Enter');
  await settle(page);
  await expect(panel.getByText(/importiert/)).toBeVisible();
  await page.evaluate(() => window.dispatchEvent(new Event('pg:dayride')));
  await expect(page.locator('.made-card')).toBeVisible();
  await page.locator('.trip-band nav a').filter({ hasText: T(BAR.pack) }).click();
  await expect(page.locator('.pd .pbag.cur')).toBeVisible();
}

/** «7 von 14 gepackt» in the head of the stack → [7, 14] */
const counts = async (page) => (await page.locator('[data-stack-count]').textContent()).match(/\d+/g).map(Number);

test('Packen: the card stack ticks, leaves at home with Undo and moves to another bag', async ({ page, context }, info) => {
  await packDay(page, context, info);
  await page.locator('[data-pack-stack-open]').first().click();
  const sheet = page.locator('dialog[data-pack-stack]');
  await expect(sheet).toBeVisible();
  await expect(sheet.locator('h2')).toHaveText(T('Pack as a card stack'));
  const card = sheet.locator('[data-stack-card]');
  await expect(card).toBeVisible();
  const [n0, total] = await counts(page);

  // the button «In the bag»: one more packed, the next card comes
  const first = await card.getAttribute('data-stack-card');
  await sheet.locator('[data-stack-in]').click();
  await expect.poll(() => counts(page)).toEqual([n0 + 1, total]);
  await expect(card).not.toHaveAttribute('data-stack-card', first);

  // a swipe to the right does the same
  const box = await card.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 180, box.y + box.height / 2 + 4, { steps: 6 });
  await page.mouse.up();
  await expect.poll(() => counts(page)).toEqual([n0 + 2, total]);

  // the left arrow key: it stays at home (off the list); Undo brings it back
  const home = await card.getAttribute('data-stack-card');
  await page.keyboard.press('ArrowLeft');
  await expect.poll(() => counts(page)).toEqual([n0 + 2, total - 1]);
  await sheet.locator('[data-stack-undo]').click();
  await expect.poll(() => counts(page)).toEqual([n0 + 2, total]);
  await expect(card).toHaveAttribute('data-stack-card', home);

  // up: the bags to choose from; the card stays and names its new bag
  await sheet.locator('[data-stack-other]').click();
  const to = sheet.locator('[data-stack-to]').first();
  const name = (await to.textContent()).trim();
  await to.click();
  await expect(sheet.locator('[data-stack-pick]')).toHaveCount(0);
  await expect(card.locator('[data-stack-bag]')).toHaveText(name);
  await expect(card).toHaveAttribute('data-stack-card', home);

  // «Done» closes the window, the page is still the packing day
  await sheet.locator('[data-stack-close]').click();
  await expect(sheet).toHaveCount(0);
  await expect(page.locator('.pd .pbag.cur')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
});

test('Packen: the bike drawing shows the weight of each bag and the front and rear share', async ({ page, context }, info) => {
  await packDay(page, context, info);
  const bike = page.locator('[data-pack-bike]');
  await expect(bike).toBeVisible();
  const labels = bike.locator('[data-bike-bag-kg]');
  expect(await labels.count()).toBeGreaterThan(0);
  // the weight under a bag is the text of that bag's line below the drawing
  const key = await labels.first().getAttribute('data-bike-bag-kg');
  await expect(labels.first()).toHaveText(/\d+[.,]\d kg/);
  expect(key).toBeTruthy();
  const split = page.locator('[data-bike-split]');
  await expect(split).toBeVisible();
  const [front, rear] = (await split.textContent()).match(/\d+(?= %)/g).map(Number);
  expect(front + rear).toBe(100);
});

test('Packen: with both trials switched off there is no stack button and no weight on the bike', async ({ page, context }, info) => {
  await packDay(page, context, info, ['stapel', 'velogewicht']);
  await expect(page.locator('[data-pack-bike]')).toBeVisible();
  await expect(page.locator('[data-pack-stack-open]')).toHaveCount(0);
  await expect(page.locator('[data-bike-bag-kg]')).toHaveCount(0);
  await expect(page.locator('[data-bike-split]')).toHaveCount(0);
});
