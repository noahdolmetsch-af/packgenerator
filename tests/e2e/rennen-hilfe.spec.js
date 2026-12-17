// Bereich: Rennen
// «Rennen: Hilfe und Körper-Zeile» (Impeccable-Gesamttest 04.12.2026, Noah «1a 2a 3a», P-5): on Touren › Rennen the second help line
// «So geht's» is gone (its text stands in the «?» window as «Good to know»), and «Dein Körper heute» stands under the next race,
// not before it. Fictional days only; the clock stands on Friday 9 October 2026; German UI.
import { test, expect } from './clock.js';
import { TODAY, addDays } from './aktiv-fixture.js';
import { openHome, homeFixture } from './home0460-fixture.js';
import { settle } from './settle.js';

/** 40 normal days (HRV 46–49, sleep 7 h 30, resting pulse 50), later today with HRV 26 and 3 h 55 sleep. */
function healthRows() {
  const healthDays = [];
  for (let i = 0; i < 40; i++) {
    const date = addDays(TODAY, -i);
    healthDays.push({ date, restingHr: 50 + (i % 2), hrvMs: 46 + (i % 4), steps: 8000, sleep: { asleepMin: 450 + (i % 3) * 5, deepMin: 70, remMin: 90, lightMin: 230, awakeMin: 25, start: '23:05', end: '06:55', efficiency: 90 }, src: 'google', at: `${date}T08:00:00Z` });
  }
  return healthDays;
}

async function badNightToday(page) {
  await page.evaluate((day) => new Promise((done, fail) => {
    const req = indexedDB.open('pack-generator');
    req.onerror = fail;
    req.onsuccess = () => {
      const tx = req.result.transaction('healthDays', 'readwrite');
      const store = tx.objectStore('healthDays');
      const get = store.get(day);
      get.onsuccess = () => store.put({ ...get.result, hrvMs: 26, sleep: { ...get.result.sleep, asleepMin: 235 } });
      tx.oncomplete = () => (req.result.close(), done());
      tx.onerror = () => fail(tx.error);
    };
  }), TODAY);
}

test('Race page: one help line, the text of «How it works» in the help window, the body line under the next race', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const data = homeFixture();
  Object.assign(data.tables, { healthDays: healthRows() });
  const T = await openHome(page, context, info, { data, hour: 11 }); // a short night of today counts from 11:00 (schlaf-vorlaeufig.js)
  await settle(page);
  await badNightToday(page);
  await page.reload();
  await settle(page);
  const close = page.locator('dialog[open]').getByRole('button', { name: /Schliessen|Close/ });
  if (await close.count()) await close.first().click();

  await page.goto('./#/race');
  await page.locator('[data-race-sample-open]').first().click();
  await expect(page).toHaveURL(/#\/race\/.+/);
  await page.goto('./#/race');
  await page.getByRole('button', { name: new RegExp(`^${T('Coming|races')}`) }).first().click();
  const hero = page.locator('[data-coming-hero]');
  await expect(hero).toBeVisible();

  // only one help line: «What you can do here»; the second line «How it works» is gone
  await expect(page.locator('[data-race-help]')).toHaveCount(0);
  await expect(page.locator('[data-race-explain="hub"]')).toHaveCount(0);
  await expect(page.locator('[data-seiteninhalt-line]')).toHaveCount(1);

  // the body line stands under the race on top, before the dates that wait
  const line = page.locator('[data-koerperzeile="race"]');
  await expect(line).toBeVisible({ timeout: 20_000 });
  const y = async (loc) => (await loc.boundingBox()).y;
  expect(await y(line)).toBeGreaterThan(await y(hero));
  expect(await y(line)).toBeLessThan(await y(page.locator('[data-coming-year]')));

  // the text of the old line stands in the «?» window as «Good to know»
  await page.locator('[data-seiteninhalt-line]').click();
  const more = page.locator('dialog[open] [data-help-more]');
  await expect(more).toContainText(T('A race is one of your trips. Here it gets five parts: strategy, prepare, along the route, race mode and after the race.'));
  await expect(more).toContainText(T('Everything is a suggestion: every number can be changed, every list is yours.'));
  expect(errors).toEqual([]);
});
