// Bereich: Touren
// «Der Rückblick lehrt die Vorschläge» (Noah 12.12.2026 «1a»): three pleasing tours in the debrief teach a taste; the cards say so and «Your taste» sorts.
// Invented trips and debriefs, written straight into IndexedDB; nothing leaves the preview server.
import { test, expect } from './clock.js';
import FIRST200 from '../../src/lib/vorschlaege/data/netz.js';
import MORE from '../../src/lib/vorschlaege/data/netz-mehr.js';
import { ready } from './settle.js';

const ALL = [...FIRST200, ...MORE].filter((x) => !x.days);
// three trail tours of about the same length are the ones that pleased (any difficulty: they only teach)
const LIKED = ALL.filter((x) => x.single >= 40 && x.km >= 30 && x.km <= 60).slice(0, 3);

const put = (page, rows) =>
  page.evaluate(async (rows) => {
    const db = await new Promise((res, rej) => {
      const r = indexedDB.open('pack-generator');
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
    await new Promise((res, rej) => {
      const tx = db.transaction(Object.keys(rows), 'readwrite');
      for (const [t, list] of Object.entries(rows)) for (const x of list) tx.objectStore(t).put(x);
      tx.oncomplete = res;
      tx.onerror = () => rej(tx.error);
    });
    db.close();
  }, rows);

test('Tour suggestions: your taste, no lesson without rated tours', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  expect(LIKED).toHaveLength(3);
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await context.route(/^https?:\/\/(?!localhost[:/])(?!127\.0\.0\.1)/, (r) => r.abort());
  await page.goto('./#/trips/vorschlaege');
  await ready(page);
  await expect(page.locator('[data-vs-tour]').first()).toBeVisible();
  await expect(page.locator('[data-vs-taste]')).toHaveCount(0);
  await expect(page.locator('[data-vs-sort] option[value="taste"]')).toHaveCount(0);

  const trips = LIKED.map((x, i) => ({ id: `gs-trip-${i}`, name: `Beispieltour ${i}`, domain: 'bike', status: 'done', startDate: `2026-10-0${i + 1}`, days: 1, fromTour: x.id }));
  const debriefs = trips.map((x) => ({ tripId: x.id, status: 'done', weather: 'planned', amount: 'right', bags: 'fine', note: '', items: {}, missing: [], applied: [], km: null, doneAt: '2026-10-05T18:00:00.000Z', joy: { fun: 5, nature: 4, flow: 5, company: 4 } }));
  await put(page, { trips, debriefs });
  await page.reload();
  await ready(page);

  const sort = page.locator('[data-vs-sort]');
  await expect(sort.locator('option[value="taste"]')).toHaveCount(1);
  await sort.selectOption('taste');
  const first = page.locator('[data-vs-tour]').first();
  await expect(first.locator('[data-vs-taste]')).toContainText(/Weil dir .*gefiel/);
});
