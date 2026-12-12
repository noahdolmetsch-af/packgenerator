// Bereich: Touren
// «Merkliste» (Noah 07.12.2026 «2.1»): a tour is kept with one tap, the chip «Kept» shows only the kept tours with their best weather window,
// and a second tap takes the tour off again. The forecast of the start cells is invented (one request for all cells, like vorschlaege.spec.js).
import { test, expect } from './clock.js';
import FIRST200 from '../../src/lib/vorschlaege/data/netz.js';
import MORE from '../../src/lib/vorschlaege/data/netz-mehr.js';
import { addDays } from '../../src/lib/vorschlaege/wetter.js';
import { ready } from './settle.js';

const TOUR = [...FIRST200, ...MORE].find((x) => x.cond === 'difficult' && !x.days);

test('Tour suggestions: keep a tour, see it with its best window, take it off', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./#/');
  const today = await page.evaluate(() => new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Zurich' }));
  const times = Array.from({ length: 19 }, (_, i) => addDays(today, i - 2));
  await context.route(/^https?:\/\/(?!localhost[:/])(?!api\.open-meteo\.com\/v1\/forecast)/, (r) => r.abort());
  await context.route(/api\.open-meteo\.com\/v1\/forecast/, (route) => {
    const q = new URL(route.request().url()).searchParams;
    if (q.get('hourly')) return route.abort();
    const n = q.get('latitude').split(',').length;
    const place = () => ({
      elevation: 400,
      daily: {
        time: times,
        weather_code: times.map(() => 3),
        temperature_2m_max: times.map(() => 14),
        temperature_2m_min: times.map(() => 6),
        precipitation_sum: times.map((d) => (d <= addDays(today, 2) ? 8 : 0)), // wet for three days, then good
        precipitation_probability_max: times.map(() => 10),
        wind_gusts_10m_max: times.map(() => 20),
        snowfall_sum: times.map(() => 0),
      },
    });
    return route.fulfill({ json: Array.from({ length: n }, () => place()) });
  });
  await page.goto(`./#/trips/vorschlaege/${TOUR.id}`);
  await ready(page);
  const save = page.locator('[data-vs-save]');
  await expect(save).toBeVisible();
  await expect(save).toHaveAttribute('aria-pressed', 'false');
  await save.click();
  await expect(save).toHaveAttribute('aria-pressed', 'true');
  await expect(save).toContainText('Auf der Merkliste');

  await page.goto('./#/trips/vorschlaege');
  await ready(page);
  const chip = page.locator('[data-vs-saved-chip]');
  await expect(chip).toContainText('(1)');
  await chip.click();
  await expect(chip).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-vs-saved-hint]')).toBeVisible();
  const card = page.locator(`[data-vs-tour="${TOUR.id}"]`);
  await expect(card).toBeVisible();
  await expect(page.locator('[data-vs-tour]')).toHaveCount(1);
  await expect(card.locator('[data-vs-saved-window]')).toContainText('Bestes Fenster');

  // the kept tour survives a reload (stored in the settings)
  await page.reload();
  await ready(page);
  await expect(page.locator('[data-vs-saved-chip]')).toContainText('(1)');

  // take it off again on the tour page: the list is empty and says so
  await page.goto(`./#/trips/vorschlaege/${TOUR.id}`);
  await ready(page);
  await page.locator('[data-vs-save]').click();
  await expect(page.locator('[data-vs-save]')).toHaveAttribute('aria-pressed', 'false');
  expect(errors).toEqual([]);
});
