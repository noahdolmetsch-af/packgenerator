// Bereich: Touren
// «Einkehr entlang der ganzen Strecke», Schritt 2 (Noah «1-5a» 20.12.2026): der Streifen mit einem Punkt je Ort (Tipp zeigt nur
// diesen Abschnitt), die Warnzeile vor einer langen Strecke ohne offenen Ort und «Passt fürs Mittagessen / für einen Kaffee».
// Overpass wird nachgebaut (erfundene Orte auf der Linie einer echten Vorschlags-Tour).
import { test, expect } from './clock.js';
import DE from '../../src/lib/i18n/de/index.js';
import FIRST200 from '../../src/lib/vorschlaege/data/netz.js';
import { ready } from './settle.js';

const T = (en) => DE[en] ?? en.replace(/\|[a-z ]+$/, '');
const TOUR = FIRST200.find((x) => x.km >= 35 && x.km <= 60 && x.line.length > 60 && !x.days && x.et > 0);
const at = (f) => TOUR.line[Math.round((TOUR.line.length - 1) * f)];
const place = (id, f, name, hours = 'Mo-Su 06:00-22:00') => {
  const p = at(f);
  return { type: 'node', id, lat: p[0], lon: p[1], tags: { amenity: 'restaurant', name, opening_hours: hours } };
};

test('A stop on the way: the strip filters a part, a warning before a long stretch, coffee and lunch', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (r) => r.abort());
  // places every tenth of the first half, then nothing until one place near the end: a long stretch without a stop
  const els = [0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45].map((f, i) => place(300 + i, f, `Beiz ${i + 1}`));
  els.push(place(399, 0.97, 'Gasthaus Ziel'));
  await context.route(/overpass/, (r) => {
    if (!(r.request().postData() ?? '').includes('alpine_hut')) return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ elements: [] }) });
    return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ elements: els }) });
  });
  await page.goto(`./#/trips/vorschlaege/${TOUR.id}`);
  await ready(page);
  const ek = page.locator('[data-vs-einkehr]');
  await expect(ek.locator('[data-vs-ek-stop]').first()).toBeVisible();

  // the warning row stands in the list and names the last open place before the long stretch
  const gap = ek.locator('[data-vs-ek-gap]');
  await expect(gap.first()).toBeVisible();
  await expect(gap.first()).toContainText('Beiz 9');

  // coffee or lunch: at a start at nine, some place of the first half fits
  await expect(ek.locator('[data-vs-ek-fit]').first()).toBeVisible();

  // the strip: a dot for every place; the last part holds only the place at the end, a tap shows only that part
  const segs = ek.locator('[data-vs-ek-seg]');
  const n = await segs.count();
  expect(n).toBeGreaterThanOrEqual(4);
  await expect(segs.last().locator('.dot')).toHaveCount(1);
  await segs.last().click();
  await expect(segs.last()).toHaveAttribute('aria-pressed', 'true');
  await expect(ek.locator('[data-vs-ek-list] [data-vs-ek-stop]')).toHaveCount(1);
  await expect(ek.locator('[data-vs-ek-list]')).toContainText('Gasthaus Ziel');
  // back to the whole tour
  await ek.locator('[data-vs-ek-seg-off]').click();
  await expect(ek.locator('[data-vs-ek-seg-off]')).toHaveCount(0);
  await expect(ek.locator('[data-vs-ek-list] [data-vs-ek-stop]')).toHaveCount(6);
  await expect(ek.locator('[data-vs-ek-seg-off]')).toHaveCount(0);
  expect(T('Whole tour|ek')).toBe('ganze Tour');
  expect(errors).toEqual([]);
});
