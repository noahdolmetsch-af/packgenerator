// Bereich: Touren
// «Meine Einkehr-Orte» (Noah 07.12.2026 «2.2»): a thumb and one line for a place for a stop, on the tour page and in the debrief of a trip.
// Overpass is faked (invented places on the line of a real suggestion tour); nothing leaves the preview server.
import { test, expect } from './clock.js';
import DE from '../../src/lib/i18n/de/index.js';
import FIRST200 from '../../src/lib/vorschlaege/data/netz.js';
import { fileURLToPath } from 'node:url';
import { ready, importAndSettle } from './settle.js';

const T = (en) => DE[en] ?? en.replace(/\|[a-z ]+$/, '');
const FIX = fileURLToPath(new URL('../fixtures/gesamttest/test_data_gtp_daten.json', import.meta.url));
const TOUR = FIRST200.find((x) => x.km >= 25 && x.km <= 60 && x.line.length > 40 && !x.days && x.et > 0);
const at = (f) => TOUR.line[Math.round((TOUR.line.length - 1) * f)];

async function fakeOverpass(context) {
  await context.route(/overpass/, (r) => {
    if (!(r.request().postData() ?? '').includes('alpine_hut')) return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ elements: [] }) });
    const [a, b] = [at(0.5), at(0.25)];
    return r.fulfill({
      contentType: 'application/json',
      body: JSON.stringify({ elements: [
        { type: 'node', id: 11, lat: a[0], lon: a[1], tags: { amenity: 'restaurant', name: 'Gasthaus Fiktiv', opening_hours: 'Mo-Su 09:00-18:00' } },
        { type: 'node', id: 12, lat: b[0], lon: b[1], tags: { amenity: 'cafe', name: 'Café Beispiel' } },
      ] }),
    });
  });
}

test('Tour page: a thumb and a note for a place for a stop, shown again, only your places', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await context.route(/^https?:\/\/(?!localhost[:/])(?!127\.0\.0\.1)/, (r) => r.abort());
  await fakeOverpass(context);
  await page.goto(`./#/trips/vorschlaege/${TOUR.id}`);
  await ready(page);
  const ek = page.locator('[data-vs-einkehr]');
  await expect(ek.locator('[data-vs-ek-stop]')).toHaveCount(2);
  const gasthaus = ek.locator('[data-vs-ek-stop]', { hasText: 'Gasthaus Fiktiv' });
  await expect(gasthaus.locator('[data-mine-note]')).toHaveCount(0);
  await gasthaus.locator('summary').click(); // a place is one quiet row: the thumb comes on a tap
  await gasthaus.locator('[data-mine-up]').click();
  await expect(gasthaus.locator('[data-mine-up]')).toHaveAttribute('aria-pressed', 'true');
  const note = gasthaus.locator('[data-mine-note]');
  await expect(note).toBeVisible();
  await note.fill('Rösti top, nur bar');
  await note.press('Tab');
  // the chip «Your places» appears and shows only this place
  const chip = ek.locator('[data-vs-ek-kind="mine"]');
  await expect(chip).toBeVisible();
  await chip.click();
  await expect(ek.locator('[data-vs-ek-stop]')).toHaveCount(1);
  await expect(ek.locator('[data-vs-ek-stop]')).toContainText('Gasthaus Fiktiv');
  // kept: after a reload the thumb and the note are still there
  await page.reload();
  await ready(page);
  const again = page.locator('[data-vs-einkehr] [data-vs-ek-stop]', { hasText: 'Gasthaus Fiktiv' });
  await expect(again.locator('[data-mine-up]')).toHaveAttribute('aria-pressed', 'true');
  await expect(again.locator('[data-mine-note]')).toHaveValue('Rösti top, nur bar');
  // the same thumb again takes it back, the note stays; with the note cleared too the place is no longer «yours»
  // the page keeps a row open over a reload (like every fold of the app): open it only when it is closed
  if (!(await again.locator('details').evaluate((d) => d.open))) await again.locator('summary').click();
  await again.locator('[data-mine-up]').click();
  await expect(again.locator('[data-mine-up]')).toHaveAttribute('aria-pressed', 'false');
  await again.locator('[data-mine-note]').fill('');
  await again.locator('[data-mine-note]').press('Tab');
  await expect(page.locator('[data-vs-einkehr] [data-vs-ek-kind="mine"]')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('Debrief: the stops of a trip get a thumb and a note, and the tour page shows them again', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./');
  await importAndSettle(page, FIX);
  await context.route(/^https?:\/\/(?!localhost[:/])(?!127\.0\.0\.1)/, (r) => r.abort());
  await fakeOverpass(context);
  await page.goto(`./#/trips/vorschlaege/${TOUR.id}`);
  await ready(page);
  await page.locator('[data-vs-ek-plan]').click();
  const sheet = page.locator('dialog.plansheet');
  await expect(sheet).toBeVisible();
  await sheet.getByRole('button', { name: T('Create the trip') }).click();
  await expect(page).toHaveURL(/#\/pack/);
  const tripId = await page.evaluate(
    () =>
      new Promise((res, rej) => {
        const open = indexedDB.open('pack-generator');
        open.onerror = rej;
        open.onsuccess = () => {
          const all = open.result.transaction('trips').objectStore('trips').getAll();
          all.onsuccess = () => res(all.result.filter((x) => x.fromTour).sort((a, b) => String(b.created ?? '').localeCompare(String(a.created ?? '')))[0]?.id ?? null);
        };
      }),
  );
  expect(tripId).toBeTruthy();
  // the trip is ridden: it started three days ago and is finished, so the debrief form is there
  const past = await page.evaluate(() => new Date(Date.now() - 3 * 864e5).toLocaleDateString('en-CA', { timeZone: 'Europe/Zurich' }));
  await page.evaluate(
    ([id, day]) =>
      new Promise((res, rej) => {
        const open = indexedDB.open('pack-generator');
        open.onerror = rej;
        open.onsuccess = () => {
          const tx = open.result.transaction('trips', 'readwrite');
          const store = tx.objectStore('trips');
          const get = store.get(id);
          get.onsuccess = () => store.put({ ...get.result, startDate: day, days: 1, finished: true });
          tx.oncomplete = () => res(true);
          tx.onerror = rej;
        };
      }),
    [tripId, past],
  );
  await page.goto(`./#/debrief/${tripId}`);
  await page.reload();
  await ready(page);
  const block = page.locator('[data-debrief-einkehr]');
  await expect(block).toBeVisible();
  const row = block.locator('[data-debrief-einkehr-place]').first();
  await row.locator('[data-mine-down]').click();
  await expect(row.locator('[data-mine-down]')).toHaveAttribute('aria-pressed', 'true');
  await row.locator('[data-mine-note]').fill('Service zu langsam');
  await row.locator('[data-mine-note]').press('Tab');
  // back on the tour page the place says so
  await page.goto(`./#/trips/vorschlaege/${TOUR.id}`);
  await ready(page);
  await expect(page.locator('[data-vs-einkehr] [data-vs-ek-stop]:has([data-mine-down][aria-pressed="true"]) [data-mine-note]')).toHaveValue('Service zu langsam');
  await expect(page.locator('[data-vs-einkehr] [data-vs-ek-kind="mine"]')).toBeVisible();
  expect(errors).toEqual([]);
});
