// Alltagsweg 9 «Challenge und Meditation» (Noah «1-8» 26.11.2026, Plan «Tests auf den neuen App-Stand bringen», Schritt 2, docs/tests.md, Etage 1).
// Bereich: Ganze App
// Ein Weg, wie Noah die Challenge «Draussen» und die Meditation durch den Tag nimmt: auf Heute stehen sie in einer Zeile, +30 Minuten
// zählen sofort und lassen sich mit «Rückgängig» zurücknehmen; die Meditation ist über die Suche zu finden, dort steht der Start vorn
// und die Meditations-Challenge zum Starten; ist sie gestartet, zeigt die Seite ihre Karte, und Heute zeigt den Stand weiter.
// Geprüft werden Aussagen («+30 zählt und geht zurück», «die Meditations-Challenge läuft nach dem Starten»), nicht Lage und Wortlaut.
// Nur erfundene Daten; der Browser läuft in Europe/Zurich, die Uhr steht auf Freitag 9. Oktober 2026, 17:00.
import { test, expect } from './clock.js';
import DE from '../../src/lib/i18n/de/index.js';
import { flowSeeded } from './wall-fixture.js';
import { openHome, homeFixture, day } from './home0460-fixture.js';

const T = (en, vars) => {
  const s = DE[en] ?? en.replace(/\|[a-z]+$/, '');
  return vars ? s.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : s;
};
const press = (loc, info) => (info.project.name === 'phone' ? loc.tap() : loc.click());
const rec = { key: 'outdoor', value: { name: 'Outdoors', goalMin: 90, from: day(-3), until: day(22), hand: { [day(0)]: [20] }, stopped: false, closed: false, no: null } };

const fits = async (page, where) => {
  const width = page.viewportSize().width;
  const sw = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(sw, `${where}: Seite ${sw} px breit, Fenster ${width} px`).toBeLessThanOrEqual(width);
};

test('Weg Challenge: +30 min and undo on Heute, find the meditation, start its challenge', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const data = homeFixture();
  data.tables.activities = [];
  data.tables.settings = [...data.tables.settings, rec];
  await openHome(page, context, info, { hour: 17, data });
  await flowSeeded(page);
  await page.reload();
  const ab = page.locator('[data-section="abfragen"]');
  if (await ab.isVisible().catch(() => false)) await ab.locator('[data-ab-later]').click();

  // 1. Heute: die Zeile zeigt die Challenge «Draussen» mit dem Stand von heute und die Meditation.
  const line = page.locator('[data-section="haken"] [data-challenge-line]');
  await expect(line).toBeVisible();
  await expect(line.locator('[data-cl-outdoor]')).toContainText(T('{min} of {goal} min today', { min: 20, goal: 90 }));
  await expect(line.locator('[data-cl-med]')).toBeVisible();
  await fits(page, 'Heute');

  // 2. +30 Minuten zählen sofort; «Rückgängig» nimmt es zurück.
  await press(line.locator('[data-cl-add="30"]'), info);
  await expect(line.locator('[data-cl-outdoor]')).toContainText(T('{min} of {goal} min today', { min: 50, goal: 90 }));
  await press(page.locator('.ftoast').getByRole('button', { name: T('Undo') }), info);
  await expect(line.locator('[data-cl-outdoor]')).toContainText(T('{min} of {goal} min today', { min: 20, goal: 90 }));

  // 3. Die Meditation über die Suche finden und öffnen (wie ein Mensch, der die Seite nicht kennt).
  const glass = page.getByRole('button', { name: T('Search everything') });
  const field = page.getByRole('searchbox', { name: T('What do you want to do? Search or say an action') });
  await expect(glass.or(field).first()).toBeVisible();
  if (await glass.first().isVisible()) await press(glass.first(), info);
  await field.fill('Meditation');
  const results = page.getByRole('region', { name: T('Search results') });
  const row = results.locator('li button:visible, li a:visible', { hasText: T('Meditation|tab') }).first();
  await expect(row, 'das Stichwort findet die Meditation').toBeVisible();
  await press(row, info);
  await expect(page).toHaveURL(/#\/flow\/act\/meditation/);

  // 4. Der Start steht vorn, darunter bietet die Seite die Meditations-Challenge an.
  await expect(page.locator('[data-start]')).toBeVisible();
  const offer = page.locator('[data-med-challenge="offer"]');
  await expect(offer).toBeVisible();
  await fits(page, 'Meditation');

  // 5. Challenge starten: das Fenster schlägt Name und Ziel vor, nach «Speichern» läuft sie und zeigt ihre Karte.
  await press(page.locator('[data-med-challenge-start]'), info);
  await expect(page.locator('[data-ziel-goal]')).toBeVisible();
  await press(page.locator('[data-ziel-save]'), info);
  const card = page.locator('[data-med-challenge="running"] [data-ziel-card]');
  await expect(card).toBeVisible();
  await expect(card).toContainText(T('Day {n} of {total}', { n: 1, total: 30 }));
  await expect(offer).toHaveCount(0);

  // 6. Zurück auf Heute über die Navigation: die Challenge «Draussen» steht noch mit ihrem Stand.
  await press(page.locator('a[href="#/"]:visible').first(), info);
  await expect(page.locator('[data-section="haken"] [data-cl-outdoor]')).toContainText(T('{min} of {goal} min today', { min: 20, goal: 90 }));

  expect(errors, 'keine Fehler in der Browser-Konsole').toEqual([]);
});
