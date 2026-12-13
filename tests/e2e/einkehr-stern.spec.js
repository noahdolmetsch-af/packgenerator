// Bereich: Touren
// «Stern 1-5» (Noah 13.12.2026): der gemeinsame Stern an den Orten der Einkehr: Knopf, Chip «Mit Stern», Warnzeile bei einem Stern, der zu ist,
// Stern im Fenster «Tour planen» (vorab angehakt) und beim Schlafen. Overpass wird nachgebaut (erfundene Orte); nichts verlässt den Vorschau-Server.
import { test, expect } from './clock.js';
import DE from '../../src/lib/i18n/de/index.js';
import FIRST200 from '../../src/lib/vorschlaege/data/netz.js';
import { fileURLToPath } from 'node:url';
import { ready, importAndSettle } from './settle.js';

const FIX = fileURLToPath(new URL('../fixtures/gesamttest/test_data_gtp_daten.json', import.meta.url));

const T = (en) => DE[en] ?? en.replace(/\|[a-z ]+$/, '');
const TOUR = FIRST200.find((x) => x.km >= 25 && x.km <= 60 && x.line.length > 40 && !x.days && x.et > 0);
const at = (f) => TOUR.line[Math.round((TOUR.line.length - 1) * f)];

test('Tour page: a star on a place of the tour, the chip, the plan window ticks it, a closed star is named', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./');
  await importAndSettle(page, FIX); // the plan window needs a bike
  await context.route(/^https?:\/\/(?!localhost[:/])(?!127\.0\.0\.1)/, (r) => r.abort());
  await context.route(/overpass/, (r) => {
    if (!(r.request().postData() ?? '').includes('alpine_hut')) return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ elements: [] }) });
    const [a, b, c] = [at(0.2), at(0.45), at(0.7)];
    return r.fulfill({
      contentType: 'application/json',
      body: JSON.stringify({ elements: [
        { type: 'node', id: 21, lat: a[0], lon: a[1], tags: { amenity: 'cafe', name: 'Café Frueh', opening_hours: 'Mo-Su 06:00-23:00' } },
        { type: 'node', id: 22, lat: b[0], lon: b[1], tags: { amenity: 'restaurant', name: 'Gasthaus Mitte', opening_hours: 'Mo-Su 06:00-23:00' } },
        { type: 'node', id: 23, lat: c[0], lon: c[1], tags: { amenity: 'restaurant', name: 'Gasthaus Zu', opening_hours: 'Mo-Su 03:00-04:00' } },
      ] }),
    });
  });
  await page.goto(`./#/trips/vorschlaege/${TOUR.id}`);
  await ready(page);
  const ek = page.locator('[data-vs-einkehr]');
  await expect(ek.locator('[data-vs-ek-stop]')).toHaveCount(3);
  // no star yet: no chip, no warning
  await expect(ek.locator('[data-vs-ek-kind="star"]')).toHaveCount(0);
  await expect(ek.locator('[data-vs-ek-star-warn]')).toHaveCount(0);

  // a star on the middle place: the button fills, the chip «Mit Stern» shows only it
  const id = await ek.locator('[data-vs-ek-stop]').nth(1).getAttribute('data-vs-ek-stop');
  const star = ek.locator(`[data-vs-ek-stop="${id}"] [data-star]`);
  await star.click();
  await expect(star).toHaveAttribute('aria-pressed', 'true');
  await expect(ek.locator('[data-vs-ek-kind="star"]')).toContainText(T('With a star|ek'));
  await ek.locator('[data-vs-ek-kind="star"]').click();
  await expect(ek.locator('[data-vs-ek-stop]')).toHaveCount(1);
  await expect(ek.locator('[data-vs-ek-stop]').first()).toContainText('Gasthaus Mitte');

  // a star on the place that is closed when you get there: the line under the chips names it
  await ek.locator('[data-vs-ek-kind="all"]').click();
  await ek.locator('[data-vs-ek-stop]').nth(2).locator('[data-star]').click();
  await expect(ek.locator('[data-vs-ek-star-warn]')).toContainText('Gasthaus Zu');

  // the plan window: the starred open place is ticked, with a small star; the closed one is not
  await page.locator('[data-vs-plan]').first().click();
  const sheet = page.locator('dialog.plansheet');
  await expect(sheet).toBeVisible();
  await expect(sheet.locator(`[data-ea-place="${id}"]`)).toBeChecked();
  await expect(sheet.locator('[data-ea-star]')).toHaveCount(2);
  const closedId = await ek.locator('[data-vs-ek-stop]').nth(2).getAttribute('data-vs-ek-stop');
  await expect(sheet.locator(`[data-ea-place="${closedId}"]`)).not.toBeChecked();
  expect(errors).toEqual([]);
});
