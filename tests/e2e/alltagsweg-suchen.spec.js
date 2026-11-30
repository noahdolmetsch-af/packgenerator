// Alltagsweg 8 «Suchen und Finden» (Noah «1-8» 26.11.2026, Plan «Tests auf den neuen App-Stand bringen», Schritt 2, docs/tests.md, Etage 1).
// Bereich: Ganze App
// Ein Weg, wie Noah etwas sucht: von Heute aus ein Stichwort eintippen, die Seite finden, sie öffnen, sehen, wo man ist, zurück auf Heute.
// Danach ein Wort, das es nicht gibt: die Suche sagt es, und es bleibt ein Weg weiter (keine Sackgasse).
// Geprüft werden Aussagen («das Stichwort führt auf die Seite, die es nennt», «die Seite sagt in ihrem Titel, wo man ist»), nicht
// Reihenfolge und Wortlaut der Treffer. Nur erfundene Daten; der Browser läuft in Europe/Zurich, die Uhr steht auf Freitag 9. Oktober 2026, 07:52.
import { test, expect } from '@playwright/test';
import DE from '../../src/lib/i18n/de/index.js';
import { flowSeeded, putWall } from './wall-fixture.js';

const T = (en) => DE[en] ?? en.replace(/\|[a-z]+$/, '');
const D0 = '2026-10-09T07:52:00+02:00';

const press = (loc, info) => (info.project.name === 'phone' ? loc.tap() : loc.click());

const fits = async (page, where) => {
  const width = page.viewportSize().width;
  const sw = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(sw, `${where}: Seite ${sw} px breit, Fenster ${width} px`).toBeLessThanOrEqual(width);
};

test('Weg Suchen: a word on Heute leads to its page, an unknown word still leaves a way on', async ({ page, context }, info) => {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.install({ time: new Date(D0) });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));

  // 1. Heute öffnen, das Suchfeld aufmachen (am Handy hinter der Lupe, am Computer steht es da).
  await page.goto('./#/');
  await flowSeeded(page);
  await putWall(page);
  await page.reload();
  const glass = page.getByRole('button', { name: T('Search everything') });
  const field = page.getByRole('searchbox', { name: T('What do you want to do? Search or say an action') });
  await expect(glass.or(field).first()).toBeVisible();
  if (await glass.first().isVisible()) await press(glass.first(), info);
  await expect(field, 'das Suchfeld ist erreichbar').toBeVisible();

  // 2. Ein Stichwort: die Treffer stehen da, und der erste Treffer auf eine Seite führt auf diese Seite.
  await field.fill('Erholung');
  const results = page.getByRole('region', { name: T('Search results') });
  await expect(results).toBeVisible();
  const row = results.locator('li button:visible, li a:visible', { hasText: `${T('Plan|place')} › ${T('Training|tab')}` }).filter({ hasText: T('Recovery|tab') }).first();
  await expect(row, 'das Stichwort findet die Seite «Erholung»').toBeVisible();
  await press(row, info);
  await expect(page).toHaveURL(/#\/flow\/rest$/);

  // 3. Die Seite sagt, wo man ist, und passt auf den Bildschirm.
  await expect(page.locator('h1')).toBeVisible();
  await fits(page, 'Erholung');

  // 4. Ein Wort, das es nicht gibt: die Suche sagt es und lässt eine Handlung offen (nichts bleibt stecken).
  if (await glass.first().isVisible()) await press(glass.first(), info);
  const again = page.getByRole('searchbox', { name: T('What do you want to do? Search or say an action') });
  await again.fill('qwxzvk');
  const none = page.getByRole('region', { name: T('Search results') });
  await expect(none).toBeVisible();
  await expect(none.locator('button:visible, a:visible').first(), 'ein Weg weiter bleibt sichtbar').toBeVisible();
  await fits(page, 'leere Suche');

  // 5. Zurück auf Heute über die Navigation.
  await again.fill('');
  await page.keyboard.press('Escape');
  await press(page.locator('a[href="#/"]:visible').first(), info);
  await expect(page.locator('[data-section="flow"]')).toBeVisible();

  expect(errors, 'keine Fehler in der Browser-Konsole').toEqual([]);
});
