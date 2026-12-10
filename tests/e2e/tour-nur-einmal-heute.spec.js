// Bereich: Heute
// «Tour nur einmal» (Noah «3a» 08.12.2026, impeccable-Test Heute): a running tour stands in «My tour» and nowhere else by name: «This week» says
// only how many tours there are (with a link), «Up now» too for a second tour of today, and «Ride today» / «What do I wear?» are not a second
// button in the favourites. German, phone and computer, fictional data (home0460-fixture, clock on Friday 9 October 2026).
import { test, expect } from './clock.js';
import { openHome, homeFixture, trip, day } from './home0460-fixture.js';

const running = () => {
  const d = homeFixture();
  d.tables.trips = d.tables.trips.filter((x) => !/Seetal|TEST-Runde|Herbstrunde/.test(x.id));
  d.tables.trips.push(trip('Laufende', day(-1), { days: 3 }), trip('Zweite', day(0)));
  return d;
};

test('a running tour is named once: My tour has it, This week and Up now only count', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openHome(page, context, info, { data: running(), hour: 9 });
  await expect(page.locator('[data-section="meinetour"]')).toBeVisible();
  const week = page.locator('[data-section="week"]');
  await week.scrollIntoViewIfNeeded();
  await expect(week.locator('[data-week-tours]')).toContainText(/Tour(en)? heute/);
  await expect(week.locator('[data-week-tours]')).toHaveAttribute('href', '#/trips');
  await expect(week).not.toContainText('test_data_gtp_ Laufende');
  await expect(week).not.toContainText('test_data_gtp_ Zweite');
  await expect(page.locator('[data-section="today"] [data-row="also"]')).toContainText(/Noch \d+ Tour(en)? heute/);
  await expect(page.locator('[data-section="today"]')).not.toContainText('test_data_gtp_ Zweite');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});

test('the favourites do not repeat the two buttons of the greeting', async ({ page, context }, info) => {
  await openHome(page, context, info, { data: running(), hour: 9 });
  const greet = page.locator('[data-section="greeting"]');
  await expect(greet.locator('[data-goal="ride"]')).toHaveCount(1);
  await expect(greet.locator('[data-wear-open]')).toHaveCount(1);
  const pins = page.locator('[data-pins-compact]');
  await expect(pins).toBeVisible();
  await expect(pins.locator('[data-pin="f.quickstart"]')).toHaveCount(0);
  await expect(pins.locator('[data-pin="f.wear"]')).toHaveCount(0);
  await expect(pins.locator('[data-pin]').first()).toBeVisible(); // the other favourites stay
});
