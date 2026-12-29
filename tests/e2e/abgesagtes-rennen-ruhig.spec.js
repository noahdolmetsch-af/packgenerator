// Bereich: Rennen
// Widersprüche-Jagd Runde 4 (Noah 28.12.2026 «ja»): a race marked «Fällt aus» looks cancelled on the race page and on the race check too:
// the ONE calm page «Plan again» instead of «Anmeldetag überfällig» and «Route laden». A race that is on keeps its page.
// Fictional data, German UI.
import { test, expect } from './clock.js';
import { ready } from './settle.js';

const P = 'test_data_abgr_';
const plusDays = (n) => {
  const d = new Date(`${new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' })}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

async function put(page, store, rows) {
  await page.evaluate(
    ([name, list]) =>
      new Promise((ok, bad) => {
        const r = indexedDB.open('pack-generator');
        r.onerror = () => bad(r.error);
        r.onsuccess = () => {
          const tx = r.result.transaction(name, 'readwrite');
          for (const row of list) tx.objectStore(name).put(row);
          tx.oncomplete = () => (r.result.close(), ok());
          tx.onerror = () => bad(tx.error);
        };
      }),
    [store, rows],
  );
}

const race = (id, extra = {}) => ({ id: `${P}${id}`, title: `${P}Alpenrennen ${id}`, domain: 'bikepacking', startDate: plusDays(20), days: 4, status: 'planned', entries: [], ready: [], sets: { race: true }, ...extra });

async function open(page, context, hash) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (r) => r.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./');
  await ready(page);
  await put(page, 'trips', [race('aus', { skipped: true }), race('an')]);
  await page.goto(`./${hash}`);
  await page.reload();
  await ready(page);
}

test('A cancelled race is one calm page on the race page and on the race check', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  for (const hash of [`#/race/${P}aus`, `#/race/${P}aus/ride`, `#/race/${P}aus/prepare`, `#/racecheck/${P}aus`]) {
    await open(page, context, hash);
    await expect(page.locator('[data-skipped-tour]'), hash).toBeVisible();
    await expect(page.locator('[data-skipped-replan]')).toBeVisible();
    // no tabs of the race, no overdue lines
    await expect(page.locator('[data-race-tab]')).toHaveCount(0);
    await expect(page.locator('main')).not.toContainText('überfällig');
  }
  expect(errors).toEqual([]);
});

test('A race that is on keeps its tabs', async ({ page, context }) => {
  await open(page, context, `#/race/${P}an`);
  await expect(page.locator('[data-skipped-tour]')).toHaveCount(0);
  await expect(page.locator('[data-race-tab]').first()).toBeVisible();
});
