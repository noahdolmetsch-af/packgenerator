// Bereich: Suche und Finden
// «Das genaue Wort zuerst» (Noah «1a» 09.12.2026, Navigations-Test): Enter öffnet die erste Zeile, die auf dem Bildschirm steht, und die Seite
// mit genau dem Namen des Suchwortes steht vorn. Deutsch, leere App.
import { test, expect } from './clock.js';
import DE from '../../src/lib/i18n/de/index.js';
import { ready } from './settle.js';

const T = (en) => DE[en] ?? en.replace(/\|[a-z]+$/, '');

async function open(page, context, word) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./#/');
  await ready(page);
  const glass = page.getByRole('button', { name: T('Search everything') });
  if (await glass.first().isVisible()) await glass.first().click();
  const field = page.locator('input[type=search]:visible').first();
  await field.fill(word);
  return field;
}

test('«Training»: the page with this name stands first among the pages', async ({ page, context }) => {
  await open(page, context, 'Training');
  const first = page.locator('li button:visible').first();
  await expect(first).toContainText('Training');
  await expect(first).toContainText(`${T('Plan|place')}`);
});

test('Enter opens the first row on the screen: «Wochenplan» opens the weekly plan', async ({ page, context }) => {
  const field = await open(page, context, 'Wochenplan');
  const first = page.locator('li button:visible').first();
  await expect(first).toContainText('Wochenplan');
  await field.press('Enter');
  await expect(page).toHaveURL(/#\/flow\/wochenplan/);
});

test('«Plan anpassen» (an old name): the weekly plan stands before the action and Enter opens it', async ({ page, context }) => {
  const field = await open(page, context, 'Plan anpassen');
  const exact = page.locator('[data-search-exact-page]:visible');
  await expect(exact).toContainText('Wochenplan');
  const order = await page.locator('[data-search-exact]:visible, .cmds:visible [data-cmd]').evaluateAll((els) => els.map((e) => (e.dataset.searchExact !== undefined ? 'page' : 'cmd')));
  expect(order[0]).toBe('page');
  await field.press('Enter');
  await expect(page).toHaveURL(/#\/flow\/wochenplan/);
});
