// Bereich: Touren
// Reparatur 20.12.2026 (Noah: die Seite von Route 332 zeigte «Hier ist etwas schiefgelaufen»): the timetable on a tour page gave two
// connections with the same departure time, and a list keyed by the time stopped the page (each_key_duplicate). Invented answers only.
import { test, expect } from './clock.js';
import { ready } from './settle.js';

test('Tour page: two connections with the same departure time do not stop the page', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await context.route(/^https?:\/\/(?!localhost[:/])(?!127\.0\.0\.1)/, (r) => r.abort());
  await context.route(/transport\.opendata\.ch\/v1\/locations/, (r) => r.fulfill({ contentType: 'application/json', body: JSON.stringify({ stations: [{ name: 'Zürich HB', icon: 'train' }, { name: 'Zürich HB', icon: 'train' }] }) }));
  await context.route(/transport\.opendata\.ch\/v1\/connections/, (r) => {
    const back = decodeURIComponent(r.request().url()).includes('to=Zürich HB');
    const one = (lines) => ({ from: { departure: `2026-12-05T${back ? '16:10' : '07:07'}:00+0100` }, to: { arrival: `2026-12-05T${back ? '17:40' : '08:30'}:00+0100` }, duration: '00d01:23:00', transfers: 1, products: lines });
    return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ connections: [one(['S 5']), one(['IR 13']), one(['S 5'])] }) });
  });
  await page.goto('./#/trips/vorschlaege/sm-332');
  await ready(page);
  await page.locator('[data-vs-home-input]').fill('Zür');
  await page.locator('[data-vs-home-pick]').first().click();
  await expect(page.locator('[data-vs-fp-out] li')).toHaveCount(3);
  await expect(page.locator('[data-vs-fp-back] li')).toHaveCount(3);
  await expect(page.locator('[data-error-page]')).toHaveCount(0);
  expect(errors).toEqual([]);
});
