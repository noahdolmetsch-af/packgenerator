// Bereich: Ich, Daten und Sicherung
// «Ich ruhiger» (Impeccable-Test Ich 01.01.2027, Noah «alle Befunde lösen F1-F7, 1-5a»): die Suche findet zuerst die Zeilen der Seite, eine
// Chipreihe, Strava nicht mehr als Karte, die Version einmal, ein Hinweis am Ende. Fiktive Daten, kein Netz.
import { test, expect } from './clock.js';
import { tr } from './home0460-fixture.js';
import { ready } from './settle.js';

const T = tr('de');

test.beforeEach(async ({ context }) => {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
});

test('Ich: the search finds the row of the page first, under the heading of the page', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./#/me');
  await ready(page);
  const field = page.locator('[data-suche-hier="me"] input');
  const rows = page.locator('[data-suche-row]');
  // «Wohnort» is a row of the page, not only a function: it stands first and opens its window
  await field.fill('Wohnort');
  await expect(rows.first()).toContainText(T('Home place'));
  await expect(rows.first()).toContainText(T('Settings'));
  await rows.first().click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  // a word the page does not show leads to its row («dunkel» → Darstellung und Bedienung)
  await field.fill('dunkel');
  await expect(rows.first()).toContainText(T('Appearance and handling'));
  // «Sprache» jumps to the row on this page
  await field.fill('Sprache');
  await expect(rows.first()).toContainText(T('Language'));
  await rows.first().click();
  await expect(page).toHaveURL(/#\/me$/);
  await expect(page.locator('[data-row="lang"]')).toBeInViewport();
  // no hit names a place that the page does not show; one title is one line
  await field.fill('backup');
  const subs = await rows.locator('small').allTextContents();
  const shown = [T('Data'), T('Reminders'), T('Settings'), T('The app'), T('Other places|list'), T('Try out and tidy up')];
  for (const s of subs) expect(shown).toContain(s.trim());
  const titles = await rows.locator('b').allTextContents();
  expect(new Set(titles.map((x) => x.trim().toLowerCase())).size).toBe(titles.length);
  expect(errors).toEqual([]);
});

test('Ich: one jump row, the two chips under Weitere Orte, Strava in Verbindungen, one hint, the version once', async ({ page }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./#/me');
  await ready(page);
  const main = page.locator('main');
  // one row «On this page» with the three real jumps; no second row of chips
  await expect(main.locator('[data-onpage="me"] button')).toHaveCount(3);
  await expect(main.locator('[data-quick-links]')).toHaveCount(0);
  await expect(main.getByRole('heading', { level: 2, name: T('The app'), exact: true })).toBeVisible();
  // «Was mir gut tut» leaves Ich, so it stands under Weitere Orte; the keys only where there is a mouse
  await expect(main.locator('[data-me-places] a[data-me-row="wohl"]')).toBeVisible();
  const keys = main.locator('[data-me-places] [data-me-row="keys"]');
  if (info.project.name === 'phone') await expect(keys).toBeHidden();
  else {
    await expect(keys).toBeVisible();
    await keys.click();
    await expect(page.getByRole('dialog', { name: T('Keyboard shortcuts') })).toBeVisible();
    await page.keyboard.press('Escape');
  }
  // Strava is not a card on top of Ich; the row Verbindungen says it
  await expect(main.locator('[data-section="strava-connect"]')).toHaveCount(0);
  await expect(main.locator('a[data-row="connections"]')).toContainText(T('Strava not connected yet · Fitbit, Google, lake'));
  // the two «Looking for …?» hints are one line at the end, after the columns
  await expect(main.locator('[data-me-moved]')).toHaveCount(1);
  const last = await main.evaluate((el) => {
    const note = el.querySelector('[data-me-moved]');
    const cols = el.querySelector('.ich-cols');
    return !!note && !!cols && !!(cols.compareDocumentPosition(note) & Node.DOCUMENT_POSITION_FOLLOWING);
  });
  expect(last).toBe(true);
  // the version number stands once on the page (the row «Version … auf diesem Gerät»)
  const text = await main.innerText();
  expect(text.match(/Version \d+\.\d+/g)?.length).toBe(1);
  // a new app with no data has nothing that waits and no «Alles erledigt.»
  await expect(main.locator('.alldone')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});
