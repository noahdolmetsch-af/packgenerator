// Bereich: Touren
// «Jede Tour öffnet ihre eigene Seite» (Noah 27.12.2026, Thread «Planungsseite zeigt falsche Tour reparieren»): the tour path of a tour
// that is NOT the one opened last leads to that tour (not to the last one); so does an address with ?trip=. Fictional data, German UI.
import { test, expect } from './clock.js';
import { mkdirSync } from 'node:fs';
import DE from '../../src/lib/i18n/de/index.js';
import { ready } from './settle.js';

const P = 'test_data_tea_';
const T = (en) => DE[en] ?? en.replace(/\|[a-z ]+$/, '');
const SHOTS = process.env.SHOTS_DIR ?? null;
const shot = async (page, info, name) => {
  if (!SHOTS) return;
  mkdirSync(SHOTS, { recursive: true });
  await page.screenshot({ path: `${SHOTS}/${name}-${info.project.name === 'phone' ? '390' : '1440'}.png` });
};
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


const trips = () => [
  { id: `${P}gloria`, title: `${P}La Gloria`, domain: 'bikepacking', startDate: plusDays(12), days: 3, status: 'planned', entries: [], ready: [], route: { km: 291 } },
  { id: `${P}jura`, title: `${P}Jura-Runde`, domain: 'bikepacking', startDate: plusDays(5), days: 2, status: 'planned', entries: [], ready: [], route: { km: 140 } },
];

test('Tour page of another tour (old path address): «Anreise und Unterkunft» opens THIS tour, not the one opened last', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (r) => r.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./');
  await ready(page);
  await put(page, 'trips', trips());
  // the Jura tour was opened last on this device
  await page.evaluate((id) => localStorage.setItem('pack.currentTrip', id), `${P}jura`);
  await page.goto(`./#/trips/pfad?t=${P}gloria`);
  await page.reload();
  await ready(page);
  await expect(page).toHaveURL(/#\/tour\//); // the old address of the path leads to the page of THIS tour
  await expect(page.locator('h1').first()).toContainText(`${P}La Gloria`);
  await expect(page.locator('[data-tourpfad]')).toBeVisible();
  await page.locator('[data-tourpfad-details] summary').click(); // the four phases are a closed line first
  const row = page.locator('[data-pfad-row="anreise"]');
  const planen = page.locator('[data-pfad-phase="planen"]');
  await expect(planen).toBeVisible();
  if ((await planen.getAttribute('data-state')) !== 'now') await planen.locator('.ph-head').click(); // the current phase is open by itself
  await expect(row).toBeVisible();
  await shot(page, info, 'vorher-pfad');
  await row.click();
  await expect(page).toHaveURL(/#\/pack$/); // the clean address stays
  await expect(page.locator('h1').first()).toContainText(`${P}La Gloria`);
  await expect(page.locator('body')).not.toContainText(`${P}Jura-Runde Skitour`);
  await shot(page, info, 'nachher-plan');
  expect(await page.evaluate(() => localStorage.getItem('pack.currentTrip'))).toBe(`${P}gloria`);
  expect(errors).toEqual([]);
});

test('An address with ?trip= opens that tour on the Plan, Pack and On the way pages', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (r) => r.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./');
  await ready(page);
  await put(page, 'trips', trips());
  await page.evaluate((id) => localStorage.setItem('pack.currentTrip', id), `${P}jura`);
  for (const [href, clean] of [['#/pack', /#\/pack$/], ['#/pack?day', /#\/pack\?day$/]]) {
    await page.goto(`./${href.includes('?') ? `${href}&` : `${href}?`}trip=${P}gloria`);
    await page.reload();
    await ready(page);
    await expect(page).toHaveURL(clean);
    await expect(page.locator('h1').first()).toContainText(`${P}La Gloria`);
    await page.evaluate((id) => localStorage.setItem('pack.currentTrip', id), `${P}jura`);
  }
  expect(errors).toEqual([]);
});
