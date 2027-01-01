// Bereich: Gipfelbuch und Rückblick
// «Zeiten als Linie» (Noah «alles umsetzen» 01.01.2027, Idee b «Schneller als letztes Mal»): a place with two or more times up shows
// them in ONE line (year and time, the fastest marked) and says how the last time compares; one time shows no line.
// Fictional data only, German.
import { test, expect } from '@playwright/test';
import DE from '../../src/lib/i18n/de/index.js';
import { TODAY, D0, addDays, put } from './aktiv-fixture.js';

const T = (en, vars) => {
  const s = DE[en] ?? en.replace(/\|[a-z]+$/, '');
  return vars ? s.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : s;
};

async function open(page, context, hash) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => {
    localStorage.setItem('lang', 'de');
    localStorage.setItem('whatsnew.seen', '9.9.9');
  });
  await page.clock.install({ time: new Date(D0) });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`./${hash}`);
  return errors;
}

const pl = (id, name) => ({ id, name, sport: 'bike', ele: 2150, lat: null, lon: null, label: '', note: '', createdAt: '2020-01-01T10:00:00.000Z' });
const act = (id, day, s) => ({ id, type: 'Ride', kind: 'ride', day, name: `Testrunde ${id}`, climbs: [{ name: 'Zeitpass Test Rampe', s }] });

test('Gipfelbuch times: three times up are one line, the last one is compared with the fastest', async ({ page, context }) => {
  const errors = await open(page, context, '#/flow/gipfelbuch');
  await expect(page.locator('main')).toBeVisible();
  const d = [addDays(TODAY, -700), addDays(TODAY, -350), addDays(TODAY, -5)];
  const book = {
    places: [pl('gbp_z', 'Zeitpass Test'), pl('gbp_e', 'Einmalpass Test')],
    visits: [
      { id: 'gbv_z1', placeId: 'gbp_z', day: d[0], ref: 'act:z1', hm: null },
      { id: 'gbv_z2', placeId: 'gbp_z', day: d[1], ref: 'act:z2', hm: null },
      { id: 'gbv_z3', placeId: 'gbp_z', day: d[2], ref: 'act:z3', hm: null },
      { id: 'gbv_e1', placeId: 'gbp_e', day: d[2], ref: 'act:e1', hm: null },
    ],
    dismissed: [],
  };
  // 1:12:30, 1:08:02 (the fastest), 1:10:11 -> the last one is 2:09 slower than the fastest
  const acts = [act('z1', d[0], 4350), act('z2', d[1], 4082), act('z3', d[2], 4211), { ...act('e1', d[2], 3900), climbs: [{ name: 'Einmalpass Test Rampe', s: 3900 }] }];
  await put(page, { settings: [{ key: 'gipfelbuch', value: book }], activities: acts });
  await page.goto('./#/flow/gipfelbuch/gbp_z');
  await page.reload();
  const main = page.locator('main');
  const line = main.locator('[data-gp-times]');
  await expect(line).toBeVisible();
  await expect(line.locator('[data-gp-time]')).toHaveCount(3);
  await expect(line.locator('[data-gp-time="gbv_z1"]')).toContainText('1:12:30');
  await expect(line.locator('[data-gp-time="gbv_z2"]')).toContainText('1:08:02');
  await expect(line.locator('[data-gp-time="gbv_z2"]')).toHaveClass(/best/);
  await expect(line.locator('[data-gp-time="gbv_z3"]')).not.toHaveClass(/best/);
  await expect(line.locator('[data-gp-times-note]')).toHaveText(T('Last time {d} slower than your fastest.', { d: '2:09' }));
  await expect(main.locator('[data-core-line]')).toContainText('1:08:02'); // the tile says the same fastest time

  // a faster last time: the note says how much faster than the time before
  const faster = acts.map((a) => (a.id === 'z3' ? { ...a, climbs: [{ name: 'Zeitpass Test Rampe', s: 4000 }] } : a));
  await put(page, { activities: faster });
  await page.reload();
  await expect(main.locator('[data-gp-times-note]')).toHaveText(T('Your fastest so far: {d} faster than the time before.', { d: '1:22' }));

  // one time up: no line
  await page.goto('./#/flow/gipfelbuch/gbp_e');
  await expect(main.getByRole('heading', { level: 1 })).toHaveText('Einmalpass Test');
  await expect(main.locator('[data-gp-up]')).toHaveCount(1);
  await expect(main.locator('[data-gp-times]')).toHaveCount(0);
  const w = page.viewportSize().width;
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(w);
  expect(errors).toEqual([]);
});
