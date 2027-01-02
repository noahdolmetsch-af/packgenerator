// Bereich: Gipfelbuch und Rückblick
// «Zeit hoch im Jahresvergleich» (Noah «2a» 01.01.2027): the block «Gipfelbuch 2026» in «Mein Jahr» says at how many places the fastest
// time of the year beats the fastest earlier one, with the two biggest gains. Fictional places and times; the clock stands on 2 January 2027.
import { test, expect } from '@playwright/test';
import { put } from './aktiv-fixture.js';
import { flowSeeded } from './wall-fixture.js';
import { ready } from './settle.js';

const SHOTS = process.env.SHOTS || '';
const act = (id, day, name, s) => ({ id, day, time: '09:00', start: `${day}T07:00:00.000Z`, name: `Fictional ride ${id}`, type: 'Ride', kind: 'bike', km: 60, hm: 1000, movingS: 12000, hrAvg: 140, climbs: [{ name, s }] });

test('Mein Jahr: the summit book block names the places where the time up got faster', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.install({ time: new Date('2027-01-02T10:00:00+01:00') });
  await page.goto('./#/flow/jahr');
  await ready(page);
  await flowSeeded(page);
  const place = (id, name, ele) => ({ id, name, sport: 'bike', ele, lat: 46.5, lon: 8.4, label: '', note: '', createdAt: '2025-06-01T10:00:00.000Z' });
  const visit = (id, placeId, day, ref) => ({ id, placeId, day, ref, hm: 900 });
  const book = {
    places: [place('sj_p1', 'Testpass Nord', 2100), place('sj_p2', 'Col Test', 1800), place('sj_p3', 'Piz Neu', 2900)],
    visits: [
      visit('sj_v1', 'sj_p1', '2025-06-01', 'act:sj_a1'), visit('sj_v2', 'sj_p1', '2026-06-10', 'act:sj_a2'),
      visit('sj_v3', 'sj_p2', '2025-07-01', 'act:sj_a3'), visit('sj_v4', 'sj_p2', '2026-07-05', 'act:sj_a4'),
      visit('sj_v5', 'sj_p3', '2026-08-02', 'act:sj_a5'),
    ],
    dismissed: [],
  };
  const activities = [
    act('sj_a1', '2025-06-01', 'Testpass Nord', 4000), act('sj_a2', '2026-06-10', 'Testpass Nord', 3700),
    act('sj_a3', '2025-07-01', 'Col Test', 2000), act('sj_a4', '2026-07-05', 'Col Test', 2100),
    act('sj_a5', '2026-08-02', 'Piz Neu', 5000),
  ];
  await put(page, { activities, settings: [{ key: 'gipfelbuch', value: book }] });
  await page.reload();
  await ready(page);

  const row = page.locator('[data-gipfeljahr] [data-gj-faster]');
  await expect(row).toBeVisible();
  // two places have a time in both years; at one the fastest of 2026 is 5:00 faster
  await expect(row).toContainText('1 von 2 Orten');
  await expect(row.locator('a')).toHaveText(['Testpass Nord']);
  await expect(row).toContainText('5:00 schneller');
  if (SHOTS) {
    // pictures for the pull request: the new row in a dashed frame (SHOTS=<folder>)
    await page.addStyleTag({ content: '.jframe { outline: 3px dashed #e8590c !important; outline-offset: 3px; border-radius: 8px; }' });
    await row.evaluate((e) => e.classList.add('jframe'));
    await row.scrollIntoViewIfNeeded();
    await page.screenshot({ path: `${SHOTS}/${info.project.name}-jahr-schneller.png` });
  }
  expect(errors).toEqual([]);
});
