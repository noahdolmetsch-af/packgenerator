// Bereich: Touren
// «Verkehr und Radweg» und «Wasser und Rast» der Tourenseite (Noah 27.12.2026 «A und c»): the strip by the kind of way and the card with water,
// shelters, toilets and picnic spots. Overpass is made up (a road for cars at the start, a cycle way for the rest, three places on the line).
import { test, expect } from './clock.js';
import DE from '../../src/lib/i18n/de/index.js';
import FIRST200 from '../../src/lib/vorschlaege/data/netz.js';
import { ready } from './settle.js';

const T = (en) => DE[en] ?? en.replace(/\|[a-z ]+$/, '');
const TOUR = FIRST200.find((x) => x.km >= 25 && x.km <= 60 && x.line.length > 40 && !x.days && x.et > 0);
const at = (f) => TOUR.line[Math.round((TOUR.line.length - 1) * f)];
const geom = (from, to) => TOUR.line.slice(from, to).map(([lat, lon]) => ({ lat, lon }));

test('Tour page: strip by the kind of way, longest stretch for cars, water and rest stops with km', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await context.route(/^https?:\/\/(?!localhost[:/])(?!127\.0\.0\.1)/, (r) => r.abort());
  await context.route(/overpass/, (r) => {
    const q = decodeURIComponent((r.request().postData() ?? '').replace(/\+/g, ' '));
    if (q.includes('drinking_water')) {
      const [a, b, c] = [at(0.3), at(0.5), at(0.7)];
      return r.fulfill({
        contentType: 'application/json',
        body: JSON.stringify({ elements: [
          { type: 'node', id: 21, lat: a[0], lon: a[1], tags: { amenity: 'drinking_water', name: 'Dorfbrunnen Fiktiv' } },
          { type: 'node', id: 22, lat: b[0], lon: b[1], tags: { amenity: 'toilets' } },
          { type: 'node', id: 23, lat: c[0], lon: c[1], tags: { amenity: 'shelter', shelter_type: 'weather_shelter' } },
        ] }),
      });
    }
    if (q.includes('"highway"')) {
      const cut = Math.round(TOUR.line.length * 0.3);
      return r.fulfill({
        contentType: 'application/json',
        body: JSON.stringify({ elements: [
          { type: 'way', id: 1, tags: { highway: 'secondary' }, geometry: geom(0, cut + 1) },
          { type: 'way', id: 2, tags: { highway: 'cycleway' }, geometry: geom(cut, TOUR.line.length) },
        ] }),
      });
    }
    return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ elements: [] }) });
  });
  await page.goto(`./#/trips/vorschlaege/${TOUR.id}`);
  await ready(page);

  // the strip: the road for cars and the cycle way both show with a share, and the longest stretch for cars is named
  const vk = page.locator('[data-vs-verkehr]');
  await expect(vk.locator('h3')).toHaveText(T('Traffic and bike paths'));
  await expect(vk).toContainText(T('Road for cars|verkehr'));
  await expect(vk).toContainText(T('Cycle way|verkehr'));
  await expect(vk.locator('[data-vs-verkehr-busy]')).toContainText('km 0');
  await expect(vk).toContainText(/\d+ %/);

  // the card: three places, the water gap and the km of every place
  const rs = page.locator('[data-vs-rast]');
  await expect(rs.locator('[data-vs-rast-item]')).toHaveCount(3);
  await expect(rs.locator('[data-vs-rast-count="water"]')).toContainText('1');
  await expect(rs.locator('[data-vs-rast-gap]')).toContainText(T('Longest stretch without drinking water: {km} km, at km {a}–{b}.').split('{km}')[0]);
  await expect(rs.locator('[data-vs-rast-item="water"]')).toContainText('Dorfbrunnen Fiktiv');
  await expect(rs.locator('[data-vs-rast-item="toilet"]')).toContainText(T('Toilet|rast'));
  await expect(rs.locator('[data-vs-rast-item="shelter"]')).toContainText(T('Shelter|rast'));
  expect(errors).toEqual([]);
});

test('Tour page: nothing entered says so and never says there is no water', async ({ page, context }) => {
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await context.route(/^https?:\/\/(?!localhost[:/])(?!127\.0\.0\.1)/, (r) => r.abort());
  await context.route(/overpass/, (r) => r.fulfill({ contentType: 'application/json', body: JSON.stringify({ elements: [] }) }));
  await page.goto(`./#/trips/vorschlaege/${TOUR.id}`);
  await ready(page);
  await expect(page.locator('[data-vs-rast-empty]')).toContainText(T('Nothing is entered in OpenStreetMap along this tour: no fountain, shelter, toilet or picnic spot. That does not mean there is none. Take enough water with you.'));
  await expect(page.locator('[data-vs-verkehr]')).toHaveCount(0);
});
