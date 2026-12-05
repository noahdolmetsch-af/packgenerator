// Bereich: Auswerten und Analyse
// «Analyse: sechs Fehler» (Noah 05.12.2026 «1a»): Velos say what the km book counts and name a bike without a ride,
// a far-away wear month is not shown («Mai 2052»), a run without a gap shows a dash, and the period of the cards is
// written plainly. German, phone + desktop, fictional data only; the clock stands on Friday 9 October 2026.
import { test, expect } from './clock.js';
import DE from '../../src/lib/i18n/de/index.js';
import { D0, TODAY, addDays, put } from './aktiv-fixture.js';
import { ready } from './settle.js';

const T = (en) => DE[en] ?? en.replace(/\|[a-z ]+$/, '');
const P = 'test_data_af_';

async function open(page, context) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.install({ time: new Date(D0) });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./#/flow');
  await ready(page);
  await expect(page.locator('[data-act]').first()).toBeVisible();
  const bikes = [
    { id: `${P}bk1`, name: 'Testvelo Strasse', km: 5200, parts: [{ key: 'chain', model: '', history: [{ action: 'replace', date: addDays(TODAY, -60), km: 5190 }] }] },
    { id: `${P}bk2`, name: 'Testvelo Reserve', km: 300, parts: [] },
  ];
  const kmBook = [3, 10].map((i) => ({ id: `${P}kb${i}`, bikeId: `${P}bk1`, date: addDays(TODAY, -i), km: 12, kind: 'ride', state: 'counted', at: `${addDays(TODAY, -i)}T18:00:00Z` }));
  const flowLog = [0, 1, 2].map((i) => ({ id: `${P}t${i}`, actId: 'sauna', day: addDays(TODAY, -i), at: `${addDays(TODAY, -i)}T18:00:00+02:00`, min: 30 }));
  await put(page, { bikes, kmBook, flowLog });
  return errors;
}
async function go(page, hash) {
  await page.goto(`./${hash}`);
  await page.reload();
  await ready(page);
}

test('Velos: the sum, the bike without a ride, no far-away month, the 12 weeks say so', async ({ page, context }) => {
  const errors = await open(page, context);
  await go(page, '#/auswerten/analyse');
  await page.locator('[data-tab="velos"]').click();
  const vk = page.locator('[data-bike-km]');
  await expect(vk.locator('[data-bike-total]')).toHaveCount(1);
  const sum = vk.locator('[data-bike-sum]');
  await expect(sum).toContainText('Zusammen 24 km');
  await expect(sum).toContainText('Testvelo Reserve');
  await expect(vk).toContainText(T('km per week, the last {n} weeks, whatever period you chose|bikesan').replace('{n}', '12'));
  const chain = vk.locator('[data-wear-part="chain"]');
  await expect(chain).toContainText('noch');
  await expect(chain).not.toContainText(/20[3-9]\d/); // no month in the far future
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
  expect(errors).toEqual([]);
});

test('Rekorde: a run without a gap shows a dash, the period of the best values is named', async ({ page, context }) => {
  const errors = await open(page, context);
  await go(page, '#/auswerten/analyse');
  await page.locator('[data-tab="rekorde"]').click();
  const runs = page.locator('[data-runs]');
  await expect(runs.locator('[data-run="sauna"] td').nth(2)).toHaveText('–');
  await expect(page.locator('[data-records] small').first()).toContainText('egal welcher Zeitraum');
  expect(errors).toEqual([]);
});
