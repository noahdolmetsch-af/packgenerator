// Bereich: Suche und Finden
// «Frag die App: Sportart und Zeitraum» (Noah «jetzt» 14.12.2026): the Assistant answers a free question about one sport over some days,
// from the shared units (fictional ticks written straight into IndexedDB; the clock stands on Friday 9 October 2026).
import { test, expect } from './clock.js';
import DE from '../../src/lib/i18n/de/index.js';
import { D0, TODAY, addDays, put } from './aktiv-fixture.js';
import { ready } from './settle.js';

const T = (en) => DE[en] ?? en;
const tick = (id, actId, ago, min, extra = {}) => ({ id, actId, day: addDays(TODAY, -ago), at: `${addDays(TODAY, -ago)}T07:30:00+02:00`, n: 1, min, ...extra });

test('the Assistant counts a sport over the last 30 days, the treadmill apart, and leaves the old questions alone', async ({ page, context }) => {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.install({ time: new Date(D0) });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./#/assistent');
  await ready(page);
  await put(page, {
    flowLog: [
      tick('e2e-run-1', 'run', 3, 30, { via: 'fitbit', fbType: 'Treadmill' }),
      tick('e2e-run-2', 'run', 9, 40, { via: 'fitbit', fbType: 'Treadmill' }),
      tick('e2e-run-3', 'run', 12, 25, { via: 'fitbit', fbType: 'Run' }),
      tick('e2e-run-4', 'run', 60, 50, { via: 'fitbit', fbType: 'Treadmill' }), // outside the 30 days
      tick('e2e-med-1', 'meditation', 2, 20),
      tick('e2e-med-2', 'meditation', 5, 15),
    ],
  });
  await page.reload();
  await ready(page);
  const field = page.getByRole('searchbox', { name: T('Your question') });
  const ask = async (q) => {
    await field.fill(q);
    await field.press('Enter');
  };

  // indoors: only the two treadmill runs of the last 30 days, 30 + 40 minutes
  await ask('Wie lange bin ich in den letzten 30 Tagen indoor gerannt?');
  const card = page.locator('.aa[data-aa="sport"]');
  await expect(card).toBeVisible();
  await expect(card.locator('.aa-t')).toContainText('Laufen, drinnen');
  await expect(card.locator('.aa-t')).toContainText('2 Einheiten');
  await expect(card.locator('.aa-t')).toContainText('1 h 10');
  await expect(card.locator('.aa-go')).toHaveAttribute('href', '#/auswerten/sportjahr/run');

  // a sport of its own words: three days of meditation
  await ask('Wie viel habe ich im letzten Monat meditiert?');
  await expect(card.locator('.aa-t')).toContainText('2 Einheiten');
  await expect(card.locator('.aa-t')).toContainText('35 min');

  // the fixed questions keep their answers
  await ask('Wie viele Stunden habe ich diese Woche trainiert?');
  await expect(page.locator('.aa[data-aa="zahlen"]')).toBeVisible();
  await expect(page.locator('.aa[data-aa="sport"]')).toHaveCount(0);
  expect(errors).toEqual([]);
});
