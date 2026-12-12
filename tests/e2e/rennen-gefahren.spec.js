// Bereich: Rennen
// «Rennen gefahren» (Noah 12.12.2026 «ja», Thread «App reagiert auf jeden Haken»): the first box of «After the race» keeps the tick in the
// stored race, says one calm sentence and offers the look back. Fictional data only. SHOTS=<folder> saves pictures (Handy 390 / Computer 1440).
import { test, expect } from '@playwright/test';
import { openHome, D0 } from './home0460-fixture.js';

const SHOTS = process.env.SHOTS || '';
const press = (loc, info) => (info.project.name === 'phone' ? loc.tap() : loc.click());
// the race starts three days before «today»: the start day of the sample trip is moved in the data, the clock stays where it is
const startPast = (page) =>
  page.evaluate(
    (day) =>
      new Promise((ok, bad) => {
        const r = indexedDB.open('pack-generator');
        r.onsuccess = () => {
          const tx = r.result.transaction('trips', 'readwrite');
          const st = tx.objectStore('trips');
          const q = st.get('race-sample');
          q.onsuccess = () => st.put({ ...q.result, startDate: day });
          tx.oncomplete = () => (r.result.close(), ok());
          tx.onerror = () => bad(tx.error);
        };
      }),
    new Date(Date.parse(`${D0}T12:00:00Z`) - 3 * 864e5).toISOString().slice(0, 10),
  );
const size = (info) => (info.project.name === 'phone' ? 390 : 1440);

test('RG-1 the tick waits for the day of the race, then keeps the day, says a sentence and offers the look back', async ({ page, context }, info) => {
  const T = await openHome(page, context, info);
  await page.goto('./#/race');
  await page.locator('[data-race-sample-open]').click();
  await expect(page).toHaveURL(/#\/race\/race-sample$/);
  await page.goto('./#/race/race-sample/after');
  const box = page.locator('[data-race-ridden]');
  await expect(box).toBeVisible();
  await expect(box).toContainText(T('Race ridden'));
  // before the day of the race the button is off and names the day
  await expect(box.locator('[data-race-ridden-tick]')).toBeDisabled();
  await expect(box).toContainText('ab dem Renntag');
  // the race has started
  await startPast(page);
  await page.reload();
  const tick = page.locator('[data-race-ridden-tick]');
  await expect(tick).toBeEnabled();
  if (SHOTS) await page.locator('[data-race-ridden]').evaluate((el) => el.style.setProperty('outline', '3px solid #e8590c', 'important')); // the new part gets its frame
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/rennen-gefahren-vorher-${size(info)}.png` });
  await press(tick, info);
  await expect(page.locator('[data-race-ridden]')).toHaveAttribute('data-ridden', 'yes');
  await expect(page.locator('[data-race-ridden-day]')).toContainText('Gefahren am');
  await expect(page.locator('[data-race-ridden-satz]')).toContainText('Rennen gefahren');
  await expect(page.locator('[data-race-ridden-lookback]')).toHaveAttribute('href', '#/debrief/race-sample');
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/rennen-gefahren-nachher-${size(info)}.png` });
  // it stays after a reload, and «Take back» removes it again
  await page.reload();
  await expect(page.locator('[data-race-ridden]')).toHaveAttribute('data-ridden', 'yes');
  await press(page.locator('[data-race-ridden-undo]'), info);
  await expect(page.locator('[data-race-ridden]')).toHaveAttribute('data-ridden', 'no');
  await expect(page.locator('[data-race-ridden-tick]')).toBeEnabled();
  const d = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(d).toBeLessThanOrEqual(1);
});

test('RG-2 the sentence is off with the switch, the day and the look back stay', async ({ page, context }, info) => {
  await openHome(page, context, info);
  await page.goto('./#/race');
  await page.locator('[data-race-sample-open]').click();
  await expect(page).toHaveURL(/#\/race\/race-sample$/);
  await page.evaluate(() => localStorage.setItem('ops.saetze', '0'));
  await startPast(page);
  await page.goto('./#/race/race-sample/after');
  await page.reload();
  await expect(page.locator('[data-race-ridden-tick]')).toBeEnabled();
  await press(page.locator('[data-race-ridden-tick]'), info);
  await expect(page.locator('[data-race-ridden-day]')).toBeVisible();
  await expect(page.locator('[data-race-ridden-satz]')).toHaveCount(0);
  await expect(page.locator('[data-race-ridden-lookback]')).toBeVisible();
});
