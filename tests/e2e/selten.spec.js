// Bereich: Ich, Daten und Sicherung
// «Vereinfachen» 9 (Noah 01.12.2026): Ich › Selten gebraucht counts the last day a page was opened (only on this device) and lists what was not opened for 90 days. Fictional data only.
import { test, expect } from './clock.js';
import { ready } from './settle.js';

const noSideways = (page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

const idb = (page, name, fn, arg) =>
  page.evaluate(
    ([store, body, a]) =>
      new Promise((ok) => {
        const r = indexedDB.open('pack-generator');
        r.onsuccess = () => {
          const tx = r.result.transaction(store, 'readwrite');
          // eslint-disable-next-line no-new-func
          const out = new Function('s', 'a', body)(tx.objectStore(store), a);
          tx.oncomplete = () => (r.result.close(), ok(out && out.result !== undefined ? out.result : null));
        };
      }),
    [name, fn, arg],
  );

async function start(page, context) {
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./');
  await ready(page);
  return errors;
}

const dayOf = (offset) => {
  const d = new Date(Date.now() - offset * 86400000);
  return d.toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' });
};

test.describe('Ich › Selten gebraucht', () => {
  test('a new counter says when the list starts and Ich leads to it', async ({ page, context }) => {
    const errors = await start(page, context);
    await page.goto('./#/me');
    await page.locator('details:has([data-me-row="selten"]) > summary').click();
    await page.locator('[data-me-row="selten"]').click();
    await expect(page).toHaveURL(/#\/me\/selten/);
    await expect(page.getByRole('heading', { name: 'Selten gebraucht' }).first()).toBeVisible();
    await expect(page.locator('[data-page="selten"]')).toContainText('Erste Ergebnisse kommen nach 30 Tagen');
    await expect(page.locator('[data-selten-on]')).toBeChecked();
    expect(await noSideways(page)).toBeLessThanOrEqual(1);
    expect(errors).toEqual([]);
  });

  test('after 30 days the list shows pages not opened for 90 days and Nicht fuer mich removes a row', async ({ page, context }) => {
    const errors = await start(page, context);
    await page.goto('./#/me/selten');
    await idb(page, 'meta', 'return s.put({ key: "nutzung", on: true, since: a.since, seen: { "f.selten": a.today } })', { since: dayOf(120), today: dayOf(0) });
    await page.reload();
    await ready(page);
    const list = page.locator('[data-selten-list]');
    await expect(list).toBeVisible();
    const rows = list.locator('[data-selten-row]');
    expect(await rows.count()).toBeGreaterThan(5);
    await expect(list.locator('[data-selten-row="f.selten"]')).toHaveCount(0);
    expect(await noSideways(page)).toBeLessThanOrEqual(1);
    const first = await rows.first().getAttribute('data-selten-row');
    await rows.first().getByRole('button', { name: 'Nicht für mich' }).click();
    await expect(list.locator(`[data-selten-row="${first}"]`)).toHaveCount(0);
    expect(errors).toEqual([]);
  });

  test('opening a page notes only its day and switching off stops it', async ({ page, context }) => {
    const errors = await start(page, context);
    await page.goto('./#/me/ruhig');
    await expect
      .poll(async () => (await idb(page, 'meta', 'return s.get("nutzung")')) && true, { timeout: 15_000 })
      .toBe(true);
    const rec = await idb(page, 'meta', 'return s.get("nutzung")');
    expect(Object.values(rec.seen).every((d) => /^\d{4}-\d{2}-\d{2}$/.test(d))).toBe(true);
    expect(Object.keys(rec).sort()).toEqual(['key', 'on', 'seen', 'since']);
    await page.goto('./#/me/selten');
    await page.locator('[data-selten-on]').uncheck();
    await expect(page.locator('[data-page="selten"]')).toContainText('Das Zählen ist aus');
    await page.locator('[data-selten-on]').check().catch(() => {});
    expect(errors).toEqual([]);
  });
});
