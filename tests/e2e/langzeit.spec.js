// Bereich: Auswerten und Analyse
// «Vor einem Jahr und Langzeit» (Noah «alle Ideen 1-9» 29.12.2026, Idee 1, docs/decisions/langzeit.md): Auswerten › Verlauf › «Dein Normal über die Jahre» sagt, wie
// dieselben 4 Wochen vor einem Jahr waren, und zeigt den Jahreslauf in 12 Monaten. Phone 390 und Computer 1440, Deutsch, feste Uhr in Europa/Zürich, nur erfundene Daten:
// 1200 Tage Uhr, Ruhepuls im Winter höher, HFV im Winter tiefer. SHOTS=<Ordner> speichert Bilder.
import { test, expect } from '@playwright/test';
import DE from '../../src/lib/i18n/de/index.js';
import { lastDays } from '../../src/lib/erkenntnisse.js';
import { ready } from './settle.js';
import { put } from './aktiv-fixture.js';

const T = (en) => DE[en] ?? en.replace(/\|[a-z]+$/, '');
const DAY = '2026-10-19';

function data() {
  const days = lastDays(DAY, 1200);
  const healthDays = days.map((date, i) => {
    const doy = Math.round((Date.parse(`${date}T12:00:00Z`) - Date.parse(`${date.slice(0, 4)}-01-01T12:00:00Z`)) / 864e5);
    const winter = Math.cos((2 * Math.PI * (doy - 15)) / 365); // +1 in mid January, −1 in mid July
    return { date, sleep: { asleepMin: 430 + (i % 4) * 5 }, restingHr: Math.round(56 + 4 * winter + (i % 3) - 1), hrvMs: Math.round(60 - 8 * winter + (i % 5) - 2), src: 'test' };
  });
  return { healthDays };
}

test('Verlauf: vor einem Jahr und der Jahreslauf stehen unter dem Normal über die Jahre', async ({ page, context }, info) => {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.install({ time: new Date(`${DAY}T12:00:00+02:00`) });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./#/me');
  await ready(page);
  await put(page, data());
  await page.goto('./#/auswerten/verlauf');
  await page.locator('[data-verlauf-mehr] > summary').click();
  const card = page.locator('[data-verlauf-years]');
  await expect(card.getByRole('heading', { name: T('Your normal over the years') })).toBeVisible();
  // a year ago: both numbers of the same two periods
  const ago = card.locator('[data-year-ago="rhr"]');
  await expect(ago).toBeVisible();
  await expect(ago).toContainText('Schnitt derselben 4 Wochen vor einem Jahr');
  // the year in months: twelve bars, the sentence names January (high resting pulse) and July (low)
  const run = card.locator('[data-jahreslauf]').first();
  await expect(run.locator('.bars li')).toHaveCount(12);
  const text = card.locator('[data-jahreslauf-text]');
  await expect(text.first()).toContainText('Über 3 Jahre');
  await expect(text.first()).toContainText('Juli');
  await expect(text.first()).toContainText('Januar');
  if (process.env.SHOTS) {
    await card.scrollIntoViewIfNeeded();
    await card.evaluate((e) => e.style.setProperty('outline', '3px solid #d9480f', 'important'));
    await page.screenshot({ path: `${process.env.SHOTS}/langzeit-${info.project.name}.png` });
  }
  expect(errors).toEqual([]);
});
