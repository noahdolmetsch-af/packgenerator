// Bereich: Touren
// «Einkehr entlang der ganzen Strecke» (Noah 20.12.2026: «vor allem Orte am Anfang der Strecke»): eine Stadt am Start mit vielen Orten
// verdrängt die Orte weiter hinten nicht; die zugeklappte Liste zeigt Orte über die ganze Tour. Overpass wird nachgebaut (erfundene Orte).
import { test, expect } from './clock.js';
import DE from '../../src/lib/i18n/de/index.js';
import FIRST200 from '../../src/lib/vorschlaege/data/netz.js';
import { ready } from './settle.js';

const T = (en) => DE[en] ?? en.replace(/\|[a-z ]+$/, '');
const TOUR = FIRST200.find((x) => x.km >= 35 && x.km <= 60 && x.line.length > 60 && !x.days && x.et > 0);
const at = (f) => TOUR.line[Math.round((TOUR.line.length - 1) * f)];

test('A stop on the way: places over the whole tour, not only the town at the start', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (r) => r.abort());
  // a town at the start: 30 restaurants in the first two percent of the way, one place near the end
  const town = Array.from({ length: 30 }, (_, i) => {
    const p = at(0.0005 * i);
    return { type: 'node', id: 100 + i, lat: p[0] + (i % 5) * 0.00001, lon: p[1], tags: { amenity: 'restaurant', name: `Stadtbeiz ${i + 1}` } };
  });
  const end = at(0.9);
  const els = [...town, { type: 'node', id: 900, lat: end[0], lon: end[1], tags: { amenity: 'cafe', name: 'Café Ende' } }];
  await context.route(/overpass/, (r) => {
    if (!(r.request().postData() ?? '').includes('alpine_hut')) return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ elements: [] }) });
    return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ elements: els }) });
  });
  await page.goto(`./#/trips/vorschlaege/${TOUR.id}`);
  await ready(page);
  const ek = page.locator('[data-vs-einkehr]');
  // closed: six rows, and the place near the end is one of them (before, the six of the town came first)
  await expect(ek.locator('[data-vs-ek-stop]')).toHaveCount(6);
  await expect(ek.locator('[data-vs-ek-list]')).toContainText('Café Ende');
  // «Show all»: every kept place by km, the town is cut to the limit of its stretch, the place at the end is last
  const more = ek.locator('[data-vs-ek-more]');
  await expect(more).toBeVisible();
  await more.click();
  const names = await ek.locator('[data-vs-ek-stop] b').allInnerTexts();
  expect(names.at(-1)).toBe('Café Ende');
  expect(names.length).toBeGreaterThan(6);
  expect(names.length).toBeLessThan(31);
  await expect(more).toHaveText(T('Show fewer'));
  expect(errors).toEqual([]);
});
