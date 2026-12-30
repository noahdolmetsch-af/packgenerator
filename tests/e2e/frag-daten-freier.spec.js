// Bereich: Suche und Finden
// «Frag deine Daten freier» (Noah «alle Ideen 1-9» 29.12.2026, Idee 8): the Assistant answers a pattern by weekday, two periods side by side and
// «Wann war ich zuletzt …?» from the shared units; the page «Fragen» offers the questions without an answer (fictional ticks written straight
// into IndexedDB; the clock stands on Friday 9 October 2026).
import { test, expect } from './clock.js';
import DE from '../../src/lib/i18n/de/index.js';
import { D0, TODAY, addDays, put } from './aktiv-fixture.js';
import { ready } from './settle.js';

const T = (en) => DE[en] ?? en;
const tick = (id, actId, day, min, extra = {}) => ({ id, actId, day, at: `${day}T07:30:00+02:00`, n: 1, min, ...extra });

// a run every Saturday for ten weeks (3 Oct is a Saturday), a meditation on two days, a run a year ago
const flowLog = [];
for (let i = 0; i < 10; i += 1) flowLog.push(tick(`e2e-run-${i}`, 'run', addDays('2026-10-03', -7 * i), 50, { via: 'fitbit', fbType: 'Run' }));
flowLog.push(tick('e2e-med-1', 'meditation', addDays(TODAY, -2), 20), tick('e2e-med-2', 'meditation', addDays(TODAY, -9), 15));
flowLog.push(tick('e2e-run-old', 'run', '2025-09-20', 40, { via: 'fitbit', fbType: 'Run' }));

test('the Assistant names the weekday of a habit, puts two years side by side and says when you last did a sport', async ({ page, context }) => {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.install({ time: new Date(D0) });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./#/assistent');
  await ready(page);
  await put(page, { flowLog });
  await page.reload();
  await ready(page);
  const field = page.getByRole('searchbox', { name: T('Your question') });
  const ask = async (q) => {
    await field.fill(q);
    await field.press('Enter');
  };
  const card = page.locator('.aa[data-aa="sport"]');

  // a pattern by weekday: the run is on Saturdays, one row for every day of the week
  await ask('An welchem Wochentag bin ich am meisten gelaufen?');
  await expect(card).toBeVisible();
  await expect(card.locator('.aa-t')).toContainText('Samstag');
  await expect(card.locator('.aa-rows li')).toHaveCount(7);
  await expect(card).toContainText('keine Ursache');

  // two periods: this year so far against last year, both as long as the shorter one
  await ask('Laufen dieses Jahr gegen letztes Jahr');
  await expect(card.locator('.aa-t')).toContainText('gegen');
  await expect(card.locator('.aa-rows li')).toHaveCount(2);
  await expect(card).toContainText('Unterschied');

  // when was I last: the last Saturday, six days ago
  await ask('Wann war ich zuletzt laufen?');
  await expect(card.locator('.aa-t')).toContainText('Zuletzt');
  await expect(card.locator('.aa-t')).toContainText('Samstag 3.10.');
  await expect(card.locator('.aa-t')).toContainText('vor 6 Tagen');

  // the fixed questions keep their answers
  await ask('Wie viele Stunden habe ich diese Woche trainiert?');
  await expect(page.locator('.aa[data-aa="zahlen"]')).toBeVisible();
  expect(errors).toEqual([]);
});

test('the page Fragen offers the questions the app could not answer, one tap asks again, the menu removes with undo', async ({ page, context }, info) => {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => {
    localStorage.setItem('lang', 'de');
    if (!localStorage.getItem('pg.openq')) localStorage.setItem('pg.openq', JSON.stringify([{ key: 'wann ist vollmond auf dem mars?', q: 'Wann ist Vollmond auf dem Mars?', n: 2, day: '2026-10-08' }]));
  });
  await page.clock.install({ time: new Date(D0) });
  await page.goto('./#/auswerten/fragen');
  await ready(page);
  const fold = page.locator('[data-fragen-offen]');
  await expect(fold).toBeVisible();
  await expect(fold.locator('summary')).toContainText('Eine Frage ohne Antwort');
  await fold.locator('summary').click();
  await expect(fold).toContainText('2-mal gefragt');
  await expect(fold).toContainText('nicht im Backup');

  // remove with the menu, then Undo
  await fold.locator('[data-item-menu] button').last().click();
  await page.getByRole('menuitem', { name: T('Delete|item') }).click();
  await expect(fold).toHaveCount(0);
  await page.getByRole('button', { name: T('Undo') }).first().click();
  await expect(page.locator('[data-fragen-offen]')).toBeVisible();

  // a tap on the question asks it again in the assistant, and the way back to «Fragen» stays
  await page.locator('[data-fragen-offen] summary').click();
  const link = page.locator('[data-fragen-offen-frage]');
  await expect(link).toContainText('Wann ist Vollmond auf dem Mars?');
  await link.click();
  await expect(page.getByRole('searchbox', { name: T('Your question') })).toHaveValue('Wann ist Vollmond auf dem Mars?');
  void info;
});
