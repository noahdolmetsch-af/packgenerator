// Bereich: Heute
// «Ersten Einstieg verbessern» (Noah «1a 2a 3a 4a 5a» 07.12.2026): im Willkommensfenster wählt man, wofür man kommt;
// «Später» ruht drei Tage; die Meldung nach den Beispielen hat einen Knopf zur Beispiel-Tour; «Starte hier» steht
// direkt unter dem Gruss (Idee und Ziele warten); «Weiter zu Schritt 2» führt direkt zum Material.
// Das Willkommensfenster sieht der Browsertest nur mit localStorage «firstStart.ask». Erfundene Daten, Deutsch, Handy und Computer.
import { test, expect } from '@playwright/test';
import DE from '../../src/lib/i18n/de/index.js';

const T = (en) => DE[en] ?? en.replace(/\|[a-z]+$/, '');
const D0 = '2026-12-07T09:00:00+01:00';

async function open(page, context, extra = {}) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript((e) => {
    localStorage.setItem('lang', 'de');
    localStorage.setItem('firstStart.ask', '1');
    for (const [k, v] of Object.entries(e)) localStorage.setItem(k, v);
  }, extra);
  await page.clock.install({ time: new Date(D0) });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./#/');
  return errors;
}
const win = (page) => page.getByTestId('first-start');
const toStart = async (page) => {
  // Runde 2 (Noah «1-5a» 01.01.2027): the window has three steps; the two starts are on the last one
  await win(page).locator('[data-step-next="2"]').click();
  await win(page).locator('[data-step-next="3"]').click();
};
const backDone = (page) => page.waitForFunction(() => !history.state?.pgDialog);

test('«Später» ruht drei Tage: der Neustart fragt nicht, am dritten Tag danach wieder', async ({ page, context }) => {
  const errors = await open(page, context);
  await expect(win(page)).toBeVisible();
  await win(page).locator('[data-choice="later"]').click();
  await expect(win(page)).toBeHidden();
  await backDone(page);
  await page.reload();
  await expect(page.locator('html[data-ready="1"]')).toBeAttached();
  await expect(win(page)).toHaveCount(0);
  // three calendar days later it asks again
  await page.evaluate(() => localStorage.setItem('firstStart.later', '2026-12-04'));
  await page.reload();
  await expect(win(page)).toBeVisible();
  expect(errors).toEqual([]);
});

test('«Wofür kommst du?»: nur «Täglich abhaken» gewählt, leerer Start: «Starte hier» führt zum Abhaken und steht unter dem Gruss', async ({ page, context }) => {
  const errors = await open(page, context);
  await expect(win(page)).toBeVisible();
  const picks = win(page).locator('[data-pick]');
  await expect(picks).toHaveCount(3);
  for (const k of ['tours', 'tick', 'care']) await expect(win(page).locator(`[data-pick="${k}"]`)).toHaveAttribute('aria-pressed', 'true');
  // at least one stays on: the last pick cannot be switched off
  await win(page).locator('[data-pick="tours"]').click();
  await win(page).locator('[data-pick="care"]').click();
  await win(page).locator('[data-pick="tick"]').click();
  await expect(win(page).locator('[data-pick="tick"]')).toHaveAttribute('aria-pressed', 'true');
  await toStart(page);
  await win(page).locator('[data-choice="empty"]').click();
  await expect(win(page)).toBeHidden();
  await backDone(page);
  const card = page.locator('[data-start-here]');
  await expect(card).toBeVisible();
  await expect(card.locator('[data-start-main]')).toHaveAttribute('data-start-main', 'tick');
  await expect(card.locator('ol')).toHaveCount(0);
  // the card is inside the greeting band; whoever came only to tick off keeps the idea row (their «Starte hier» never ends with a first trip)
  await expect(page.locator('section.greet [data-start-here]')).toHaveCount(1);
  await expect(page.locator('[data-ideas-row]')).toBeVisible();
  expect(errors).toEqual([]);
});

test('«Starte hier» steht für Touren und Material unter dem Gruss, Idee und Ziele warten, bis die erste Tour da ist', async ({ page, context }) => {
  const errors = await open(page, context);
  await toStart(page);
  await win(page).locator('[data-choice="empty"]').click();
  await expect(win(page)).toBeHidden();
  await backDone(page);
  const card = page.locator('[data-start-here]');
  await expect(card.locator('[data-start-main]')).toHaveAttribute('data-start-main', 'bike');
  await expect(page.locator('section.greet [data-start-here]')).toHaveCount(1);
  await expect(page.locator('[data-ideas-row]')).toHaveCount(0);
  await expect(page.locator('[data-ziele-karte]')).toHaveCount(0);
  // the main button is inside the first screen (phone 390×844, laptop 1440×900)
  const box = await card.locator('[data-start-main]').boundingBox();
  expect(box.y + box.height).toBeLessThanOrEqual(page.viewportSize().height);
  expect(errors).toEqual([]);
});

test('mit Beispielen: die Meldung hat den Knopf «Beispiel-Tour ansehen» und er öffnet die Tour', async ({ page, context }) => {
  const errors = await open(page, context);
  await toStart(page);
  await win(page).locator('[data-choice="examples"]').click();
  await expect(win(page)).toBeHidden();
  const action = page.locator('[data-toast-action]');
  await expect(action).toHaveText(T('See the example trip ›'));
  await action.click();
  await expect(page).toHaveURL(/#\/pack/);
  await expect(page.locator('main').getByText(T('Jura loop (example)')).first()).toBeVisible();
  expect(errors).toEqual([]);
});

test('«Erst ansehen? Mit Beispielen füllen» in «Starte hier» legt die Beispiele später an', async ({ page, context }) => {
  const errors = await open(page, context);
  await toStart(page);
  await win(page).locator('[data-choice="empty"]').click();
  await expect(win(page)).toBeHidden();
  await backDone(page);
  const row = page.locator('[data-start-fill] button');
  await expect(row).toBeVisible();
  await row.click();
  await expect(page.locator('[data-toast-action]')).toHaveText(T('See the example trip ›'));
  await expect(page.locator('main').getByText(T('Jura loop (example)')).first()).toBeVisible();
  await expect(page.locator('[data-start-fill]')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('«Weiter zu Schritt 2» öffnet gleich das Material, «Weiter zu Schritt 3» gleich die neue Tour', async ({ page, context }) => {
  const errors = await open(page, context);
  await toStart(page);
  await win(page).locator('[data-choice="empty"]').click();
  await expect(win(page)).toBeHidden();
  await backDone(page);
  await page.locator('[data-start-main="bike"]').click();
  await expect(page).toHaveURL(/#\/bikes/);
  const bike = page.getByRole('dialog').filter({ has: page.getByRole('button', { name: T('Add|bike') }) });
  const add = page.getByRole('button', { name: T('Add bike') }).first();
  await expect(bike.or(add).first()).toBeVisible();
  if (!(await bike.isVisible())) await add.click();
  await bike.getByLabel(T('Name')).fill('test_data_gtp_ Erstes Velo');
  await bike.getByRole('button', { name: T('Add|bike') }).click();
  await expect(bike).toBeHidden();
  const next = page.locator('[data-first-next]');
  await expect(next).toBeVisible();
  await next.locator('[data-first-next-go]').click();
  await expect(page).toHaveURL(/#\/gear/);
  // the new-item window opens by itself
  const item = page.getByRole('dialog').last();
  await expect(item).toBeVisible();
  await item.getByLabel(T('Name')).first().fill('Test-Mütze');
  await item.locator('select').first().selectOption({ index: 1 });
  await item.getByRole('button', { name: T('Save') }).click();
  const next3 = page.locator('[data-first-next]');
  await expect(next3).toBeVisible();
  await next3.locator('[data-first-next-go]').click();
  await expect(page).toHaveURL(/#\/pack/);
  expect(errors).toEqual([]);
});
