// Bereich: Touren
// «Einkehr je Tag» (Noah 12.12.2026 «3a»): on a tour of several days the places for a stop stand under their day and the hours count from the start of that day.
// Overpass is faked (invented places on the line of a real two-day suggestion); nothing leaves the preview server.
import { test, expect } from './clock.js';
import FIRST200 from '../../src/lib/vorschlaege/data/netz.js';
import MORE from '../../src/lib/vorschlaege/data/netz-mehr.js';
import { daysOf } from '../../src/lib/vorschlaege/tage.js';
import { ready } from './settle.js';

const TOUR = daysOf([...FIRST200, ...MORE]).find((x) => x.days === 2 && x.line.length > 40 && x.cuts?.length === 1);
const atKm = (km) => TOUR.line[Math.round((TOUR.line.length - 1) * (km / TOUR.km))];

test('Tour suggestions: a tour of two days has its stops under day 1 and day 2, the hours count from the day start', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await context.route(/^https?:\/\/(?!localhost[:/])(?!127\.0\.0\.1)/, (r) => r.abort());
  const cut = TOUR.cuts[0];
  await context.route(/overpass/, (r) => {
    if (!(r.request().postData() ?? '').includes('alpine_hut')) return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ elements: [] }) });
    const [a, b] = [atKm(cut * 0.5), atKm(cut + 2)];
    return r.fulfill({
      contentType: 'application/json',
      body: JSON.stringify({ elements: [
        { type: 'node', id: 21, lat: a[0], lon: a[1], tags: { amenity: 'restaurant', name: 'Gasthaus Tag Eins' } },
        { type: 'node', id: 22, lat: b[0], lon: b[1], tags: { amenity: 'cafe', name: 'Café Tag Zwei' } },
      ] }),
    });
  });
  await page.goto(`./#/trips/vorschlaege/${TOUR.id}`);
  await ready(page);
  const ek = page.locator('[data-vs-einkehr]');
  await expect(ek.locator('[data-vs-ek-dayh]')).toHaveCount(2);
  await expect(ek.locator('[data-vs-ek-dayh="1"]')).toContainText('Tag 1');
  await expect(ek.locator('[data-vs-ek-dayh="2"]')).toContainText('Tag 2');
  const second = ek.locator('[data-vs-ek-stop]', { hasText: 'Café Tag Zwei' });
  // two kilometres after the night: a few minutes from the start of day 2, not the hours of the whole way
  await expect(second).toContainText(/nach etwa \d+ Min/);
  await expect(ek.locator('[data-vs-ek-multinote]')).toBeVisible();
  await expect(ek.locator('[data-vs-ek-variants]')).toHaveCount(0);
  expect(errors).toEqual([]);
});

// «Weitere Einkehr» (Noah 13.12.2026): per day «show more» and the places beside the tour, asked on a tap.
test('Tour suggestions: more places per day and further places beside the tour', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await context.route(/^https?:\/\/(?!localhost[:/])(?!127\.0\.0\.1)/, (r) => r.abort());
  const cut = TOUR.cuts[0];
  const el = (id, km, tags, away = 0) => {
    const i = Math.min(TOUR.line.length - 2, Math.round((TOUR.line.length - 1) * (km / TOUR.km)));
    const [a, b] = [TOUR.line[i], TOUR.line[i + 1]];
    const k = Math.cos((a[0] * Math.PI) / 180);
    const dy = (b[0] - a[0]) * 111000;
    const dx = (b[1] - a[1]) * 111000 * k;
    const len = Math.hypot(dx, dy) || 1;
    return { type: 'node', id, lat: a[0] + ((dx / len) * away) / 111000, lon: a[1] + ((-dy / len) * away) / (111000 * k), tags };
  };
  const day1 = Array.from({ length: 8 }, (_, i) => el(100 + i, cut * (0.04 + 0.11 * i), { amenity: 'restaurant', name: `Gasthaus Nummer ${i + 1}` }));
  await context.route(/overpass/, (r) => {
    const q = r.request().postData() ?? '';
    if (!q.includes('alpine_hut')) return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ elements: [] }) });
    const far = el(200, cut + 8, { amenity: 'cafe', name: 'Dorfbeiz abseits' }, 800);
    const elements = decodeURIComponent(q).includes('around:1000') ? [...day1, far] : day1;
    return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ elements }) });
  });
  await page.goto(`./#/trips/vorschlaege/${TOUR.id}`);
  await ready(page);
  const ek = page.locator('[data-vs-einkehr]');
  await expect(ek.locator('[data-vs-ek-dayh="1"]')).toBeVisible();
  // day 1 shows six places and its own button for the rest
  const more = ek.locator('[data-vs-ek-daymore="1"]');
  await expect(more).toContainText('Noch 2 von Tag 1 zeigen');
  await expect(ek.locator('[data-vs-ek-stop]')).toHaveCount(6);
  await more.click();
  await expect(ek.locator('[data-vs-ek-stop]')).toHaveCount(8);
  await more.click();
  await expect(ek.locator('[data-vs-ek-stop]')).toHaveCount(6);
  // the places beside the tour come only on a tap, apart from the places on the way
  await expect(ek.locator('[data-vs-ek-far]')).toHaveCount(0);
  await ek.locator('[data-vs-ek-day-fold="2"] > summary').click(); // day 2 starts closed
  await ek.locator('[data-vs-ek-far-btn="2"]').click();
  const far = ek.locator('[data-vs-ek-far="2"]');
  await expect(far).toContainText('Dorfbeiz abseits');
  await expect(far).toContainText(/Umweg etwa \d+ Min/);
  await expect(far).toContainText(/\d+ m neben der Tour/);
  await expect(ek.locator('[data-vs-ek-far="1"]')).toHaveCount(0);
  expect(errors).toEqual([]);
});
