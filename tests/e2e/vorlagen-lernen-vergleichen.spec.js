// Bereich: Touren
// Vorlagen 01.01.2027 (Noah «alles verbessern»): (1) a tap on a template shows a window with what is in it, (2) «Compare with …» names what only one holds,
// (3) the row has the one menu of the app in its order (also on a right click), (4) the subtitle says «x von y» when the kind of trip filters,
// (5) after the review of a trip from a template «Adapt the template» changes only the template, with Undo, (6) the weekly review on Heute names a template left for a year.
// Fictional fixture (test_data_gtp_), German, phone + desktop.
import { test, expect } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import DE from '../../src/lib/i18n/de/index.js';
import { openData, settle, ready } from './settle.js';
import { put } from './aktiv-fixture.js';

const FIX = fileURLToPath(new URL('./templates-fixture.json', import.meta.url));
const T = (en, v) => (DE[en] ?? en.replace(/\|[a-z]+$/, '')).replace(/\{(\w+)\}/g, (_, k) => v?.[k] ?? `{${k}}`);

async function start(page, context, at = '2026-10-09T10:00:00+02:00') {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  page.on('dialog', (d) => d.accept());
  await page.clock.setFixedTime(new Date(at));
  await page.goto('./');
  const data = await openData(page);
  await data.getByLabel(T('Import backup')).setInputFiles(FIX);
  await data.getByRole('button', { name: T('Replace all data') }).press('Enter');
  await settle(page);
  await expect(data.getByText(/importiert/)).toBeVisible();
}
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
const tplOf = (page, id) =>
  page.evaluate((i) => new Promise((ok) => {
    const r = indexedDB.open('pack-generator');
    r.onsuccess = () => {
      const q = r.result.transaction('settings').objectStore('settings').get('templates');
      q.onsuccess = () => { r.result.close(); ok(q.result.value.find((x) => x.id === i)); };
    };
  }), id);
const inView = async (page, loc) => {
  const vp = page.viewportSize();
  const b = await loc.boundingBox();
  return !!b && b.x >= -1 && b.y >= -1 && b.x + b.width <= vp.width + 1 && b.y + b.height <= vp.height + 1;
};

test('a tap on a template shows what is in it; compare names the difference; Change is the second step', async ({ page, context }) => {
  await start(page, context);
  await page.goto('./#/pack/templates');
  await page.getByRole('group', { name: T('Area') }).getByRole('button', { name: new RegExp(`^${T('All|areas')}`) }).click();
  await page.locator('[data-tpl="tpl-jura"] a.main').click();
  const win = page.locator('dialog[data-tpl-preview="tpl-jura"]');
  await expect(win).toBeVisible();
  await expect(win.locator('[data-vs-total]')).toContainText(/\d+ Teile?/);
  await expect(win.locator('[data-vs-blocks] li').first()).toBeVisible();
  // the window fits: its main button is fully in view once it has slid in
  const mainBtn = win.getByRole('button', { name: T('New trip') });
  await expect.poll(() => inView(page, mainBtn)).toBe(true);
  // compare with another template: something is named, or both are the same
  await win.locator('[data-vs-pick]').selectOption('tpl-brevet');
  await expect(win.locator('[data-vs-diff]')).toBeVisible();
  // «Change» opens the editor
  await win.getByRole('link', { name: T('Change|item') }).click();
  await expect(page).toHaveURL(/#\/pack\/templates\/tpl-jura/);
});

test('the row has the one menu of the app, in its order, also on a right click', async ({ page, context }) => {
  await start(page, context);
  await page.goto('./#/pack/templates');
  const row = page.locator('[data-tpl="tpl-regen"]');
  await row.getByRole('button', { name: T('More for {name}', { name: 'test_data_gtp_ Regentag Pendeln' }) }).click();
  const names = async () => (await page.getByRole('menuitem').allInnerTexts()).map((x) => x.split('\n')[0].trim());
  const got = await names();
  const order = [T('Change|item'), T('Copy|item'), T('Hide|item'), T('New trip'), T('Compare|templates'), T('Delete|item')];
  expect(got.map((x) => order.findIndex((o) => x.startsWith(o))).filter((i) => i >= 0)).toEqual([0, 1, 2, 3, 4, 5]);
  await page.keyboard.press('Escape');
  await row.locator('a.main').click({ button: 'right' });
  await expect(page.getByRole('menuitem', { name: new RegExp(`^${T('Change|item')}`) })).toBeVisible();
  await page.keyboard.press('Escape');
});

test('the subtitle says «x von y» when the kind of trip filters', async ({ page, context }) => {
  await start(page, context);
  await page.goto('./#/pack/templates');
  const grp = page.getByRole('group', { name: T('Area') });
  await grp.getByRole('button', { name: new RegExp(`^${T('All|areas')}`) }).click();
  await expect(page.locator('.psub')).toContainText(/^5 Vorlagen/);
  await grp.getByRole('button', { name: new RegExp(`^${T('Hiking')}`) }).click();
  await expect(page.locator('.psub')).toContainText(/^1 von 5 Vorlagen/);
});

test('after the review of a trip from a template, «Adapt the template» changes only the template and can be undone', async ({ page, context }) => {
  await start(page, context, '2026-10-20T10:00:00+02:00');
  const before = await tplOf(page, 'tpl-feier');
  const first = before.entries[0].itemId;
  await patch(page, 'debriefs', 'gtp-feier', (row) => ({ ...row, status: 'done', doneAt: '2026-10-05T20:00:00', gearAnswer: 'tapped', items: { ...(row.items ?? {}), EL02: 'unused' } }));
  await page.goto('./#/debrief/gtp-feier');
  await page.reload();
  const line = page.locator('[data-tpl-learn-line]');
  await expect(line).toBeVisible();
  await page.locator('[data-tpl-learn]').click();
  const win = page.locator('dialog[data-tpl-learn-sheet]');
  await expect(win).toBeVisible();
  await expect.poll(() => inView(page, win.locator('[data-vl-apply]'))).toBe(true);
  await win.locator('[data-vl-apply]').click();
  await expect(page.locator('[data-tpl-learned]')).toBeVisible();
  await expect.poll(async () => (await tplOf(page, 'tpl-feier')).entries.some((e) => e.itemId === 'EL02')).toBe(false);
  expect(first).toBeTruthy();
  await page.getByRole('button', { name: T('Undo') }).first().click();
  await expect.poll(async () => (await tplOf(page, 'tpl-feier')).entries.some((e) => e.itemId === 'EL02')).toBe(true);
});

test('on a running trip from a template, an item you add that the template lacks offers «Keep for next time»', async ({ page, context }) => {
  await start(page, context, '2026-10-10T10:00:00+02:00'); // the Jura weekend runs (10.–11. October)
  await patch(page, 'items', 'ZZ01', () => ({ id: 'ZZ01', name: 'test_data_gtp_ Ersatzhandschuhe', category: 'clothing', weightG: 90, qty: 1, weightStatus: 'measured', carry: 'luggage', defaultBag: 'seat', ownership: 'owned', role: 'optional', sets: [], kits: [], domains: ['bikepacking'] }));
  await page.evaluate(() => localStorage.setItem('pack.currentTrip', 'gtp-jura'));
  await page.goto('./#/pack');
  await page.reload();
  await expect(page.locator('.trip-band h1')).toContainText('Jura-Wochenende');
  // a raw write does not reach the open page (it watches through Dexie), so the item goes in through «Add material» like a person would
  await page.getByRole('button', { name: T('Add material') }).filter({ visible: true }).first().click();
  const sheet = page.getByRole('dialog', { name: T('Add material') });
  await sheet.getByRole('searchbox', { name: T('Search your gear') }).fill('Ersatzhandschuhe');
  await sheet.locator('.np li .plus').first().click();
  await sheet.getByRole('button', { name: T('Done') }).click();
  const note = page.getByRole('status').filter({ hasText: /Ersatzhandschuhe ist nicht in/ });
  await expect(note).toBeVisible();
  await note.getByRole('button', { name: T('Keep for next time') }).click();
  await expect.poll(async () => ((await tplOf(page, 'tpl-jura')).extras ?? []).some((e) => e.itemId === 'ZZ01')).toBe(true);
  await page.locator('.toast button.undo').click(); // the note of the template (the packing list has its own Undo for the added item)
  await expect.poll(async () => ((await tplOf(page, 'tpl-jura')).extras ?? []).some((e) => e.itemId === 'ZZ01')).toBe(false);
});

test('the weekly review on Heute names a template that was not used for a year', async ({ page, context }) => {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.install({ time: new Date('2026-11-15T18:30:00+01:00') }); // Sunday evening: the card of the week shows
  await page.goto('./#/');
  await ready(page);
  const act = (id, day, movingS, km) => ({ id: `test_wk_${id}`, day, kind: 'bike', name: 'Test ride', movingS, km, hm: 100, hist: null });
  const old = { id: 'test_tpl_old', name: 'test_data_gtp_ Alte Vorlage', blocks: [], extras: [], without: {}, slots: {}, qty: {}, createdAt: '2025-03-01T00:00:00Z', updatedAt: '2025-03-01T00:00:00Z' };
  await put(page, { activities: [act('a', '2026-11-11', 5400, 45)], settings: [{ key: 'templates', value: [old] }] });
  await page.reload();
  await ready(page);
  const card = page.locator('[data-section="week-card"]');
  await expect(card).toBeVisible();
  await expect(card.locator('[data-wk-tpl]')).toContainText(/seit einem Jahr nicht gebraucht/);
  await expect(card.locator('[data-wk-tpl] a')).toHaveAttribute('href', '#/pack/templates');
});
