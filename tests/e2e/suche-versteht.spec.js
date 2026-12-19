// Bereich: Suche und Finden
// «Suche verbessern und mit KI verknuepfen» (Noah «1b 2b 3a 4b 5a» 19.12.2026): the search understands a whole sentence
// (small words out, a split verb joined) and says which words counted; a search of two words that finds little shows
// «Similar results»; the app answers which bike has the most km; Me › Search has the card «Understands more» with the
// meaning search off, «Explain in words» on and the questions without an answer. Fictional data only (home0460 fixture).
import { test, expect } from './clock.js';
import { openHome } from './home0460-fixture.js';

async function openSearch(page) {
  await page.evaluate(() => window.dispatchEvent(new CustomEvent('pg:search', { detail: '' })));
  return page.getByRole('searchbox');
}

test('a whole sentence finds the function and says which words counted', async ({ page, context }, info) => {
  const T = await openHome(page, context, info);
  const f = await openSearch(page);
  await f.fill('wie lade ich eine route hoch');
  const res = page.getByRole('region', { name: T('Search results') });
  await expect(res.locator('[data-help="f.upload"]')).toContainText(T('Upload a ride (GPX)'));
  await expect(res.locator('[data-search-said]')).toContainText('hochladen route');
});

test('two words that find little show similar results with how many words fit', async ({ page, context }, info) => {
  const T = await openHome(page, context, info);
  const f = await openSearch(page);
  await f.fill('kette zzzqqq');
  const res = page.getByRole('region', { name: T('Search results') });
  await expect(res.locator('[data-search-similar]')).toBeVisible();
  await expect(res.locator('[data-similar]').first()).toContainText(T('fits {n} of your {m} words', { n: 1, m: 2 }));
  await expect(res).not.toContainText(T('Nothing found for "{q}".', { q: 'kette zzzqqq' }));
});

test('the app says which bike has the most km', async ({ page, context }, info) => {
  const T = await openHome(page, context, info);
  const f = await openSearch(page);
  await f.fill('Welches Velo hat am meisten km?');
  const card = page.getByRole('region', { name: T('Search results') }).locator('.aa[data-aa="bikekm"]');
  await expect(card).toContainText('test_data_gtp_ Factor');
});

test('Me Search: meaning search off, explain on, the questions without an answer in one line', async ({ page, context }, info) => {
  const T = await openHome(page, context, info);
  await page.evaluate((d) => localStorage.setItem('pg.openq', JSON.stringify([{ key: 'test_data_sv_ frage', q: 'test_data_sv_ Frage', n: 2, day: d }])), await page.evaluate(() => new Date().toISOString().slice(0, 10)));
  await page.goto('./#/me/suche');
  const card = page.locator('[data-suche-ki]');
  await expect(card).toContainText(T('Search by meaning'));
  await expect(card.locator('[data-suche="meaning"]')).not.toBeChecked();
  await expect(card.locator('[data-suche="explain"]')).toBeChecked();
  await expect(card.locator('[data-suche-open]')).toContainText('test_data_sv_ Frage');
  await expect(card.locator('[data-suche-open]')).toContainText('(2×)');
});
