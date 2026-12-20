// Bereich: Suche und Finden
// «Sätze verstehen» (Noah 10.12.2026): ein Satz über eine Tour öffnet «Hilf mir planen» ausgefüllt, ein Satz mit Minuten macht Haken
// mit einem Rückgängig. Deutsche Oberfläche, die Uhr fest in Europe/Zurich, kein Netz, erfundene Daten (eine leere App mit den
// Start-Aktivitäten).
import { test, expect } from '@playwright/test';
import DE from '../../src/lib/i18n/de/index.js';
import { ready } from './settle.js';

const T = (en, vars) => {
  const s = DE[en] ?? en.replace(/\|[a-z]+$/, '');
  return vars ? s.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : s;
};

async function open(page, context, hash = '#/') {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.install({ time: new Date('2026-12-10T10:00:00+01:00') });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`./${hash}`);
  await ready(page);
  return errors;
}

/** The search field as it shows on this screen (phone: the magnifier opens it first). */
async function searchField(page) {
  const glass = page.getByRole('button', { name: T('Search everything') });
  if (await glass.first().isVisible()) await glass.first().click();
  return page.locator('input[type="search"]:visible').first();
}

const ticks = (page) =>
  page.evaluate(
    () =>
      new Promise((res) => {
        const r = indexedDB.open('pack-generator');
        r.onsuccess = () => {
          const g = r.result.transaction('flowLog').objectStore('flowLog').getAll();
          g.onsuccess = () => res(g.result.map((e) => [e.actId, e.day, e.min ?? null]).sort());
        };
      }),
  );

test('a sentence about a trip opens «Hilf mir planen» filled in, with the rain', async ({ page, context }) => {
  // the old line «Plan: …» with «Sag's einfach» switched off; switched on, the card «So verstanden» does the same (tests/e2e/sagseinfach.spec.js)
  await context.addInitScript(() => localStorage.setItem('ops.sagseinfach', '0'));
  const errors = await open(page, context);
  const field = await searchField(page);
  await field.fill('3 Tage Bikepacking im Engadin, Regen angesagt');
  const line = page.locator('[data-cmd="says"]:visible').first();
  await expect(line).toContainText('Engadin');
  await line.click();
  await expect(page).toHaveURL(/#\/assistent\/plan\?.*days=3.*area=bikepacking.*rain=rain/);
  await expect(page.locator('[data-plan-from-search]')).toContainText('Engadin');
  await page.getByRole('button', { name: T('Show my plan') }).click();
  await expect(page.getByText(T('You said rain: the list gets the rain pieces. The forecast in New trip can still change it.'))).toBeVisible();
  expect(errors).toEqual([]);
});

test('a sentence with minutes ticks the activities; Undo takes all back; a plain word stays a search', async ({ page, context }) => {
  const errors = await open(page, context, '#/flow'); // the start activities (Gym, Sauna …) are there
  const field = await searchField(page);
  await field.fill('Sauna');
  await expect(page.locator('[data-cmd="says"]:visible')).toHaveCount(0);
  await field.fill('30 Min Gym und Sauna');
  const line = page.locator('[data-cmd="says"]:visible').first();
  await expect(line).toContainText('Gym');
  await line.click();
  const done = page.locator('p.done:visible');
  await expect(done).toBeVisible();
  await expect.poll(() => ticks(page)).toEqual([['gym', '2026-12-10', 30], ['sauna', '2026-12-10', null]]);
  await done.getByRole('button', { name: T('Undo') }).click();
  await expect.poll(() => ticks(page)).toEqual([]);
  expect(errors).toEqual([]);
});
