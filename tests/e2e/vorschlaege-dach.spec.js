// Bereich: Touren
// «Vorschläge unter einem Dach» (Noah «1-5a» 02.01.2027, Frage 2a, docs/decisions/vorschlaege-ein-dach.md): one row of five switches on top of every page of
// the area (Für heute, Mountainbike, Skitouren, Runde, Neues); every old address stays valid and lights its switch. German UI, fictional data.
import { test, expect } from '@playwright/test';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import DE from '../../src/lib/i18n/de/index.js';
import { importAndSettle } from './settle.js';

const T = (en) => DE[en] ?? en.replace(/\|[a-z]+$/, '');
const base = JSON.parse(readFileSync(fileURLToPath(new URL('./fixture.json', import.meta.url)), 'utf8'));
const HOME = { name: 'test_data_gtp_ Heimort', lat: 47.39, lon: 8.04 };
const D0 = '2026-12-12';

async function open(page, context, info, hash) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.setFixedTime(new Date(`${D0}T09:00:00+01:00`));
  const data = structuredClone(base);
  data.tables.settings = [...(data.tables.settings ?? []).filter((s) => s.key !== 'homePlace'), { key: 'homePlace', value: HOME }];
  const file = info.outputPath('vs-dach-fixture.json');
  writeFileSync(file, JSON.stringify(data));
  await page.goto('./');
  await importAndSettle(page, file);
  await page.goto(`./${hash}`);
}

// pictures for the pull request (SHOTS_DIR=…; VH=800 for the laptop): the new row is framed
const SHOTS = process.env.SHOTS_DIR ?? null;
if (process.env.VH) test.use({ viewport: { width: 1440, height: Number(process.env.VH) } });
async function shot(page, name, { frame = true } = {}) {
  if (!SHOTS) return;
  mkdirSync(SHOTS, { recursive: true });
  const row = page.locator('[data-vs-bereich]');
  if (frame) await row.evaluate((n) => ((n.style.outline = '3px solid #d6336c'), (n.style.outlineOffset = '4px')));
  await page.evaluate(() => window.scrollTo(0, 0));
  const w = page.viewportSize();
  await page.screenshot({ path: `${SHOTS}/${name}-${w.width}x${w.height}.png` });
  if (frame) await row.evaluate((n) => ((n.style.outline = ''), (n.style.outlineOffset = '')));
}

const strip = (page) => page.locator('[data-vs-bereich]');
const btn = (page, key) => page.locator(`[data-vs-bereich-btn="${key}"]`);
const noSideways = async (page) => expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);

test('Vorschlaege unter einem Dach: fuenf Umschalter, jeder alte Weg bleibt und leuchtet', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await open(page, context, info, '#/trips/vorschlaege');

  // the five switches in this order, Mountainbike lit, «Runde» is a window and never lit
  await expect(strip(page)).toBeVisible();
  await expect(strip(page).locator('button')).toHaveText([T('For today|vs'), T('Mountain bike|vs'), T('Ski tours|vs'), T('Round|vs'), T('Something new|vs')]);
  await expect(btn(page, 'mtb')).toHaveAttribute('aria-pressed', 'true');
  await expect(btn(page, 'heute')).toHaveAttribute('aria-pressed', 'false');
  await expect(btn(page, 'runde')).not.toHaveAttribute('aria-pressed', /.*/);
  await noSideways(page);
  await expect(page.locator('[data-vs-filters], [data-vs-filters-open]').first()).toBeVisible({ timeout: 30_000 });
  await shot(page, '1-mountainbike');

  // Für heute: the old «Als Nächstes» page at its old address, now named like its switch
  await btn(page, 'heute').click();
  await expect(page).toHaveURL(/#\/trips\/abenteuer\/naechstes$/);
  await expect(page.locator('.vhead h1').first()).toHaveText(T('For today|vs'));
  await expect(btn(page, 'heute')).toHaveAttribute('aria-pressed', 'true');
  await expect(btn(page, 'mtb')).toHaveAttribute('aria-pressed', 'false');
  await noSideways(page);

  // Neues: Neue Gemeinden at its old address
  await btn(page, 'neu').click();
  await expect(page).toHaveURL(/#\/trips\/gemeinden$/);
  await expect(page.locator('[data-neue-gemeinden] h1').first()).toHaveText(T('New municipalities'));
  await expect(btn(page, 'neu')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-ng-list], [data-ng-loading], [data-ng-goal]').first()).toBeVisible({ timeout: 30_000 });
  await shot(page, '3-neues');

  // Skitouren and back to Mountainbike (the choice of the sport stays on this device as before)
  await btn(page, 'ski').click();
  await expect(page).toHaveURL(/#\/trips\/vorschlaege\/ski$/);
  await expect(btn(page, 'ski')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-sv-hero], [data-sv-season], [data-sv-loading], [data-sv-filters]').first()).toBeVisible({ timeout: 30_000 });
  // Noah «b» 02.01.2027: the ski side lies under «Vorschläge» too, so the side bar does not jump when the switch changes
  if (info.project.name !== 'phone') {
    await expect(page.getByRole('link', { name: T('Suggestions|tab'), exact: true }).first()).toHaveAttribute('aria-current', 'page');
    await expect(page.locator('a[aria-current="page"]').filter({ hasText: new RegExp(`^${T('Ski tours')}$`) })).toHaveCount(0);
  }
  await shot(page, '4-skitouren');
  await btn(page, 'mtb').click();
  await expect(page).toHaveURL(/#\/trips\/vorschlaege$/);
  await expect(btn(page, 'mtb')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-vs-filters], [data-vs-filters-open]').first()).toBeVisible({ timeout: 30_000 });

  expect(errors).toEqual([]);
});

test('Vorschlaege unter einem Dach: Runde oeffnet das Fenster von jeder Seite des Bereichs', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await open(page, context, info, '#/trips/gemeinden');
  await expect(btn(page, 'neu')).toHaveAttribute('aria-pressed', 'true');
  await btn(page, 'runde').click();
  const win = page.locator('[data-surprise]');
  await expect(win).toBeVisible();
  await expect(win.locator('[data-sr-mode="round"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(win.getByRole('heading', { name: T('Round for me') })).toBeVisible();
  await shot(page, '5-runde-fenster', { frame: false });
  await win.getByRole('button', { name: T('Close'), exact: true }).click();
  await expect(win).toBeHidden();
  await expect(page).toHaveURL(/#\/trips\/gemeinden$/); // the page stays, nothing jumped
  expect(errors).toEqual([]);
});

test('Vorschlaege unter einem Dach: die Seitenleiste fuehrt einen Eintrag «Vorschlaege», «Als Naechstes» ist kein eigener Reiter mehr', async ({ page, context }, info) => {
  await open(page, context, info, '#/trips/abenteuer/naechstes');
  const phone = info.project.name === 'phone';
  await expect(page.getByRole('link', { name: T('Suggestions|tab'), exact: true }).first()).toBeVisible();
  await expect(page.getByRole('link', { name: T('Up next|tab'), exact: true })).toHaveCount(0);
  if (!phone) await expect(page.getByRole('link', { name: T('Suggestions|tab'), exact: true }).first()).toHaveAttribute('aria-current', 'page');
});
