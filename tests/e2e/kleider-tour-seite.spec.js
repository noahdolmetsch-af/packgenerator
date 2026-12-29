// Bereich: Kleider
// Impeccable Kleider 29.12.2026 (Noah «1c 2a 3a 4a», alle Funde): the wardrobe page of ONE trip (#/wardrobe/trip/<id>).
// - F2: a line «Auf dieser Tour: n Kleider · Zwiebel …» under the band; «Noch einordnen» and «Aufräumen» stand after the layers.
// - F1: a ski tour opens on «Ski» (its own clothes), its swap offers only ski clothes, the band shows the freezing level.
// - F8: a cancelled tour says so in the band, and the page has no «Was ziehe ich heute/morgen an?» (it is about the trip).
// - F9: the second piece of a pair that «Aufräumen» merges is not listed under «Noch einordnen» again.
// Fictional data only (test_data_gtp_, v0520-fixture.js); every outside request is blocked.
import { test, expect } from './clock.js';
import { writeFileSync, mkdirSync } from 'node:fs';
import { tauschData, P, TRIP } from './v0520-fixture.js';
import { openData, settle } from './settle.js';
import { openLayers } from './wardrobe-open.js';

const SKI_TRIP = `${P}skitrip`;
const SKIPPED = `${P}abgesagt`;
const ski = (id, name, f = {}) => ({ id: `${P}${id}`, name: `${P}${name}`, category: 'rain', weightG: 300, qty: 1, weightStatus: 'measured', carry: 'body', defaultBag: 'body', ownership: 'owned', role: null, sets: [], kits: [], domains: ['ski'], ...f });
const SKI_CLOTHES = [ski('S01', 'Hardshell-Jacke'), ski('S02', 'Isolationsjacke Daune'), ski('S03', 'Hardshell-Hose', { weightG: 450 }), ski('S04', 'Muetze dick', { weightG: 60 })];
const twin = (id) => ({ id: `${P}${id}`, name: `${P}Badehose`, category: 'offbike', weightG: 100, qty: 1, weightStatus: 'measured', carry: 'body', defaultBag: 'body', ownership: 'owned', role: null, sets: [], kits: [], domains: ['bikepacking'] });

function data() {
  const fix = tauschData();
  fix.tables.items.push(...SKI_CLOTHES, twin('B1'), twin('B2'));
  const base = fix.tables.trips.find((x) => x.id === TRIP);
  const day = base.startDate;
  fix.tables.trips.push(
    { ...structuredClone(base), id: SKI_TRIP, title: `${P} Skitour Gipfel`, domain: 'ski', wx: undefined, snow: { days: [{ date: day, freezeM: 2200, freezeLowM: 2100, snowCm: 0, depthCm: 90 }] }, entries: SKI_CLOTHES.map((i) => ({ itemId: i.id, slot: 'body', qty: 1, packed: false })) },
    { ...structuredClone(base), id: SKIPPED, title: `${P} Abgesagte Runde`, skipped: true },
  );
  return fix;
}

async function start(page, context, info, hash) {
  mkdirSync(info.project.outputDir, { recursive: true });
  const file = `${info.project.outputDir}/kleider-tour-seite-${info.testId}.json`;
  writeFileSync(file, JSON.stringify(data()));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./');
  const panel = await openData(page);
  await panel.getByLabel('Backup importieren').setInputFiles(file);
  await panel.getByRole('button', { name: 'Alle Daten ersetzen' }).press('Enter');
  await settle(page);
  await expect(panel.getByText(/importiert.*alle Daten ersetzt/i)).toBeVisible();
  await page.goto(`./#/wardrobe/trip/${encodeURIComponent(hash)}`);
  await expect(page.locator('.tband')).toBeVisible();
  return errors;
}

test('a bike tour: its clothes and the onion in one line, the chores after the layers', async ({ page, context }, info) => {
  const errors = await start(page, context, info, TRIP);
  const sum = page.locator('[data-trip-sum]');
  await expect(sum).toContainText('Auf dieser Tour: 7 Kleider');
  await expect(sum).toContainText(/Zwiebel|Lücke/);
  // «Noch einordnen» (the two Badehosen have no layer) and «Aufräumen» stand after the columns, and the two Badehosen are one row
  const order = await page.evaluate(() => {
    const y = (sel) => document.querySelector(sel)?.getBoundingClientRect().top ?? null;
    return { cols: y('.cols'), sort: y('.sort'), tidy: y('[data-tidy]') };
  });
  expect(order.cols).not.toBeNull();
  expect(order.sort).toBeGreaterThan(order.cols);
  if (order.tidy != null) expect(order.tidy).toBeGreaterThan(order.cols);
  await expect(page.locator('.sort .srows li').filter({ hasText: `${P}Badehose` })).toHaveCount(1);
  // no «Was ziehe ich heute/morgen an?» on the page of a trip
  await expect(page.getByRole('button', { name: /Was ziehe ich (heute|morgen) an/ })).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('a ski tour opens on Ski with its own clothes and the freezing level', async ({ page, context }, info) => {
  const errors = await start(page, context, info, SKI_TRIP);
  await expect(page.locator('.tband .tf')).toContainText(/Nullgradgrenze 2.200 m/);
  await expect(page.locator('[data-trip-sum]')).toContainText('Auf dieser Tour: 4 Kleider');
  await expect(page.locator('.bar button[data-key="ski"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.page-sub')).toContainText('4 Kleider für Skitouren');
  // the ski clothes wait under «Noch einordnen» with a suggestion from the name
  await expect(page.locator('.sort')).toContainText(`${P}Hardshell-Jacke`);
  // the cycling clothes are not in this list
  await openLayers(page);
  await expect(page.getByText(`${P}Trikot kurzarm grau`)).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('a cancelled tour says so in the band', async ({ page, context }, info) => {
  const errors = await start(page, context, info, SKIPPED);
  await expect(page.locator('[data-trip-skipped]')).toContainText('Diese Tour fällt aus');
  expect(errors).toEqual([]);
});
