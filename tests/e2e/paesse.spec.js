// «Pässe» (Paket E, Idee 24; since Noah «a» 29.12.2026 the passes of Neuland): a ride over the Furka is a sign by itself; change it,
// remove it with Undo, add an own pass; the old list of collected passes moves over once. German UI, fictional data (the same as tourseite.spec.js).
import { test, expect } from './clock.js';
import { writeFileSync, mkdirSync } from 'node:fs';
import { sn4plusData, D0, day } from './sn4plus-fixture.js';
import { at1Acts } from './at1-acts.js';
import { importAndSettle } from './settle.js';
import { encodePolyline } from '../../src/lib/spur/polyline.js';

const A = 'test_pass_';
// a ride that crosses the top of the Furka (46.5726, 8.415) and one over flat country
const OVER = encodePolyline([[46.55, 8.36], [46.5726, 8.415], [46.59, 8.47]]);
const FLAT = encodePolyline([[47.3, 8.5], [47.35, 8.6]]);

async function open(page, context, info) {
  const d = sn4plusData();
  const acts = at1Acts(day, A);
  acts[0] = { ...acts[0], line: OVER };
  acts[1] = { ...acts[1], line: FLAT };
  d.tables.activities = acts;
  mkdirSync(info.project.outputDir, { recursive: true });
  const file = `${info.project.outputDir}/paesse-${info.testId}.json`;
  writeFileSync(file, JSON.stringify(d));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => {
    localStorage.setItem('lang', 'de');
    localStorage.setItem('whatsnew.seen', '9.9.9');
  });
  await page.clock.setFixedTime(new Date(`${D0}T10:00:00+02:00`));
  await page.goto('./');
  await importAndSettle(page, file);
}

test('Idee 24: the Furka is a sign by itself, changed, removed with Undo; an own pass is added', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await open(page, context, info);
  // the way in: the row on the Rückblick
  await page.goto('./#/debrief/mehr'); // «Touren neu ordnen» (Noah «3» 12.12.2026): the rare pages are under «Mehr» of the tab Fahrten
  const row = page.locator('[data-m-row="paesse"]');
  await row.scrollIntoViewIfNeeded();
  await row.click();
  await expect(page).toHaveURL(/#\/debrief\/paesse$/);
  const root = page.locator('[data-paesse]');
  await expect(root).toBeVisible();
  // only the Furka, not the flat ride; no tap needed, and the number is the one of New ground
  await expect(root.locator('[data-pass-sign]')).toHaveCount(1);
  const sign = root.locator('[data-pass="p-furkapass"] [data-pass-sign]');
  await expect(sign).toContainText('Furkapass');
  await expect(sign).toContainText('2’429 m');
  await expect(root.locator('#pa-col .cnt')).toHaveText('1');
  // change the name and the day
  await root.locator('[data-pass="p-furkapass"] [data-pass-edit]').click();
  await expect(root.locator('#pa-m')).toHaveCount(0); // the height of a pass New ground knows is not typed
  await root.locator('#pa-name').fill('Furka hoch');
  await root.getByRole('button', { name: 'Speichern' }).click();
  await expect(root.locator('[data-pass="p-furkapass"] [data-pass-sign]')).toContainText('Furka hoch');
  // an own pass with its height
  await root.locator('[data-pass-new]').click();
  await root.locator('#pa-name').fill('Col du Test');
  await root.locator('#pa-m').fill('1800');
  await root.getByRole('button', { name: 'Speichern' }).click();
  await expect(root.locator('[data-pass-sign]')).toHaveCount(2);
  await expect(root.locator('[data-pass-sign]', { hasText: 'Col du Test' })).toContainText('1’800 m');
  await expect(root.locator('#pa-col .cnt')).toHaveText('2');
  // remove one: asked first, then Undo brings it back
  await root.locator('[data-pass="p-furkapass"] [data-pass-drop]').click();
  await page.getByRole('dialog').getByRole('button', { name: /Löschen|Entfernen/ }).last().click();
  await expect(root.locator('[data-pass-sign]')).toHaveCount(1);
  await page.getByRole('button', { name: /Rückgängig/ }).click();
  await expect(root.locator('[data-pass-sign]')).toHaveCount(2);
  // the list stays after a reload; New ground says the same number
  await page.reload();
  await expect(page.locator('[data-paesse] [data-pass-sign]')).toHaveCount(2);
  expect(errors).toEqual([]);
});

test('Idee 24: a removed pass found by the app stays away (Not there) until it is ticked on New ground', async ({ page, context }, info) => {
  await open(page, context, info);
  await page.goto('./#/debrief/paesse');
  const root = page.locator('[data-paesse]');
  await expect(root.locator('[data-pass="p-furkapass"]')).toBeVisible();
  await root.locator('[data-pass="p-furkapass"] [data-pass-drop]').click();
  await page.getByRole('dialog').getByRole('button', { name: /Löschen|Entfernen/ }).last().click();
  await expect(root.locator('[data-pass-sign]')).toHaveCount(0);
  await page.reload();
  await expect(page.locator('[data-paesse] [data-empty]')).toBeVisible();
  await expect(page.locator('[data-paesse] [data-pass-sign]')).toHaveCount(0);
});

test('Idee 24: the old list of collected passes moves into New ground once, with its day and its own passes', async ({ page, context }, info) => {
  const d = sn4plusData();
  d.tables.settings.push({
    key: 'paesse',
    value: { list: [{ id: 'p-grimsel', key: 'grimsel', name: 'Grimsel', m: 2100, date: '2026-08-01', ref: '' }, { id: 'own-1', key: '', name: 'Col du Test', m: 1800, date: '2026-06-02', ref: '' }], skipped: [] },
  });
  mkdirSync(info.project.outputDir, { recursive: true });
  const file = `${info.project.outputDir}/paesse-alt-${info.testId}.json`;
  writeFileSync(file, JSON.stringify(d));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => {
    localStorage.setItem('lang', 'de');
    localStorage.setItem('whatsnew.seen', '9.9.9');
  });
  await page.goto('./');
  await importAndSettle(page, file);
  await page.goto('./#/debrief/paesse');
  const root = page.locator('[data-paesse]');
  await expect(root.locator('[data-pass-sign]')).toHaveCount(2);
  await expect(root.locator('[data-pass="p-grimselpass"] [data-pass-sign]')).toContainText('Grimselpass');
  await expect(root.locator('[data-pass="p-grimselpass"] [data-pass-sign]')).toContainText('2’164 m'); // the height of New ground, not the old 2100
  await expect(root.locator('[data-pass-sign]', { hasText: 'Col du Test' })).toContainText('1’800 m');
  // the same two on New ground; nothing twice after a second look
  await page.goto('./#/neuland?c=passes');
  await expect(page.locator('main')).toContainText('Grimselpass');
  await page.goto('./#/debrief/paesse');
  await expect(page.locator('[data-paesse] [data-pass-sign]')).toHaveCount(2);
});

test('Idee 24: without a pass the page says why and offers to add one', async ({ page, context }, info) => {
  const d = sn4plusData();
  mkdirSync(info.project.outputDir, { recursive: true });
  const file = `${info.project.outputDir}/paesse-leer-${info.testId}.json`;
  writeFileSync(file, JSON.stringify(d));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => {
    localStorage.setItem('lang', 'de');
    localStorage.setItem('whatsnew.seen', '9.9.9');
  });
  await page.goto('./');
  await importAndSettle(page, file);
  await page.goto('./#/debrief/paesse');
  await expect(page.locator('[data-paesse] [data-empty]')).toContainText('Noch kein Pass');
  await page.locator('[data-paesse] [data-empty]').getByRole('button', { name: 'Neuer Pass' }).click();
  await expect(page.locator('#pa-name')).toBeVisible();
});
