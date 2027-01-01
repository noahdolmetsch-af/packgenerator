// Bereich: Training, Woche und Challenge
// «Notiz zu jedem Haken» (Noah 23.12.2026 «1d 2d 3a»): a free text on a tick: in the message after the tick, on the page «Geschafft», in the window of a
// long press; it shows in «Haken-Verlauf › Liste» (⋯ «Ändern»). Fictional wall (wall-fixture.js), German UI, phone + desktop.
// SHOTS=<folder> saves pictures (Handy 390 / Computer 1440).
import { test, expect } from '@playwright/test';
import DE from '../../src/lib/i18n/de/index.js';
import { flowSeeded, putWall } from './wall-fixture.js';
import { ready } from './settle.js';

const T = (en) => DE[en] ?? en.replace(/\|[a-z]+$/, '');
const D0 = '2026-10-09T07:52:00+02:00';
const press = (loc, info) => (info.project.name === 'phone' ? loc.tap() : loc.click());
const SHOTS = process.env.SHOTS || '';

async function open(page, context, hash = './#/') {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await context.addInitScript(() => { globalThis.__pgCardsOpen = true; });
  await page.clock.install({ time: new Date(D0) });
  await page.goto(hash);
  await flowSeeded(page);
  await putWall(page);
  await expect(page.locator('[data-section="flow"] [data-act="pushups"]')).toBeVisible();
  return errors;
}
const noteOfLog = (page) =>
  page.evaluate(
    () =>
      new Promise((res) => {
        const r = indexedDB.open('pack-generator');
        r.onsuccess = () => {
          const all = r.result.transaction('flowLog').objectStore('flowLog').getAll();
          all.onsuccess = () => {
            r.result.close();
            res(all.result.map((e) => ({ id: e.id, actId: e.actId, note: e.note ?? '' })));
          };
        };
      }),
  );
/** Auswerten › Woche, the card «Haken-Verlauf» switched to the list. */
async function openList(page, info) {
  await page.goto('./#/auswerten/woche?teil=verlauf');
  await ready(page);
  const card = page.locator('[data-haken-verlauf]');
  await press(card.locator('[data-hv-ansicht] [role="radio"]').nth(1), info);
  await expect(card.locator('[data-haken-liste]')).toBeVisible();
  return card.locator('[data-haken-liste]');
}
// the new part is framed (Noah 01.12.2026: «der neue Teil im Bild umrahmt»)
async function shot(page, info, name, frame = null) {
  if (!SHOTS) return;
  const w = info.project.name === 'phone' ? 390 : 1440;
  if (frame) await frame.evaluate((el) => ((el.dataset.rahmen = el.style.outline), (el.style.outline = '3px solid #d9480f'), (el.style.outlineOffset = '2px')));
  await page.screenshot({ path: `${SHOTS}/${name}-${w}.png` });
  if (frame) await frame.evaluate((el) => (el.style.outline = el.dataset.rahmen ?? ''));
}

test('NZ-1 the message after a tick has «Notiz»; the window saves the text and the list shows it', async ({ page, context }, info) => {
  const errors = await open(page, context);
  await press(page.locator('[data-section="flow"] [data-act="pushups"]'), info);
  const next = page.locator('.ftoast [data-toast-next]');
  await expect(next.locator('[data-next-note]')).toHaveText(T('Note|next'));
  await shot(page, info, 'nz1-meldung', next.locator('[data-next-note]'));
  await press(next.locator('[data-next-note]'), info);
  const sheet = page.locator('[data-notiz-sheet]');
  await expect(sheet).toBeVisible();
  await expect(page.locator('.ftoast')).toHaveCount(0);
  await expect(sheet.locator('[data-notiz-field]')).toBeFocused();
  await sheet.locator('[data-notiz-field]').fill('Mit Anna und Ben im Park');
  await shot(page, info, 'nz1-fenster', sheet.locator('[data-notiz-field]'));
  await press(sheet.locator('[data-notiz-done]'), info);
  await expect(sheet).toHaveCount(0);
  await expect.poll(async () => (await noteOfLog(page)).find((e) => e.actId === 'pushups')?.note).toBe('Mit Anna und Ben im Park');
  await expect(page.locator('.rtoast, [data-rename-toast]').first()).toBeVisible(); // «Notiz gespeichert» with «Rückgängig»
  // the list of the tick history shows the line with its note and the ⋯
  const list = await openList(page, info);
  const line = list.locator('[data-hv-tick]', { hasText: 'Mit Anna und Ben im Park' });
  await expect(line.locator('[data-hv-note]')).toHaveText('Mit Anna und Ben im Park');
  expect(errors).toEqual([]);
});

test('NZ-2 «Verwerfen» leaves the note as it was', async ({ page, context }, info) => {
  await open(page, context);
  await press(page.locator('[data-section="flow"] [data-act="pushups"]'), info);
  await press(page.locator('.ftoast [data-next-note]'), info);
  const sheet = page.locator('[data-notiz-sheet]');
  await sheet.locator('[data-notiz-field]').fill('Das soll nicht bleiben');
  await press(sheet.locator('[data-notiz-discard]'), info);
  await expect(sheet).toHaveCount(0);
  expect((await noteOfLog(page)).find((e) => e.actId === 'pushups')?.note).toBe('');
});

test('NZ-3 the page «Geschafft» has a field «Notiz» that saves when you leave it and keeps the text after a reload', async ({ page, context }, info) => {
  await open(page, context);
  await press(page.locator('[data-section="flow"] [data-act="pushups"]'), info);
  await press(page.locator('.ftoast [data-next-to^="#/flow/geschafft"]'), info);
  await expect(page).toHaveURL(/#\/flow\/geschafft\?e=/);
  const field = page.locator('[data-geschafft-note]');
  await expect(field).toBeVisible();
  await field.fill('Zmittag bei den Nachbarn');
  await page.locator('[data-geschafft-feel] [data-feel="good"]').click(); // leaving the field saves
  await expect(page.locator('[data-geschafft-note-saved]')).toBeVisible();
  await shot(page, info, 'nz3-geschafft', page.locator('[data-geschafft-notiz]'));
  await page.reload();
  await ready(page);
  await expect(page.locator('[data-geschafft-note]')).toHaveValue('Zmittag bei den Nachbarn');
  expect((await noteOfLog(page)).find((e) => e.actId === 'pushups')?.note).toBe('Zmittag bei den Nachbarn');
});

test('NZ-4 the window of a long press has «Notiz (freiwillig)» and writes it with the tick', async ({ page, context }, info) => {
  await open(page, context);
  await page.locator('[data-section="flow"] [data-more="pushups"]').click();
  const sheet = page.locator('dialog.aksheet[open]');
  await expect(sheet).toBeVisible();
  await sheet.locator('[data-tick-note]').fill('Mit dem Verein');
  await shot(page, info, 'nz4-langer-druck', sheet.locator('[data-tick-note]'));
  await sheet.getByRole('button', { name: T('Tick off') }).click();
  await expect.poll(async () => (await noteOfLog(page)).find((e) => e.actId === 'pushups')?.note).toBe('Mit dem Verein');
});

test('NZ-5 «Ändern» in the ⋯ of a line of the list opens the note and saves a change', async ({ page, context }, info) => {
  await open(page, context);
  await press(page.locator('[data-section="flow"] [data-act="pushups"]'), info);
  // the tick is written a moment after the tap: a reload before that cuts the write off and the list stays empty
  await expect.poll(async () => (await noteOfLog(page)).some((e) => e.actId === 'pushups')).toBe(true);
  await page.reload(); // the clock stands still in the test: the message after the tick would stay and cover the line
  await ready(page);
  const list = await openList(page, info);
  const line = list.locator('[data-hv-tick]').first();
  await line.locator('[data-item-menu] button[aria-haspopup="menu"]').click();
  await page.getByRole('menuitem', { name: T('Change|item') }).click();
  const sheet = page.locator('[data-notiz-sheet]');
  await expect(sheet).toBeVisible();
  await sheet.locator('[data-notiz-field]').fill('Nachträglich notiert');
  await press(sheet.locator('[data-notiz-done]'), info);
  await expect(line.locator('[data-hv-note]')).toHaveText('Nachträglich notiert');
  await shot(page, info, 'nz5-liste', line.locator('[data-hv-note]'));
});
