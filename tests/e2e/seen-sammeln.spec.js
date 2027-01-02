// Bereich: Neuland, Träume und Abenteuer
// «Seen» Schritt 4 (Noah «5a und c» 23.12.2026, Thread «Seen-Challenge und Sammeln in der App»): the goal card for passes and waterfalls in Neuland, and the
// new sights on the way of a tour suggestion («New sight on the way», list on the tour, filter «With a new sight»). The OpenStreetMap places are made up and
// put into the device store (no network, fictional data).
import { test, expect } from './clock.js';
import FIRST200 from '../../src/lib/vorschlaege/data/netz.js';
import MORE from '../../src/lib/vorschlaege/data/netz-mehr.js';
import { mkdirSync } from 'node:fs';
import { ready } from './settle.js';

const TOUR = [...FIRST200, ...MORE].find((x) => x.id === 'sm-291');
const SHOTS = process.env.SHOTS_DIR ?? null;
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
const put = (page, store, rows) =>
  page.evaluate(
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
const openF = async (page) => {
  if ((await page.locator('[data-vs-filters-open]').isVisible()) && !(await page.locator('[data-vs-filters-sheet]').count())) await page.locator('[data-vs-filters-open]').click();
};
const showAll = async (page) => {
  if (await page.locator('[data-vs-filters-sheet]').count()) await page.locator('[data-vs-filters-done]').click();
  await expect(page.locator('[data-vs-filters-sheet]')).toHaveCount(0);
  for (let i = 0; i < 30 && (await page.locator('[data-vs-more]').count()); i++) await page.locator('[data-vs-more]').click();
};

test('Goal cards for passes and waterfalls, and new sights on the way of a tour', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])(?!127\.0\.0\.1)/, (r) => r.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  expect(TOUR, 'the tour sm-291 is in the network').toBeTruthy();
  const mid = TOUR.line[Math.floor(TOUR.line.length / 2)];
  await page.goto('./#/');
  await ready(page);
  // a waterfall right on the line and a tower far away, as if Neuland had loaded them from OpenStreetMap a moment ago
  await put(page, 'meta', [{ key: 'neuland.osm', value: { at: 9e12, tried: 9e12, sets: { towers: [['Turm weit weg', 46.2, 7.1, null, 'n902']], bridges: [], waterfalls: [['Wasserfall am Weg', mid[0], mid[1], null, 'n901']] } } }]);

  // Neuland: the goal card of the passes (they know their canton) and of the waterfalls
  await page.goto('./#/neuland?c=passes');
  await ready(page);
  const passes = page.locator('[data-sammel-ziel="passes"]');
  await expect(passes).toBeVisible();
  await expect(passes.locator('[data-sz-count]')).toContainText('0');
  await expect(passes).toContainText('Ziel: alle Pässe');
  // «Wo am meisten fehlt» is closed until a tap (Noah «4a» 02.01.2027), and the three countries are written out (Noah «3a»)
  await expect(passes.locator('[data-sz-kt]').first()).toBeHidden();
  await passes.locator('[data-sz-most] > summary').click();
  await expect(passes.locator('[data-sz-kt]').first()).toBeVisible();
  await expect(passes.locator('[data-sz-kt="I"]')).toContainText('Italien');
  await expect(passes.locator('[data-sz-kt="A"]')).toContainText('Österreich');
  await expect(passes.locator('[data-sz-kt="F"]')).toContainText('Frankreich');
  await shot(page, info, 'SZ1-paesse', passes);
  await page.locator('[data-nl-chips]').getByRole('button', { name: /Wasserfälle/ }).click();
  const falls = page.locator('[data-sammel-ziel="waterfalls"]');
  await expect(falls).toBeVisible();
  await expect(falls).toContainText('Ziel: alle Wasserfälle');
  await expect(falls.locator('[data-sz-count]')).toContainText('von 1');

  // Heute: ONE quiet line for the five collections, it can be hidden
  await page.goto('./#/');
  await ready(page);
  const zeile = page.locator('[data-sammel-zeile]');
  await expect(zeile).toBeVisible();
  await expect(zeile).toContainText('Alpenpässe 0 von 130');
  await expect(zeile).toContainText('Wasserfälle 0 von 1');
  await shot(page, info, 'SZ0-heute', zeile);
  await zeile.locator('[data-sammel-zeile-hide]').click();
  await expect(page.locator('[data-sammel-zeile]')).toHaveCount(0);

  // the tour: the waterfall is on the way and new, the card names it, the filter keeps the tour
  await page.goto('./#/trips/vorschlaege/sm-291');
  await ready(page);
  const sights = page.locator('[data-vs-sights]');
  await expect(sights).toBeVisible();
  await expect(sights.locator('[data-vs-sight="o-n901"]')).toHaveAttribute('data-fresh', 'yes');
  await shot(page, info, 'SZ2-tour', sights);
  await page.goto('./#/trips/vorschlaege');
  await ready(page);
  await page.locator('[data-vs-view="list"]').click();
  await openF(page);
  await page.locator('[data-vs-neu="sights"]').click();
  await showAll(page);
  const card = page.locator('[data-vs-tour="sm-291"]');
  await expect(card).toHaveCount(1);
  await expect(card.locator('[data-vs-card-sights]')).toContainText('Wasserfall am Weg');
  await shot(page, info, 'SZ3-karte', card.locator('[data-vs-card-sights]'));
  expect(errors).toEqual([]);
});
