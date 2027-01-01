// Bereich: Gipfelbuch und Rückblick
// «Nur neue Orte» (Noah «3a» 01.01.2027): with a year picked under the Gipfel-Karte one tap shows only the places that were new
// that year; the other places turn quiet, a second tap brings them back. Fictional places, no network.
import { test, expect } from './clock.js';
import DE from '../../src/lib/i18n/de/index.js';
import { put } from './aktiv-fixture.js';

test('Gipfel-Karte only the new places of a year', async ({ page, context }) => {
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
    { id: 'tn1', name: 'Testhorn Alt', sport: 'hike', ele: 2100, lat: 46.9, lon: 8.2 },
    { id: 'tn2', name: 'Testpass Mitte', sport: 'bike', ele: 2050, lat: 46.6, lon: 9.1 },
    { id: 'tn3', name: 'Testgrat Neu', sport: 'hike', ele: 1900, lat: 47.1, lon: 9.4 },
  ];
  const visits = [
    { id: 'tnv1', placeId: 'tn1', day: `${y0}-07-10`, ref: 'hand', hm: null },
    { id: 'tnv2', placeId: 'tn2', day: `${y1}-08-01`, ref: 'hand', hm: null },
    { id: 'tnv3', placeId: 'tn1', day: `${y1}-09-01`, ref: 'hand', hm: null },
    { id: 'tnv4', placeId: 'tn3', day: `${year}-06-01`, ref: 'hand', hm: null },
  ];
  await put(page, { settings: [{ key: 'gipfelbuch', value: { places, visits, dismissed: [] } }] });
  await page.goto('./#/flow/gipfelbuch/karte');
  const main = page.locator('main');
  const zr = main.locator('[data-gk-zr]');
  await expect(zr).toBeVisible();
  const own = (id) => main.locator(`circle.dot[data-id="own:${id}"]`);

  // no year picked: no button, the map shows what it always showed
  await expect(zr.locator('[data-gk-zr-only]')).toHaveCount(0);

  // a year with a new place: the button is there; one tap keeps only the new place strong
  await zr.locator(`[data-gk-zr-year="${y1}"]`).click();
  const only = zr.locator('[data-gk-zr-only]');
  await expect(only).toHaveText(DE['Only the new ones']);
  await expect(own('tn1')).toHaveClass(/year/);
  await only.click();
  await expect(only).toHaveAttribute('aria-pressed', 'true');
  await expect(only).toHaveText(DE['All places']);
  await expect(own('tn2')).toHaveClass(/year/);
  await expect(own('tn1')).not.toHaveClass(/year/);

  // the choice stays when another year is picked
  await zr.locator(`[data-gk-zr-year="${String(year)}"]`).click();
  await expect(own('tn3')).toHaveClass(/year/);
  await expect(own('tn2')).not.toHaveClass(/year/);

  // a second tap brings every place back; «Heute» ends the lapse
  await only.click();
  await expect(only).toHaveAttribute('aria-pressed', 'false');
  await expect(own('tn2')).toHaveClass(/year/);
  await zr.locator('[data-gk-zr-now]').click();
  await expect(zr.locator('[data-gk-zr-only]')).toHaveCount(0);
  expect(errors).toEqual([]);
});
