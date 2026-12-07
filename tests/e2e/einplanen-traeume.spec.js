// Bereich: Touren
// «Vorschläge in den Wochenplan übernehmen» (Noah 06.12.2026 «1a 2b 3b»), Ort Touren: «Plan» at a dream on the page Woche opens the window «Plan the tour» right there
// with the proposed Saturday; the trip stands in the week at once and Undo takes it back. Fictional data (home0460-fixture.js); the clock stands on Friday 9 October 2026, 09:00.
import { test, expect } from './clock.js';
import { openHome, homeFixture, day } from './home0460-fixture.js';

/** No trip in the shown week (a dream is offered only for a free week), and one dream that fits every month. */
function fixture() {
  const data = homeFixture();
  data.tables.trips = data.tables.trips.filter((x) => x.startDate < day(-4));
  data.tables.settings.push({ key: 'dreams', value: { dreams: [{ id: 'test_data_gtd_d1', title: 'test_data_gtd_ Rundfahrt', kind: 'other', months: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], days: 2, note: '', url: '' }] } });
  return data;
}

const readTrips = (page) => page.evaluate(() => new Promise((res) => { const r = indexedDB.open('pack-generator'); r.onsuccess = () => { const q = r.result.transaction('trips').objectStore('trips').getAll(); q.onsuccess = () => { r.result.close(); res(q.result.map((x) => ({ id: x.id, title: x.title, startDate: x.startDate, days: x.days, fromDream: x.fromDream ?? null }))); }; }; }));
const readDream = (page) => page.evaluate(() => new Promise((res) => { const r = indexedDB.open('pack-generator'); r.onsuccess = () => { const q = r.result.transaction('settings').objectStore('settings').get('dreams'); q.onsuccess = () => { r.result.close(); res(q.result?.value?.dreams?.[0] ?? null); }; }; }));

test('Woche: Plan at a dream opens the window, the trip stands in the week, Undo takes it back', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  const T = await openHome(page, context, info, { data: fixture() });
  await page.goto('./#/week');
  await page.reload();
  const card = page.locator('[data-week-dreams]');
  const btn = card.locator('[data-wd="dream"] [data-wd-plan]');
  await expect(btn).toBeVisible();
  await expect(card).toContainText('Rundfahrt');
  const before = (await readTrips(page)).length;

  await btn.click();
  const sheet = page.locator('dialog.plansheet');
  await expect(sheet).toBeVisible();
  await expect(sheet.locator('#pl-name')).toHaveValue('test_data_gtd_ Rundfahrt');
  await expect(sheet.locator('#pl-days')).toHaveValue('2');
  await sheet.getByRole('button', { name: T('Create the trip') }).click();
  await expect(sheet).toHaveCount(0);

  // the page stays on the week; the trip is there (Saturday 10 October), the dream knows it is planned
  await expect(page).toHaveURL(/#\/week/);
  await expect.poll(async () => (await readTrips(page)).length).toBe(before + 1);
  const trip = (await readTrips(page)).find((x) => x.fromDream === 'test_data_gtd_d1');
  expect(trip).toMatchObject({ title: 'test_data_gtd_ Rundfahrt', startDate: day(1), days: 2 });
  expect((await readDream(page)).tripId).toBe(trip.id);
  await expect(card.locator('[data-wd="dream"]')).toHaveCount(0); // planned now: no suggestion any more

  await page.locator('.rtoast').getByRole('button', { name: T('Undo') }).first().click();
  await expect.poll(async () => (await readTrips(page)).length).toBe(before);
  expect((await readDream(page)).tripId).toBeUndefined();
  await expect(btn).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});
