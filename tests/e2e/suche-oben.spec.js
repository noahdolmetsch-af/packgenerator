// Bereich: Suche und Finden
// «Seiten und Funktionen zuoberst» (Noah 29.12.2026): with many things of your own (Gesamttest data), the pages and the functions stand above
// your tours, notes and rides in the search, and Enter opens the first row on the screen. German, Computer.
import { test, expect } from './clock.js';
import { start, tr } from './gesamttest/lib.js';
import { ready } from './settle.js';

const T = tr('de');
// the headings of the result groups as the German app shows them
const PAGE_HEADS = ['Seiten', 'Weitere Seiten', 'Aktionen', 'Funktionen', 'Weitere Funktionen', 'Ich'];
const OWN_HEADS = ['Touren', 'Fahrten', 'Notizen', 'Tagebuch', 'Velos', 'Vorlagen', 'Erkenntnisse', 'Aufgaben', 'Velopflege', 'Training', 'Orte', 'Tourenbuch'];

async function heads(page, word) {
  const field = page.locator('input[type=search]:visible').first();
  await field.fill('');
  await field.fill(word);
  const res = page.locator('.res');
  await expect(res).toBeVisible();
  await expect.poll(async () => (await res.locator('.gh').count()) > 0).toBe(true);
  return res.locator('.gh').evaluateAll((els) => els.map((e) => e.firstChild?.textContent?.trim() ?? ''));
}

test('pages and functions stand above your own things', async ({ page, context }, info) => {
  await start(page, context, info);
  await page.goto('./#/');
  await ready(page);
  const glass = page.getByRole('button', { name: T('Search everything') });
  if (await glass.first().isVisible()) await glass.first().click();
  let seen = 0;
  for (const word of ['tour', 'velo', 'kette', 'packliste', 'training', 'regen', 'test']) {
    const h = await heads(page, word);
    const lastTop = Math.max(...h.map((x, i) => (PAGE_HEADS.includes(x) ? i : -1)));
    const firstOwn = h.findIndex((x) => OWN_HEADS.includes(x));
    if (lastTop >= 0 && firstOwn >= 0) {
      seen++;
      expect(firstOwn, `«${word}»: ${h.join(' | ')}`).toBeGreaterThan(lastTop);
    }
  }
  // the test is only worth something when some word had both kinds
  expect(seen).toBeGreaterThan(0);
});

test('the function with the word in its name stands before a page that only mentions it', async ({ page, context }, info) => {
  await start(page, context, info);
  await page.goto('./#/');
  await ready(page);
  const glass = page.getByRole('button', { name: T('Search everything') });
  if (await glass.first().isVisible()) await glass.first().click();
  const field = page.locator('input[type=search]:visible').first();
  await field.fill('Fitbit');
  const first = page.locator('.res ul li button:visible').first();
  await expect(first).toContainText('Fitbit');
});
