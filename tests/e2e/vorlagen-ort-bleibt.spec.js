// Bereich: Touren
// Impeccable Vorlagen-Seite (01.01.2027): opened from «Vorlagen» (Velos und Material, `?von=mitnehmen`), one template, «Neue Vorlage» and the
// way back stay in that place; opened from Touren they stay in Touren. «Verwerfen» in «Neue Tour» comes back to the templates, not to a trip.
// Fictional fixture (test_data_gtp_), German, phone + desktop.
import { test, expect } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import DE from '../../src/lib/i18n/de/index.js';
import { openData, settle } from './settle.js';
import { TABS, TAB_LIT } from './placetab.js';

const FIX = fileURLToPath(new URL('./templates-fixture.json', import.meta.url));
const T = (en) => DE[en] ?? en.replace(/\|[a-z]+$/, '');

async function start(page, context) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  page.on('dialog', (d) => d.accept());
  await page.clock.setFixedTime(new Date('2026-10-09T10:00:00+02:00'));
  await page.goto('./');
  const data = await openData(page);
  await data.getByLabel(T('Import backup')).setInputFiles(FIX);
  await data.getByRole('button', { name: T('Replace all data') }).press('Enter');
  await settle(page);
  await expect(data.getByText(/importiert/)).toBeVisible();
}

const place = (page) => page.locator('main[data-s2-place]').first().getAttribute('data-s2-place');

test('from Vorlagen: one template and «Neue Vorlage» stay in Velos und Material, the way back too', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await start(page, context);
  await page.goto('./#/pack/templates?von=mitnehmen');
  await expect(page.locator('[data-tpl]').first()).toBeVisible();
  expect(await place(page)).toBe('bikes');

  // one template: the address carries the place, the tab «Vorlagen» stays lit
  await page.locator('[data-tpl="tpl-jura"] a.main').click();
  // a tap shows the preview first (Noah «alles verbessern» 01.01.2027); «Ändern» is the second step
  await page.locator('dialog[data-tpl-preview]').getByRole('link', { name: T('Change|item') }).click();
  await expect(page).toHaveURL(/#\/pack\/templates\/tpl-jura\?von=mitnehmen$/);
  await expect(page.getByRole('heading', { level: 1 }).first()).toHaveText('test_data_gtp_ Jura-Wochenende');
  expect(await place(page)).toBe('bikes');
  await expect(page.locator(TABS).first().locator(TAB_LIT)).toHaveText('Vorlagen');
  // the way back (path line) leads to the list in the same place
  const back = page.locator('header.phead a[href^="#/pack/templates"]').last();
  await expect(back).toHaveAttribute('href', '#/pack/templates?von=mitnehmen');

  // «Neue Vorlage»: same place, and after «Vorlage anlegen» the new template is open in that place
  await page.goto('./#/pack/templates?von=mitnehmen');
  await page.getByRole('link', { name: T('New template') }).first().click();
  await expect(page).toHaveURL(/#\/pack\/templates\/new\?.*von=mitnehmen/);
  expect(await place(page)).toBe('bikes');
  await page.getByLabel(T('Name')).fill('test_data_gtp_ Frühlingstour');
  await page.getByRole('button', { name: T('Create template') }).click();
  await expect(page).toHaveURL(/#\/pack\/templates\/tpl-[a-z0-9]+\?von=mitnehmen$/);
  expect(await place(page)).toBe('bikes');
  expect(errors).toEqual([]);
});

test('from Touren: one template stays in Touren (no wish carried)', async ({ page, context }) => {
  await start(page, context);
  await page.goto('./#/pack/templates');
  await page.locator('[data-tpl="tpl-jura"] a.main').click();
  // a tap shows the preview first (Noah «alles verbessern» 01.01.2027); «Ändern» is the second step
  await page.locator('dialog[data-tpl-preview]').getByRole('link', { name: T('Change|item') }).click();
  await expect(page).toHaveURL(/#\/pack\/templates\/tpl-jura$/);
  expect(await place(page)).toBe('trips');
});

test('«Neue Tour» from a template: «Verwerfen» comes back to the templates', async ({ page, context }) => {
  await start(page, context);
  await page.goto('./#/pack/templates?von=mitnehmen');
  await page.locator('[data-tpl="tpl-jura"]').getByRole('button', { name: T('New trip') }).click();
  const dlg = page.getByRole('dialog', { name: T('Conditions|newtrip') });
  await expect(dlg).toBeVisible();
  await dlg.getByRole('button', { name: T('Discard') }).click();
  await expect(dlg).toBeHidden();
  await expect(page).toHaveURL(/#\/pack\/templates\?von=mitnehmen$/);
  await expect(page.locator('[data-tpl]').first()).toBeVisible();

  // a trip made in the window stays on the trip (no jump back)
  await page.locator('[data-tpl="tpl-jura"]').getByRole('button', { name: T('New trip') }).click();
  await expect(dlg).toBeVisible();
  await dlg.getByRole('button', { name: T('Create trip') }).click();
  await expect(dlg).toBeHidden();
  await expect(page).toHaveURL(/#\/pack$/);
});

test('«Neue Vorlage»: the sport chips are as big as the other chips of the app', async ({ page, context }) => {
  await start(page, context);
  await page.goto('./#/pack/templates/new');
  const chip = page.locator('.tn .chip').first();
  await expect(chip).toBeVisible();
  const h = (await chip.boundingBox()).height;
  expect(h).toBeGreaterThanOrEqual(30);
});
