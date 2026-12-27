// Bereich: Touren
// «Seen» Schritt 2 (Noah «2b» 23.12.2026, Thread «Seen-Challenge und Sammeln in der App»): the tour suggestions name the lakes on the way of a tour
// («New lakes on the way» on the card, the list «Lakes on the way» on the tour), and the filter «With a new lake» keeps only the tours with a lake
// you have not reached. A lake counts as reached when a ride comes within 300 m of its shore (the rule of Neuland). Fictional ride, no network.
import { test, expect } from './clock.js';
import DE from '../../src/lib/i18n/de/index.js';
import FIRST200 from '../../src/lib/vorschlaege/data/netz.js';
import MORE from '../../src/lib/vorschlaege/data/netz-mehr.js';
import { mkdirSync } from 'node:fs';
import { ready } from './settle.js';
import { encodePolyline } from '../../src/lib/spur/polyline.js';

const T = (en) => DE[en] ?? en.replace(/\|[a-z ]+$/, '');
// a hard tour (from the official network) whose line passes the Wichelsee at about 4 km; the lake is not in the shapes, so it is a point of the OSM list
const TOUR = [...FIRST200, ...MORE].find((x) => x.id === 'sm-291');

const SHOTS = process.env.SHOTS_DIR ?? null;
// the new part gets a frame (Noah 01.12.2026), the picture is the real screen: phone 390, laptop 1440×800, computer 1440×900
const shot = async (page, info, name, box) => {
  if (!SHOTS) return;
  mkdirSync(SHOTS, { recursive: true });
  await box.evaluate((e) => (e.style.cssText += 'outline:3px solid #e8590c;outline-offset:3px'));
  const sizes = info.project.name === 'phone' ? [['390', null]] : [['1440x800', { width: 1440, height: 800 }], ['1440x900', { width: 1440, height: 900 }]];
  for (const [label, size] of sizes) {
    if (size) await page.setViewportSize(size);
    await box.scrollIntoViewIfNeeded();
    await page.evaluate(() => window.scrollBy(0, -90));
    await page.screenshot({ path: `${SHOTS}/${name}-${label}.png` });
  }
};
const openF = async (page) => {
  if ((await page.locator('[data-vs-filters-open]').isVisible()) && !(await page.locator('[data-vs-filters-sheet]').count())) await page.locator('[data-vs-filters-open]').click();
};
const closeF = async (page) => {
  if (await page.locator('[data-vs-filters-sheet]').count()) await page.locator('[data-vs-filters-done]').click();
  await expect(page.locator('[data-vs-filters-sheet]')).toHaveCount(0);
};
const showAll = async (page) => {
  await closeF(page);
  for (let i = 0; i < 30 && (await page.locator('[data-vs-more]').count()); i++) await page.locator('[data-vs-more]').click();
};

test('Tour suggestions: new lakes on the way, the filter «With a new lake», and a ride past the lake takes it away', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])(?!127\.0\.0\.1)/, (r) => r.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  expect(TOUR, 'the tour sm-291 is in the network').toBeTruthy();
  await page.goto('./#/');
  await ready(page);

  // the tour page: the lake is on the way and new
  await page.goto('./#/trips/vorschlaege/sm-291');
  await ready(page);
  const lakes = page.locator('[data-vs-lakes]');
  await expect(lakes).toBeVisible();
  await expect(lakes.locator('[data-vs-lake]').first()).toContainText('Wichelsee');
  await expect(lakes.locator('[data-vs-lake="lo-w136647457"]')).toHaveAttribute('data-fresh', 'yes');
  await shot(page, info, 'ST1-tour', lakes);

  // the list: the card names the lake, the filter keeps the tours with a new lake
  await page.goto('./#/trips/vorschlaege');
  await ready(page);
  await page.locator('[data-vs-view="list"]').click();
  await openF(page);
  const group = page.locator('[data-vs-neu-group]');
  await page.locator('[data-vs-neu="lakes"]').click();
  await expect(group.locator('[data-vs-neu="lakes"]')).toHaveAttribute('aria-pressed', 'true');
  await showAll(page);
  const card = page.locator('[data-vs-tour="sm-291"]');
  await expect(card).toHaveCount(1);
  await expect(card.locator('[data-vs-card-lakes]')).toContainText('Wichelsee');
  await shot(page, info, 'ST2-karte', card.locator('[data-vs-card-lakes]'));
  const n = Number((await page.locator('[data-vs-count]').innerText()).match(/\d+/)[0]);
  expect(n).toBeGreaterThan(0);

  // a ride along the whole line passes the lake: it is reached, the card line and the filter let go of it
  await page.evaluate(
    (row) =>
      new Promise((ok, bad) => {
        const r = indexedDB.open('pack-generator');
        r.onerror = () => bad(r.error);
        r.onsuccess = () => {
          const tx = r.result.transaction('activities', 'readwrite');
          tx.objectStore('activities').put(row);
          tx.oncomplete = () => (r.result.close(), ok());
          tx.onerror = () => bad(tx.error);
        };
      }),
    { id: '9301', day: '2026-10-03', kind: 'bike', type: 'MountainBikeRide', name: 'Testfahrt See', km: 60, line: encodePolyline(TOUR.line) },
  );
  await page.reload();
  await page.goto('./#/trips/vorschlaege/sm-291');
  await ready(page);
  await expect(page.locator('[data-vs-lakes] [data-vs-lake="lo-w136647457"]')).toHaveAttribute('data-fresh', 'no');
  expect(T('Already reached')).toBeTruthy();
  await page.goto('./#/trips/vorschlaege');
  await ready(page);
  await page.locator('[data-vs-view="list"]').click();
  await openF(page);
  await page.locator('[data-vs-neu="lakes"]').click();
  await showAll(page);
  await expect(page.locator('[data-vs-tour="sm-291"]')).toHaveCount(0);
  expect(errors).toEqual([]);
});
