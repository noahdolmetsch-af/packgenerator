// Bereich: Gipfelbuch und Rückblick
// «Gipfelbuch als Sammelalbum», Paket 3 (Noah «4a» 19.12.2026): under the Gipfel-Karte ▶ fills the map year by year; a tap on a
// year shows the map as it stood at the end of that year, «Heute» shows it as it is. Fictional places, no network.
import { test, expect } from './clock.js';
import DE from '../../src/lib/i18n/de/index.js';
import { put } from './aktiv-fixture.js';

const T = (en, vars) => {
  const s = DE[en] ?? en.replace(/\|[a-z]+$/, '');
  return vars ? s.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : s;
};

test('Gipfel-Karte time lapse: years under the map, the map as it stood, play and back to today', async ({ page, context }) => {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./#/flow');
  await expect(page.locator('main')).toBeVisible();
  const year = new Date().getFullYear();
  const y0 = String(year - 2);
  const y1 = String(year - 1);
  const places = [
    { id: 'tz1', name: 'Testhorn Alt', sport: 'hike', ele: 2100, lat: 46.9, lon: 8.2 },
    { id: 'tz2', name: 'Testpass Mitte', sport: 'bike', ele: 2050, lat: 46.6, lon: 9.1 },
    { id: 'tz3', name: 'Testgrat Neu', sport: 'hike', ele: 1900, lat: 47.1, lon: 9.4 },
  ];
  const visits = [
    { id: 'tzv1', placeId: 'tz1', day: `${y0}-07-10`, ref: 'hand', hm: null },
    { id: 'tzv2', placeId: 'tz2', day: `${y1}-08-01`, ref: 'hand', hm: null },
    { id: 'tzv3', placeId: 'tz1', day: `${y1}-09-01`, ref: 'hand', hm: null },
    { id: 'tzv4', placeId: 'tz3', day: `${year}-06-01`, ref: 'hand', hm: null },
  ];
  await put(page, { settings: [{ key: 'gipfelbuch', value: { places, visits, dismissed: [] } }] });
  await page.goto('./#/flow/gipfelbuch/karte');
  const main = page.locator('main');
  const zr = main.locator('[data-gk-zr]');
  await expect(zr).toBeVisible();

  // every year from the first visit to this one; before a tap the line says what ▶ does
  await expect(zr.locator('[data-gk-zr-year]')).toHaveText([y0, y1, String(year)]);
  await expect(zr.locator('[data-gk-zr-line]')).toHaveText(T('Tap ▶ and the map fills year by year.'));
  const own = (id) => main.locator(`circle.dot[data-id="own:${id}"]`);
  await expect(own('tz3')).toHaveClass(/year/);

  // a year: the map as it stood at its end, the places new that year
  await zr.locator(`[data-gk-zr-year="${y1}"]`).click();
  await expect(zr.locator(`[data-gk-zr-year="${y1}"]`)).toHaveAttribute('aria-pressed', 'true');
  await expect(zr.locator('[data-gk-zr-line]')).toContainText(T('By the end of {year}: {n} places', { year: y1, n: 2 }));
  await expect(zr.locator('[data-gk-zr-line]')).toContainText(T('New in {year}: {names}', { year: y1, names: 'Testpass Mitte' }));
  await expect(own('tz1')).toHaveClass(/year/);
  await expect(own('tz3')).toHaveCount(0);

  // ▶ starts at the first year and moves on by itself; it can be paused
  await zr.locator(`[data-gk-zr-year="${String(year)}"]`).click();
  await zr.locator('[data-gk-zr-play]').click();
  await expect(zr.locator(`[data-gk-zr-year="${y0}"]`)).toHaveAttribute('aria-pressed', 'true');
  await expect(zr.locator('[data-gk-zr-play]')).toHaveAttribute('aria-label', T('Pause'));
  await expect(zr.locator(`[data-gk-zr-year="${y1}"]`)).toHaveAttribute('aria-pressed', 'true', { timeout: 8000 });
  await zr.locator('[data-gk-zr-play]').click();
  await expect(zr.locator('[data-gk-zr-play]')).toHaveAttribute('aria-label', T('Play the years'));

  // «Heute» shows the map as it is
  await zr.locator('[data-gk-zr-now]').click();
  await expect(zr.locator('[aria-pressed="true"]')).toHaveCount(0);
  await expect(own('tz3')).toHaveClass(/year/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});
