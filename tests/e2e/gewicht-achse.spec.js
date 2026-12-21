// Bereich: Auswerten und Analyse
// Gewicht-Diagramm (impeccable-Fund F-20, 21.12.2026): the date labels under the weight chart never lie on top of each other.
// First entry 23 Oct, last 21 Dec (made up): the 1st of November sits at 15 % of the width, too close to «23. Okt.» on a phone.
import { test, expect } from './clock.js';
import { viaTab } from './placetab.js';
import { ready } from './settle.js';
import { seedActivities } from './leistung-data.js';

test('Gewicht: the date labels under the chart do not overlap, on a phone and on a computer', async ({ page, context }) => {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => {
    if (!localStorage.getItem('lang')) localStorage.setItem('lang', 'de');
    if (!localStorage.getItem('whatsnew.seen')) localStorage.setItem('whatsnew.seen', '9.9.9');
  });
  await page.goto('./');
  await ready(page);
  await viaTab(page, 'analysis', '#/me/weight');
  const entries = [
    { day: '2026-10-23', kg: 66.2 },
    { day: '2026-11-20', kg: 66.1 },
    { day: '2026-12-21', kg: 66 },
  ];
  await seedActivities(page, { weight: { entries } });
  await page.reload();
  await ready(page);
  const wt = page.locator('[data-ana="wtime"]');
  await expect(wt.getByRole('heading', { name: 'Gewicht über die Zeit' })).toBeVisible();
  const spans = wt.locator('.xs span');
  await expect(spans.first()).toBeVisible();
  const boxes = [];
  for (const s of await spans.all()) boxes.push(await s.boundingBox());
  expect(boxes.length).toBeGreaterThanOrEqual(2);
  boxes.sort((a, b) => a.x - b.x);
  for (let i = 1; i < boxes.length; i++) {
    expect(boxes[i].x, `label ${i} starts after label ${i - 1} ends`).toBeGreaterThanOrEqual(boxes[i - 1].x + boxes[i - 1].width);
  }
});
