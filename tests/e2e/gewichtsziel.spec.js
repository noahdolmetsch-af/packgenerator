// Bereich: Packen
// «Gewichtsziel» (Noah 06.12.2026 «1.1»): a target weight per tour in the weight card, how far over, the heaviest things with a lighter
// piece of your own gear, one tap swaps. Fictional data. GESAMT_SHOTS=<folder> saves screenshots.
import { test, expect } from './clock.js';
import { fileURLToPath } from 'node:url';
import { mkdirSync } from 'node:fs';
import DE from '../../src/lib/i18n/de/index.js';
import { importAndSettle } from './settle.js';

test.use({ locale: 'de-CH' });
const FIX = fileURLToPath(new URL('../fixtures/gesamttest/test_data_gtp_daten.json', import.meta.url));
const T = (en) => DE[en] ?? en.replace(/\|[a-z]+$/, '');
const SHOTS = process.env.GESAMT_SHOTS;
const TRIP = 'test_data_gtp_trip26';

const idb = (page, fn, arg) =>
  page.evaluate(
    ([src, a]) =>
      new Promise((res, rej) => {
        const open = indexedDB.open('pack-generator');
        open.onerror = rej;
        open.onsuccess = () => new Function('db', 'arg', 'res', 'rej', src)(open.result, a, res, rej);
      }),
    [fn, arg],
  );

test('Gewichtsziel: Ziel setzen, die schwersten Teile, leichter tauschen, Ziel entfernen', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  page.on('dialog', (d) => d.accept());
  await page.goto('./');
  await importAndSettle(page, FIX);
  await page.evaluate((id) => localStorage.setItem('pack.currentTrip', id), TRIP);
  await page.goto('./#/pack');
  await page.reload();
  await expect(page.locator('.calm-pack')).toBeVisible();
  // the fixture trip lies in the past (fixed): reopen it
  await page.locator('.list-menu summary').click();
  await page.locator('.tz2-reopen').click();
  await page.locator('dialog[open] button.hi', { hasText: T('Reopen') }).click();
  await expect(page.locator('.tz2-reopen')).toHaveCount(0);

  // two invented pieces of one kind: a heavy one on the tour and a lighter one in the gear
  await idb(
    page,
    `const tx = db.transaction(['items', 'trips'], 'readwrite');
     const now = new Date().toISOString();
     tx.objectStore('items').put({ id: 'gz-heavy', name: 'Gz Schwer', category: 'tools', ownership: 'owned', weightG: 9000, weightStatus: 'measured', domains: ['bikepacking'], updatedAt: now });
     tx.objectStore('items').put({ id: 'gz-light', name: 'Gz Leicht', category: 'tools', ownership: 'owned', weightG: 3000, weightStatus: 'measured', domains: ['bikepacking'], updatedAt: now });
     const g = tx.objectStore('trips').get(arg);
     g.onsuccess = () => { const tr = g.result; tr.entries = [...tr.entries, { itemId: 'gz-heavy', slot: 'top', qty: 1, packed: false }]; tx.objectStore('trips').put(tr); };
     tx.oncomplete = () => res(true); tx.onerror = rej;`,
    TRIP,
  );
  await page.reload();
  await expect(page.locator('.calm-pack')).toBeVisible();

  const card = page.locator('[data-weight-goal]');
  const shot = async (name) => {
    if (!SHOTS) return;
    mkdirSync(SHOTS, { recursive: true });
    await page.evaluate(() => document.fonts.ready);
    await card.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    await page.screenshot({ path: `${SHOTS}/${name}-${info.project.name}.png` });
  };
  await card.scrollIntoViewIfNeeded();
  await expect(card.locator('h3')).toHaveText(T('Weight target'));
  await expect(card.locator('[data-goal-state]')).toHaveCount(0);
  await shot('1-ohne-ziel');

  // a wrong text is refused and says so
  await card.locator('[data-goal-edit]').click();
  await card.locator('[data-goal-input]').fill('viel');
  await card.locator('[data-goal-save]').click();
  await expect(card.locator('[data-goal-bad]')).toBeVisible();
  // a target far below the weight: over, the three heaviest things, the heavy one first with its lighter piece
  await card.locator('[data-goal-input]').fill('1,5');
  await card.locator('[data-goal-save]').click();
  await expect(card.locator('[data-goal-state="over"]')).toContainText(/über deinem Ziel von 1[.,]5 kg/);
  const ideas = card.locator('[data-goal-idea]');
  await expect(ideas).toHaveCount(3);
  await expect(ideas.first()).toHaveAttribute('data-goal-idea', 'gz-heavy');
  await expect(ideas.first().locator('[data-goal-alt]')).toBeVisible();
  const altId = await ideas.first().locator('[data-goal-alt]').getAttribute('data-goal-alt');
  expect(altId).toBeTruthy();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  await shot('2-drueber');

  // the target is kept on the tour
  const goalOf = () => idb(page, `const g = db.transaction('trips').objectStore('trips').get(arg); g.onsuccess = () => res(g.result.weightGoalG ?? null);`, TRIP);
  expect(await goalOf()).toBe(1500);

  // one tap swaps the heavy piece for the lighter one of the gear
  await ideas.first().locator('[data-goal-swap]').click();
  const itemsOf = () => idb(page, `const g = db.transaction('trips').objectStore('trips').get(arg); g.onsuccess = () => res(g.result.entries.map((e) => e.itemId));`, TRIP);
  await expect.poll(itemsOf).toContain(altId);
  expect(await itemsOf()).not.toContain('gz-heavy');

  // a target above the weight: below it, no list of heavy things
  await card.locator('[data-goal-edit]').click();
  await card.locator('[data-goal-input]').fill('90');
  await card.locator('[data-goal-save]').click();
  await expect(card.locator('[data-goal-state="ok"]')).toContainText(/unter deinem Ziel von 90[.,]0 kg/);
  await expect(card.locator('[data-goal-idea]')).toHaveCount(0);
  await shot('3-darunter');

  // taking the target away
  await card.locator('[data-goal-edit]').click();
  await card.locator('[data-goal-clear]').click();
  await expect(card.locator('[data-goal-state]')).toHaveCount(0);
  await expect.poll(goalOf).toBe(null);
  expect(errors).toEqual([]);
});
