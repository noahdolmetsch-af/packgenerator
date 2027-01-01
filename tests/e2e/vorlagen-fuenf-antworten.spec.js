// Bereich: Touren
// Impeccable Vorlagen-Seite 01.01.2027 (Noah «1a 2a 3a 4a 5a»): (1) «Tidy up» is one closed line and the steps are in a window, (2) one step for all
// English descriptions with one Undo, (3) the calm line «Sections» instead of the two rows of chips, (4) the row says count and weight first and the
// blocks quietly (at most two and «+ 2»), (5) «From your trips» follows the chosen kind of trip and its button stays small on a phone.
// Fictional fixture (test_data_gtp_), German, phone + desktop.
import { test, expect } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import DE from '../../src/lib/i18n/de/index.js';
import { openData, settle } from './settle.js';

const FIX = fileURLToPath(new URL('./templates-fixture.json', import.meta.url));
const T = (en, v) => (DE[en] ?? en.replace(/\|[a-z]+$/, '')).replace(/\{(\w+)\}/g, (_, k) => v?.[k] ?? `{${k}}`);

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

// change one table of the app's database from the test (the page is loaded again afterwards)
const patch = (page, table, key, fn) =>
  page.evaluate(([tbl, k, src]) => new Promise((ok, bad) => {
    const f = new Function('row', `return (${src})(row);`);
    const r = indexedDB.open('pack-generator');
    r.onerror = () => bad(r.error);
    r.onsuccess = () => {
      const db = r.result;
      const tx = db.transaction(tbl, 'readwrite');
      const st = tx.objectStore(tbl);
      const q = st.get(k);
      q.onsuccess = () => st.put(f(q.result));
      tx.oncomplete = () => { db.close(); ok(); };
      tx.onerror = () => bad(tx.error);
    };
  }), [table, key, fn.toString()]);
const notes = (page) =>
  page.evaluate(() => new Promise((ok) => {
    const r = indexedDB.open('pack-generator');
    r.onsuccess = () => {
      const q = r.result.transaction('settings').objectStore('settings').get('templates');
      q.onsuccess = () => { r.result.close(); ok(Object.fromEntries(q.result.value.map((x) => [x.id, x.note ?? '']))); };
    };
  }));
// two templates with an English description: the window has something to tidy (the plain fixture has nothing)
const english = async (page) => {
  await patch(page, 'settings', 'templates', (row) => ({ ...row, value: row.value.map((x) => (x.id === 'tpl-jura' || x.id === 'tpl-brevet' ? { ...x, note: 'Rides with the bags for long days and changeable weather, plus one' } : x)) }));
  await page.goto('./#/pack/templates');
  await page.reload();
};
const EN = 'Rides with the bags for long days and changeable weather, plus one';

test('Tidy up: one closed line on the page, the steps in a window that fits', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await start(page, context);
  await english(page);
  const line = page.locator('[data-tidy-line]');
  await expect(line).toBeVisible();
  await expect(line).toContainText(T('{n} suggestions · items are never deleted', { n: 2 }));
  await expect(page.locator('[data-tidy-row]')).toHaveCount(0); // no row on the page itself
  await line.locator('[data-tidy-open]').click();
  const win = page.locator('[data-tidy-sheet]');
  await expect(win).toBeVisible();
  await expect(win.locator('[data-tidy-row]')).toHaveCount(2);
  // the main button stays whole inside the screen (the window slides in from below: wait until it stands)
  const vp = page.viewportSize();
  await expect
    .poll(async () => {
      const b = await win.locator('[data-tidy-done]').boundingBox();
      return b && b.y >= 0 && b.y + b.height <= vp.height;
    })
    .toBe(true);
  // one step and its Undo inside the window (the page's own toast lies behind it)
  const row = win.locator('[data-tidy-row="tpldesc:tpl-jura"]');
  await row.getByRole('button', { name: T('Take over|tidy') }).click();
  await expect(win.locator('[data-tidy-last]')).toBeVisible();
  await expect(row).toHaveCount(0);
  await win.locator('[data-tidy-last]').getByRole('button', { name: T('Undo') }).click();
  await expect(win.locator('[data-tidy-row="tpldesc:tpl-jura"]')).toBeVisible();
  await win.locator('[data-tidy-done]').click();
  await expect(win).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('Tidy up: one step for all English descriptions, one Undo for all', async ({ page, context }) => {
  await start(page, context);
  await english(page);
  await page.locator('[data-tidy-open]').click();
  const win = page.locator('[data-tidy-sheet]');
  const all = win.locator('[data-tidy-all]');
  await expect(all).toBeVisible();
  await all.getByRole('button', { name: T('Take over all {n} descriptions', { n: 2 }) }).click();
  await expect.poll(async () => (await notes(page))['tpl-jura']).not.toBe(EN);
  const done = await notes(page);
  expect(done['tpl-brevet']).not.toBe(EN);
  expect(done['tpl-jura']).not.toBe('');
  await win.locator('[data-tidy-last]').getByRole('button', { name: T('Undo') }).click();
  await expect.poll(async () => (await notes(page))['tpl-jura']).toBe(EN);
  expect((await notes(page))['tpl-brevet']).toBe(EN);
});

test('Sections: a calm closed line instead of the chips «On this page»', async ({ page, context }) => {
  await start(page, context);
  await english(page);
  await expect(page.locator('[data-tpl]').first()).toBeVisible();
  await expect(page.locator('[data-onpage]')).toHaveCount(0);
  const btn = page.locator('[data-abschnitte]');
  await expect(btn).toBeVisible();
  await btn.click();
  const sheet = page.locator('[data-abschnitte-sheet]');
  await expect(sheet.locator('[data-abschnitt="all"]')).toBeVisible();
  await expect(sheet.locator('[data-abschnitt="tidy"]')).toBeVisible();
  await sheet.locator('[data-abschnitt="src"]').click();
  await expect(sheet).toHaveCount(0);
  // the first template stands higher than it did with two rows of chips (phone 390×844: it began at y 636)
  if ((page.viewportSize()?.width ?? 1000) < 500) {
    await page.evaluate(() => window.scrollTo(0, 0));
    const y = (await page.locator('[data-tpl]').first().boundingBox()).y;
    expect(y).toBeLessThan(560);
  }
});

test('Template row: count and weight first, the blocks quietly (two and «+ 2»)', async ({ page, context }) => {
  await start(page, context);
  await page.goto('./#/pack/templates');
  const row = page.locator('[data-tpl="tpl-jura"]');
  await expect(row).toBeVisible();
  const blocks = row.locator('[data-tpl-blocks]');
  await expect(blocks).toHaveText(/^Standard \+ [^+]+ \+ 2$/); // Standard, one more block and «+ 2»
  const first = await row.locator('a.main small').first().innerText();
  expect(first).toMatch(/\d+ (Teile?|Stück)/); // the count of items
  expect(first).not.toMatch(/Standard|einzeln/); // blocks and single items are not said twice
});

test('From your trips: follows the kind of trip, one status word, small button', async ({ page, context }) => {
  await start(page, context);
  await page.goto('./#/pack/templates');
  const src = page.locator('[data-src]');
  await expect(src.first()).toBeVisible();
  const id = await src.first().getAttribute('data-src');
  await patch(page, 'trips', id, (row) => ({ ...row, domain: 'hiking' }));
  await page.goto('./#/pack/templates');
  await page.reload();
  await expect(page.locator('[data-tpl]').first()).toBeVisible();
  await expect(page.locator(`[data-src="${id}"]`)).toHaveCount(0); // the bikepacking list does not show a hike
  await page.locator('.areas .chip', { hasText: T('Hiking') }).click();
  await expect(page.locator(`[data-src="${id}"]`)).toBeVisible();
  // the status is said once (the chip of the trip), not also as «as planned» / «as ridden» in the small line
  const small = await page.locator(`[data-src="${id}"] small`).first().innerText();
  expect(small).not.toMatch(/geplant|gefahren/);
  // phone: the button is small and sits right in the row
  if ((page.viewportSize()?.width ?? 1000) < 500) {
    const b = await page.locator(`[data-src="${id}"] .rowacts .btn`).first().boundingBox();
    expect(b.width).toBeLessThan(150);
  }
});
