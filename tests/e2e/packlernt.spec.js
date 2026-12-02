// Bereich: Packen
// «Packen lernt» (Noah 30.11.2026 «1a 2a 3a 4a 5a»): at the top of the packing list the card suggests what to leave out
// (not used 3 times on trips of the same kind, from 20 g) and what to take along (missing on 2 of the last 3), always with
// Undo. Fictional data (home0460 fixture), German.
import { test, expect } from './clock.js';
import { openHome, homeFixture, day } from './home0460-fixture.js';

const tap = (loc, info) => (info.project.name === 'phone' ? loc.tap() : loc.click());
const noSideways = (page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const GLOVES = 'test_data_gtp_gloves';

/**
 * Opens the packing list of the Herbstrunde. The address only changes the part after «#» (openHome ends on './#/'), so the page is
 * not loaded again and an init script would never run: the trip is put into the storage of the open page and the page loads again,
 * otherwise the app picks its own current trip (which one depends on the day of the data against the clock).
 */
async function openPack(page) {
  await page.evaluate(() => localStorage.setItem('pack.currentTrip', 'test_data_gtp_Herbstrunde'));
  await page.goto('./#/pack');
  await page.reload();
}

function data() {
  const d = homeFixture();
  const T = d.tables;
  T.items = [...T.items, { ...T.items[3], id: GLOVES, name: 'test_data_gtp_ Gloves', nameDe: 'test_data_gtp_ Handschuhe', category: 'clothing', weightG: 60 }];
  // the next trip is one day long, like Napf, Jura and Emmental (the kind «1 day»)
  T.trips = T.trips.map((x) => (x.id === 'test_data_gtp_Herbstrunde' ? { ...x, days: 1 } : x));
  T.debriefs = T.debriefs.map((b, i) => {
    if (!['test_data_gtp_Napf', 'test_data_gtp_Jura', 'test_data_gtp_Emmental'].includes(b.tripId)) return b;
    return { ...b, items: { EL02: 'unused', EL03: 'unused' }, missing: i < 2 ? [{ id: `m${i}`, name: 'test_data_gtp_ Gloves', itemId: null }] : [] };
  });
  return d;
}

test('Packing learns: suggestions on top, leave out and take along with Undo', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const T = await openHome(page, context, info, { data: data(), hour: 9 });
  await openPack(page);
  const card = page.locator('[data-packen-lernt]');
  await expect(card).toBeVisible({ timeout: 30_000 });
  await expect(card).toContainText(T('Packing learns'));
  // heaviest first: the power bank (180 g); the USB-C cable (25 g) too; the gloves fill the third place
  await expect(card.locator('[data-lernt-weg]')).toHaveCount(2);
  await expect(card.locator('[data-lernt-weg="EL02"]')).toBeVisible();
  await expect(card.locator('[data-lernt-dazu]')).toHaveCount(1);
  await expect(card).toContainText(T('{n} suggestions', { n: 3 }));
  expect(await noSideways(page)).toBe(0);

  // leave out: gone from the list, the line says how much lighter, Undo brings it back
  await tap(card.locator('[data-lernt-weg="EL02"] [data-lernt-leave]'), info);
  await expect(card.locator('[data-lernt-weg="EL02"]')).toHaveCount(0);
  await expect(card.locator('[data-lernt-undo]')).toBeVisible();
  await tap(card.locator('[data-lernt-undo]'), info);
  await expect(card.locator('[data-lernt-weg="EL02"]')).toBeVisible();

  // keep: the card stops asking for it on this trip
  await tap(card.locator('[data-lernt-weg="EL03"] [data-lernt-keep]'), info);
  await expect(card.locator('[data-lernt-weg="EL03"]')).toHaveCount(0);

  // take along: it is on the list now, Undo takes it off again
  await tap(card.locator(`[data-lernt-dazu="${GLOVES}"] [data-lernt-take]`), info);
  await expect(card.locator(`[data-lernt-dazu="${GLOVES}"]`)).toHaveCount(0);
  await expect(card.locator('[data-lernt-undo]')).toBeVisible();
  await tap(card.locator('[data-lernt-undo]'), info);
  await expect(card.locator(`[data-lernt-dazu="${GLOVES}"]`)).toBeVisible();

  // no: it is not offered again
  await tap(card.locator(`[data-lernt-dazu="${GLOVES}"] [data-lernt-no]`), info);
  await expect(card.locator(`[data-lernt-dazu="${GLOVES}"]`)).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('Packing learns: a trip of another kind has no card', async ({ page, context }, info) => {
  const d = data();
  d.tables.trips = d.tables.trips.map((x) => (x.id === 'test_data_gtp_Herbstrunde' ? { ...x, days: 5 } : x));
  await openHome(page, context, info, { data: d, hour: 9 });
  await openPack(page);
  await expect(page.locator('.bag-groups')).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('[data-packen-lernt]')).toHaveCount(0);
});
