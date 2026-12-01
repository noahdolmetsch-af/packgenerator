// v0.44.0 "Rueckblick 12 Monate", German UI, phone and desktop:
// 1. Today shows the calm card "Letzte 12 Monate" (numbers, one fact, "Ansehen ->") and it opens #/review.
// 2. #/review: Fahren, Packen, Gelernt, Velos with numbers, a neutral delta to the 12 months before,
//    two small charts; no sideways scroll at 390 and 320 px; More -> Rueckblick and Debrief lead there too.
// 3. An empty app: no card on Today, one sentence on #/review.
// Fictional data only (tests/e2e/v038-fixture.js + test_data_gtp_ records made here); every outside
// request is blocked (Open-Meteo too). V044_SHOTS=<folder> saves screenshots (never into the repo).
import { test, expect } from './clock.js';
import { writeFileSync, mkdirSync } from 'node:fs';
import { P, SPARK, GRAVEL, v038Data, day } from './v038-fixture.js';
import { openData, settle } from './settle.js';
import { flowSeeded, putWall } from './wall-fixture.js';
import { tapMin } from './tapmin.js';

const SHOTS = process.env.V044_SHOTS;
const shot = async (page, info, name, fullPage = false) => {
  if (!SHOTS) return;
  mkdirSync(SHOTS, { recursive: true });
  await page.screenshot({ path: `${SHOTS}/${name}-${info.project.name}.png`, fullPage });
};
const noSideways = async (page) => expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);

/** v038's data plus trips in this window and the one before, a ride, a learning and a bought wish. */
function data() {
  const fix = v038Data();
  const T = fix.tables;
  const entries = (ids) => ids.map((id) => ({ itemId: `${P}${id}`, slot: 'seat', qty: 1, packed: true }));
  const trip = (id, n, days, bikeId, ids, extra = {}) => ({ id: `${P}${id}`, domain: 'bikepacking', title: `${P} ${id}`, startDate: day(n), days, bikeId, bike: T.bikes.find((b) => b.id === bikeId).name, setup: {}, entries: entries(ids), ready: [], status: 'done', createdAt: `${day(n - 3)}T08:00:00.000Z`, ...extra });
  T.trips.push(
    trip('Jura', -200, 3, SPARK, ['KL13', 'SL04', 'KL05', 'WZ01'], { overnight: 'outdoor' }),
    trip('Seerunde', -150, 1, GRAVEL, ['KL13', 'KL05']),
    trip('Alt1', -500, 1, GRAVEL, ['KL13']),
    trip('Alt2', -450, 1, GRAVEL, ['KL13']),
  );
  T.debriefs.push(
    { tripId: `${P}Jura`, status: 'done', km: 260, clothing: 'cold', items: {}, missing: [], note: '' },
    { tripId: `${P}Seerunde`, status: 'done', km: 80, clothing: 'fit', items: {}, missing: [], note: '' },
    { tripId: `${P}Alt1`, status: 'done', km: 60, items: {}, missing: [], note: '' },
    { tripId: `${P}Alt2`, status: 'done', km: 70, items: {}, missing: [], note: '' },
  );
  T.rides = [{ id: `${P}ride1`, name: `${P} Feierabend`, date: day(-40), km: 52.3, gainM: 840, movingH: 2.6, pauseH: 0.2, totalH: 2.8, pauses: [], tripId: null, createdAt: `${day(-40)}T18:00:00.000Z` }];
  T.learnings.push({ id: `${P}L44`, topic: 'gear', rule: `${P} Gloves within reach`, itemIds: [], source: `${P} Jura`, createdAt: `${day(-30)}T10:00:00.000Z` });
  const wish = T.items.find((i) => i.id === `${P}KL05`);
  wish.boughtAt = `${day(-10)}T09:00:00.000Z`;
  return fix;
}

async function start(page, context, info, fix = data()) {
  const file = info.outputPath('review044.json');
  writeFileSync(file, JSON.stringify(fix));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => {
    if (!localStorage.getItem('lang')) localStorage.setItem('lang', 'de');
    if (!localStorage.getItem('whatsnew.seen')) localStorage.setItem('whatsnew.seen', '9.9.9');
  });
  page.on('dialog', (d) => d.accept());
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  await page.goto('./');
  const panel = await openData(page);
  await panel.getByLabel('Backup importieren').setInputFiles(file);
  await panel.getByRole('button', { name: 'Alle Daten ersetzen' }).press('Enter');
  await settle(page); // the tidy-up after the import done, Today decided
  await expect(panel.getByText(/importiert.*alle Daten ersetzt/i)).toBeVisible();
  return errors;
}

// v0.46.0 «Startseite neu» (Noah 29a): the card became one row: trips and km, 12 mini bars, the
// series and "Look back ›".
test('Today: the row of the last 12 months opens the review', async ({ page, context }, info) => {
  const errors = await start(page, context, info);
  await page.goto('./#/');
  // «Heute neu» A (0.165.0, changed on purpose): the 12 months left the ready wall (it stays in the catalog); a wall with it
  await flowSeeded(page);
  await putWall(page);
  const row = page.locator('[data-year-row]');
  await expect(row).toBeVisible();
  await expect(row.getByRole('heading', { name: 'Letzte 12 Monate' })).toBeAttached();
  await expect(row.locator('dt').first()).toHaveText('Touren');
  await expect(row.locator('dd').nth(1)).toHaveText(/^\d/);
  await expect(row.locator('[data-chart="year"] [data-plot]')).toHaveAttribute('data-n', '12');
  await expect(row.locator('.streak')).toContainText('Serie');
  // «Diagramme überall verbessern» (Noah 23.11.2026 «ja»): no dashed goal line for a goal you never typed; with your own km goal one twelfth of it
  await expect(row.locator('[data-goal]')).toHaveCount(0);
  await page.evaluate(() => new Promise((res, rej) => {
    const r = indexedDB.open('pack-generator');
    r.onerror = () => rej(r.error);
    r.onsuccess = () => {
      const tx = r.result.transaction('settings', 'readwrite');
      tx.objectStore('settings').put({ key: 'yearGoals', value: { km: { on: true, of: 6000 } } });
      tx.oncomplete = () => { r.result.close(); res(); };
      tx.onerror = () => rej(tx.error);
    };
  }));
  await page.reload();
  await expect(row).toBeVisible();
  await expect(row.locator('[data-goal]')).toHaveCount(1);
  await expect(row.locator('[data-goal-text]')).toContainText('Ziel pro Monat: 500 km');
  // «Diagramme zum Antippen»: pointing shows the km of a month, a tap opens the month, the table lists all 12
  await row.locator('[data-chart="year"] [data-plot]').click({ position: { x: 10, y: 20 } });
  await expect(page.locator('[data-year-sheet]')).toContainText('km');
  await expect(page.locator('[data-year-share]')).toContainText('%');
  await expect(page.locator('[data-year-mean]')).toContainText('Monatsmittel');
  await page.keyboard.press('Escape');
  await row.getByRole('button', { name: 'Als Tabelle' }).click();
  await expect(row.locator('table tbody tr')).toHaveCount(12);
  await row.getByRole('button', { name: 'Diagramm', exact: true }).click();
  // Calm: no orange action button in the row.
  await expect(row.locator('.btn')).toHaveCount(0);
  await row.scrollIntoViewIfNeeded();
  await noSideways(page);
  await shot(page, info, 'heute-karte');
  const view = row.getByRole('link', { name: 'Rückblick ›' });
  expect((await view.boundingBox()).height).toBeGreaterThanOrEqual(await tapMin(page));
  await view.click();
  // v0.49.0 R1: the 12 months are a part of the one Rückblick page
  await expect(page).toHaveURL(/#\/debrief$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Rückblick' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: 'Letzte 12 Monate' })).toBeVisible();
  expect(errors).toEqual([]);
});

// v0.49.0 R1 (Noah 4a, 5a): the page «Letzte 12 Monate» became the part «Letzte 12 Monate» of the
// Rückblick: the old address leads there; numbers with Vorjahr, Durchschnitt and Bestwert.
test('Review: the old address leads to the 12 months on the look back page, no sideways scroll', async ({ page, context }, info) => {
  const errors = await start(page, context, info);
  await page.goto('./#/review');
  await expect(page).toHaveURL(/#\/debrief$/);
  const card = page.locator('section.period');
  await expect(card.getByRole('heading', { level: 2, name: 'Letzte 12 Monate' })).toBeVisible();
  // SN2 «Seiten neu» (★ 2a, changed on purpose): the period shows four tiles and the bars; the long
  // table with Vorjahr, Durchschnitt and Bestwert is open under «Alle Kennzahlen» (answer 2b).
  await expect(card.getByRole('list', { name: 'Letzte 12 Monate' }).locator('li').filter({ hasText: /Touren?$/ })).toHaveCount(1);
  await expect(card.getByRole('img', { name: 'km pro Monat' })).toBeVisible();
  const all = card.getByRole('button', { name: 'Alle Kennzahlen' });
  // 0.159.1 (Noah 14.10.2026 «a»): on a phone the table starts closed, one tap opens it
  if (info.project.name === 'phone') {
    await expect(all).toHaveAttribute('aria-expanded', 'false');
    await all.click();
  }
  await expect(all).toHaveAttribute('aria-expanded', 'true');
  await expect(card.getByRole('rowheader', { name: 'Touren' })).toBeVisible();
  await expect(card.getByRole('rowheader', { name: 'Distanz' })).toBeVisible();
  // the comparison with the 12 months before is in each row (on a phone the column heads are hidden)
  await expect(card.locator('table.kz tbody tr').filter({ has: page.getByRole('rowheader', { name: 'Touren' }) }).locator('td.d')).toBeVisible();
  await noSideways(page);
  await shot(page, info, 'seite', true);
  if (info.project.name === 'phone') {
    await page.setViewportSize({ width: 320, height: 700 });
    await noSideways(page);
    await shot(page, info, 'seite-320', true);
  }
  expect(errors).toEqual([]);
});

// v0.76.0 «Fünf Orte»: «More» is gone; the Rückblick is a page of Touren (sidebar) and the search finds it.
test('the search and the sidebar lead to the look back page', async ({ page, context }, info) => {
  const errors = await start(page, context, info);
  await page.goto('./#/');
  if (info.project.name === 'desktop') {
    // v0.98.0 R2 (G4/G5): the sidebar shows the pages of the chosen place only
    await page.locator('.side li[data-place="trips"] > a.pa').click();
    await page.locator('.side li[data-place="trips"] .tabs').getByRole('link', { name: 'Rückblick' }).click();
    await expect(page).toHaveURL(/#\/debrief$/);
    await page.goto('./#/');
  }
  if (info.project.name === 'phone') await page.getByRole('button', { name: 'Alles durchsuchen' }).click();
  await page.locator('.search input').fill('rückblick');
  await page.getByRole('region', { name: 'Suchergebnisse' }).getByRole('button', { name: /^Rückblick/ }).first().click();
  await expect(page).toHaveURL(/#\/debrief$/);
  expect(errors).toEqual([]);
});

test('Empty: no card on Today, one sentence on the review page', async ({ page, context }, info) => {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  await page.goto('./');
  // «Starte hier» (V2, Noah 23.11.2026, changed on purpose): the card of an empty Today
  await expect(page.getByRole('heading', { name: 'Starte hier' })).toBeVisible();
  await expect(page.locator('[data-year-row]')).toHaveCount(0);
  await page.goto('./#/review');
  await expect(page.getByText('Noch nichts für den Rückblick.')).toBeVisible();
  await noSideways(page);
  await shot(page, info, 'leer');
  expect(errors).toEqual([]);
});
