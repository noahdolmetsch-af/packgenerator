// Bereich: Rennen
// «Was hat gefehlt?» nach dem Rennen (Noah 12.12.2026 «7»): im Reiter «Nach dem Rennen» wird aufgeschrieben, was gefehlt hat,
// mit dem Punkt der Planung; das nächste Rennen zeigt es in der Planung und auf der Packliste. Erfundene Daten.
import { test, expect } from './clock.js';
import { openHome, homeFixture, trip, day, base } from './home0460-fixture.js';

const OLD = 'test_data_gtp_Vorjahr';
const NEXT = 'test_data_gtp_Naechstes';

test('Rennen: was gefehlt hat, steht beim naechsten Rennen in Planung und auf der Packliste', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const d = homeFixture();
  const gear = base.tables.items.filter((i) => !/^TA/.test(i.id)).slice(0, 6).map((i) => ({ itemId: i.id, slot: 'cage1', qty: 1, packed: false }));
  d.tables.trips = [
    trip('Vorjahr', day(-60), { days: 2, hours: 8, rideStart: ['07:00'], title: 'test_data_gtp_ Vorjahr', entries: gear }),
    trip('Naechstes', day(10), { days: 2, hours: 8, rideStart: ['07:00'], title: 'test_data_gtp_ Naechstes', entries: gear }),
    ...d.tables.trips.filter((x) => !/Herbstrunde|TEST-Runde/.test(x.title)),
  ];
  d.tables.settings.push({ key: 'races', value: { races: { [OLD]: { planung: {} }, [NEXT]: { planung: {} } } } });
  await context.addInitScript((id) => localStorage.setItem('pack.currentTrip', id), NEXT);
  const T = await openHome(page, context, info, { data: d, hour: 9 });

  // after the old race: write down what was missing, with its point of the planning
  await page.goto(`./#/race/${OLD}/after`);
  const box = page.locator('[data-race-lacked]');
  await expect(box).toBeVisible();
  await box.locator('[data-race-lacked-point]').selectOption('lights');
  await box.locator('[data-race-add="lacked"]').fill('test_data_gtp_ Ersatzlicht');
  await box.locator('[data-race-add="lacked"]').press('Enter');
  await expect(box.locator('[data-race-list="lacked"] li')).toHaveCount(1);
  await expect(box.locator('[data-race-list="lacked"] li')).toContainText('Ersatzlicht');
  // a second one for «something else»
  await box.locator('[data-race-lacked-point]').selectOption('');
  await box.locator('[data-race-add="lacked"]').fill('test_data_gtp_ Kettenoel');
  await box.locator('[data-race-add="lacked"]').press('Enter');
  await expect(box.locator('[data-race-list="lacked"] li')).toHaveCount(2);

  // «what was too much?» in its own card, saved in its own list
  const more = page.locator('[data-race-excess]');
  await expect(more).toBeVisible();
  await more.locator('[data-race-excess-point]').selectOption('lights');
  await more.locator('[data-race-add="excess"]').fill('test_data_gtp_ Zweitlampe');
  await more.locator('[data-race-add="excess"]').press('Enter');
  await expect(more.locator('[data-race-list="excess"] li')).toHaveCount(1);
  await expect(more.locator('[data-race-list="excess"] li')).toContainText('Zweitlampe');
  await expect(box.locator('[data-race-list="lacked"] li')).toHaveCount(2);

  // the next race: the planning names it at the point «Lights», the window lists it with the race
  await page.goto(`./#/race/${NEXT}/planung`);
  const note = page.locator('[data-planung-lacked="lights"]');
  await expect(note).toBeVisible();
  await expect(note).toContainText('Ersatzlicht');
  await page.locator('[data-planung-open="lights"]').click();
  const sheet = page.locator('[data-planung-sheet="lights"] [data-planung-lacked]');
  await expect(sheet).toContainText('Ersatzlicht');
  await expect(sheet).toContainText('Vorjahr');
  await expect(page.locator('[data-planung-sheet="lights"] [data-planung-excess]')).toContainText('Zweitlampe');
  await page.keyboard.press('Escape');
  await expect(page.locator('[data-planung-excess="lights"]')).toContainText('Zweitlampe');

  // the packing list of the next race: one line, each thing once
  await page.goto('./#/pack');
  const line = page.locator('[data-lacked-line]');
  await expect(line).toBeVisible();
  await expect(line).toContainText('Ersatzlicht');
  await expect(line).toContainText('Kettenoel');
  await expect(page.locator('[data-excess-line]')).toContainText('Zweitlampe');
  await expect(page.locator('[data-excess-line]')).not.toContainText('Ersatzlicht');

  // the old race itself does not show its own notes as «last time»
  await page.goto(`./#/race/${OLD}/planung`);
  await expect(page.locator('[data-planung-lacked]')).toHaveCount(0);
  await expect(page.locator('[data-planung-excess]')).toHaveCount(0);
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(over).toBeLessThanOrEqual(1);
  expect(errors).toEqual([]);
  void T;
});
