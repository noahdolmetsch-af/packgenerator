// Bereich: Touren
// «Einkehr»: ein Stück der Tour, für das die Kartenserver nicht geantwortet haben (Fund beim Live-Test 20.12.2026). Dort steht keine
// Warnung «nichts Offenes», sondern die Zeile «Noch nicht geladen» mit dem Knopf «Nochmals suchen». Overpass wird nachgebaut.
import { test, expect } from './clock.js';
import FIRST200 from '../../src/lib/vorschlaege/data/netz.js';
import { ready } from './settle.js';

const TOUR = FIRST200.find((x) => x.km >= 35 && x.km <= 60 && x.line.length > 60 && !x.days && x.et > 0);
const at = (f) => TOUR.line[Math.round((TOUR.line.length - 1) * f)];
const place = (id, f, name) => {
  const p = at(f);
  return { type: 'node', id, lat: p[0], lon: p[1], tags: { amenity: 'restaurant', name, opening_hours: 'Mo-Su 06:00-22:00' } };
};

test('A stop on the way: a piece the servers did not answer is not loaded yet, not empty', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (r) => r.abort());
  // places only in the second half; the first piece of the tour gets no answer from any server
  const els = [0.55, 0.65, 0.75, 0.85, 0.95].map((f, i) => place(800 + i, f, `Beiz ${i + 1}`));
  let firstBody = null;
  await context.route(/overpass/, (r) => {
    const body = r.request().postData() ?? '';
    if (!body.includes('alpine_hut')) return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ elements: [] }) });
    firstBody ??= body;
    if (body === firstBody) return r.fulfill({ status: 504, body: 'busy' });
    return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ elements: els }) });
  });
  await page.goto(`./#/trips/vorschlaege/${TOUR.id}`);
  await ready(page);
  const ek = page.locator('[data-vs-einkehr]');
  await expect(ek.locator('[data-vs-ek-stop]').first()).toBeAttached();
  // the line says what is not loaded, from km 0
  await expect(ek.locator('[data-vs-ek-holes]')).toBeVisible();
  await expect(ek.locator('[data-vs-ek-holes]')).toContainText('Noch nicht geladen');
  await expect(ek.locator('[data-vs-ek-holes]')).toContainText('km 0');
  await expect(ek.locator('[data-vs-ek-retry]')).toBeVisible();
  // no warning «from the start … nothing open» where nothing was loaded; the stretch counted from the start is not named either
  await expect(ek.locator('[data-vs-ek-gap]')).toHaveCount(0);
  await expect(ek.locator('[data-vs-ek-sum]')).not.toContainText('km 0–');
  expect(errors).toEqual([]);
});
