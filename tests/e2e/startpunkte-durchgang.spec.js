// Bereich: Velos und Pflege
// «Startpunkte schnell setzen» (Noah 01.12.2026 «2a») in the browser, German UI: a bike with parts without a start point shows
// one line in its parts card; the window goes through the parts one by one (one tap each: new with the bike, about a year ago,
// don't know), every answer saves a start point, the window's Undo takes the last one back. Fictional data (q1km-fixture.js,
// «Demo Neu»: two parts without a start point). Nothing leaves the preview server.
import { test, expect } from './clock.js';
import { q1File, NEU, day, PICKUP } from './q1km-fixture.js';
import { openData, settle } from './settle.js';

const table = (page, name) =>
  page.evaluate(
    (n) =>
      new Promise((resolve, reject) => {
        const req = indexedDB.open('pack-generator');
        req.onerror = () => reject(req.error);
        req.onsuccess = () => {
          const all = req.result.transaction(n).objectStore(n).getAll();
          all.onsuccess = () => {
            req.result.close();
            resolve(all.result);
          };
          all.onerror = () => reject(all.error);
        };
      }),
    name,
  );
const part = async (page, key) => ((await table(page, 'bikes')).find((b) => b.id === NEU).parts.find((p) => p.key === key));
const starts = async (page, key) => ((await part(page, key))?.history ?? []).filter((h) => h.start !== undefined && h.action === 'replace');
const noSideways = async (page) => expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);

async function open(page, context, info) {
  const file = q1File(info);
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => {
    if (!localStorage.getItem('lang')) localStorage.setItem('lang', 'de');
    if (!localStorage.getItem('whatsnew.seen')) localStorage.setItem('whatsnew.seen', '9.9.9');
  });
  page.on('dialog', (d) => d.accept());
  await page.goto('./');
  const data = await openData(page);
  await data.getByLabel('Backup importieren').setInputFiles(file);
  await data.getByRole('button', { name: 'Alle Daten ersetzen' }).press('Enter');
  await settle(page);
  await page.goto(`./#/bikes?tab=care&bike=${NEU}&open=1`);
}

test('quick start points: one line, one tap per part, answers saved, Undo takes the last back', async ({ page, context }, info) => {
  await open(page, context, info);
  const card = page.locator(`#care-${NEU}`);
  const line = card.locator('[data-start-run-line]');
  await expect(line).toContainText('2 Teile ohne Startpunkt');
  await noSideways(page);
  await line.getByRole('button', { name: 'Schnell durchgehen' }).click();

  const dlg = page.getByRole('dialog', { name: 'Startpunkte schnell setzen' });
  await expect(dlg).toBeVisible();
  await expect(dlg.locator('[data-start-run-step]')).toHaveText('Teil 1 von 2');
  await expect(dlg.getByText('Bremsbeläge hinten')).toBeVisible();
  // the buttons are whole inside the window
  const box = await dlg.getByRole('button', { name: 'Fertig' }).boundingBox();
  expect(box.y + box.height).toBeLessThanOrEqual(page.viewportSize().height);
  await expect(dlg.getByRole('button', { name: 'Rückgängig' })).toBeDisabled();

  // 1: new with the bike: the day the bike came, with the bike km then
  await dlg.locator('[data-start-new]').click();
  await expect(dlg.locator('[data-start-run-step]')).toHaveText('Teil 2 von 2');
  await expect(dlg.locator('[data-start-run-note]')).toContainText('Bremsbeläge hinten: Startpunkt gesetzt, neu, mit dem Velo.');
  await expect.poll(async () => (await starts(page, 'padsR')).length).toBe(1);
  const pads = (await starts(page, 'padsR'))[0];
  expect(pads).toMatchObject({ date: day(PICKUP), km: 0, start: true, result: 'done', action: 'replace' });

  // 2: about a year ago (clamped to the day the bike came), then Undo, then «don't know»
  await dlg.locator('[data-start-year]').click();
  await expect(dlg.locator('[data-start-run-done]')).toBeVisible();
  await expect(dlg).toContainText('Gesetzt: 2. So gelassen: 0.');
  await expect.poll(async () => (await starts(page, 'grips')).length).toBe(1);
  expect((await starts(page, 'grips'))[0]).toMatchObject({ date: day(PICKUP), start: false });
  await dlg.getByRole('button', { name: 'Rückgängig' }).click();
  await expect(dlg.locator('[data-start-run-step]')).toHaveText('Teil 2 von 2');
  await expect.poll(async () => (await starts(page, 'grips')).length).toBe(0);
  expect((await starts(page, 'padsR')).length).toBe(1); // only the last answer was taken back
  await dlg.locator('[data-start-skip]').click();
  await expect(dlg).toContainText('Gesetzt: 1. So gelassen: 1.');
  expect((await starts(page, 'grips')).length).toBe(0); // «don't know» stores nothing
  await dlg.getByRole('button', { name: 'Fertig' }).click();
  await expect(dlg).toBeHidden();

  // one part is left without a start point: the line is gone (it only shows for two or more); the part shows its start
  await expect(card.locator('[data-start-run-line]')).toHaveCount(0);
  // since 01.01.2027 (Velopflege ruhiger, «4a») parts that show the same stand in ONE row «n parts, all alike»: open it, then the row is there
  const pack = card.locator('[data-parts-pack]');
  const padsRow = card.locator('button.prow').filter({ has: page.locator('.nm').getByText('Bremsbeläge hinten', { exact: true }) });
  await expect(padsRow.or(pack).first()).toBeVisible();
  if (await pack.count()) await pack.click();
  await expect(padsRow).not.toContainText('ohne Startpunkt');

  // after the window is shut, one Undo takes the whole run back (the toast of the app works again once the window is gone)
  const toast = page.locator('.rtoast');
  await expect(toast).toContainText('1 Startpunkt gesetzt.');
  await toast.getByRole('button', { name: 'Rückgängig' }).click();
  await expect.poll(async () => (await starts(page, 'padsR')).length).toBe(0);
  await expect(card.locator('[data-start-run-line]')).toContainText('2 Teile ohne Startpunkt');
});

test('quick start points: the window closes with ✕ and nothing is stored before an answer', async ({ page, context }, info) => {
  await open(page, context, info);
  const card = page.locator(`#care-${NEU}`);
  await card.locator('[data-start-run-line]').getByRole('button', { name: 'Schnell durchgehen' }).click();
  const dlg = page.getByRole('dialog', { name: 'Startpunkte schnell setzen' });
  await dlg.getByRole('button', { name: 'Schliessen' }).click();
  await expect(dlg).toBeHidden();
  expect((await starts(page, 'padsR')).length).toBe(0);
  expect((await starts(page, 'grips')).length).toBe(0);
});
