// Bereich: Auswerten und Analyse
// «Auswerten › Woche: Sprungleiste und klarere Diagramme» (Noah 30.11.2026 «5b»): a row of chips under the title jumps to the cards; the dashed
// line of the week volume is named in the legend under the chart. Fictional data only; the clock stands on Friday 9 October 2026; German UI.
// SHOTS=<folder> saves pictures.
import { test, expect } from '@playwright/test';
import DE from '../../src/lib/i18n/de/index.js';
import { D0, aktivRows, put } from './aktiv-fixture.js';
import { flowSeeded } from './wall-fixture.js';
import { ready } from './settle.js';

const T = (en) => DE[en] ?? en;
const press = (loc, info) => (info.project.name === 'phone' ? loc.tap() : loc.click());
const SHOTS = process.env.SHOTS || '';

test('Auswerten Woche: the jump bar leads to the cards and the legend names the dashed line', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await context.addInitScript(() => localStorage.setItem('pg.weekDetail', 'alles')); // the page starts calm now (Detailgrad, 13.12.2026); this spec looks at the whole page
  await page.clock.install({ time: new Date(D0) });
  await page.goto('./#/flow');
  await ready(page);
  await flowSeeded(page);
  await put(page, aktivRows());
  await page.goto('./#/auswerten/woche');
  await page.reload();
  await ready(page);

  // jump chips, period and level of detail sit behind one line «Diese Woche · …» (Noah «steuerteilen einklappen» 14.12.2026); a person taps it first
  const steuer = page.locator('[data-card-line="wo:steuer"]');
  await expect(steuer).toContainText(T('This week'));
  await press(steuer, info);
  const bar = page.locator('[data-quick-links]');
  await expect(bar).toBeVisible();
  await expect(bar.locator('[data-quick="day"]')).toHaveText(T('Your day and your week'));
  await expect(bar.locator('[data-quick="report"]')).toHaveText(T('Report|jump'));
  if (SHOTS) {
    await page.screenshot({ path: `${SHOTS}/woche-sprung-top-${info.project.name === 'phone' ? 390 : 1440}.png` });
  }
  await press(bar.locator('[data-quick="weekvolume"]'), info);
  const card = page.locator('[data-wochenpensum]');
  await expect(card).toBeInViewport();
  // the dashed line is named under the chart, not on top of the bars
  await expect(card.locator('[data-goal-text]')).toHaveCount(0);
  await expect(card.locator('[data-wp-mean]')).toContainText(T('mean of 12 weeks'));
  if (SHOTS) {
    await page.screenshot({ path: `${SHOTS}/woche-sprung-pensum-${info.project.name === 'phone' ? 390 : 1440}.png` });
  }
  expect(errors).toEqual([]);
});
