// Bereich: Touren
// «Nur passende Bausteine je Sportart» (Packvorlagen auffindbar, Schritt 6; Noah «Ja, so umsetzen» 19.12.2026): in einer
// Velo-Vorlage steht ein Baustein mit vor allem Ski-Teilen nicht mehr bei den Bausteinen zum Dazunehmen, sondern unter
// «Für andere Sportarten», und lässt sich dort trotzdem dazunehmen. Erfundene Daten (test_data_gtp_).
import { test, expect } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import DE from '../../src/lib/i18n/de/index.js';
import { openData, settle } from './settle.js';

const FIX = fileURLToPath(new URL('./templates-fixture.json', import.meta.url));
const T = (en) => DE[en] ?? en.replace(/\|[a-z]+$/, '');
const SKI = 'test_data_gtp_ski';

async function start(page, context) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.setFixedTime(new Date('2026-10-09T10:00:00+02:00'));
  await page.goto('./');
  const data = await openData(page);
  await data.getByLabel(T('Import backup')).setInputFiles(FIX);
  await data.getByRole('button', { name: T('Replace all data') }).press('Enter');
  await settle(page);
  await expect(data.getByText(/importiert/)).toBeVisible();
  // a ski block: four ski items, one of them also goes by bike (so a bike template offers the block at all)
  await page.evaluate((key) => new Promise((ok) => {
    const r = indexedDB.open('pack-generator');
    r.onsuccess = () => {
      const tx = r.result.transaction(['items', 'settings'], 'readwrite');
      const it = (n, domains) => ({ id: `${key}-${n}`, name: `test_data_gtp_ Ski ${n}`, category: 'misc', weightG: 100, qty: 1, ownership: 'owned', sets: [key], kits: [], domains });
      [it(1, ['ski']), it(2, ['ski']), it(3, ['ski']), it(4, ['ski', 'bikepacking'])].forEach((x) => tx.objectStore('items').put(x));
      const st = tx.objectStore('settings');
      const g = st.get('sets');
      g.onsuccess = () => st.put({ key: 'sets', value: [...(g.result?.value ?? []), { key, name: 'test_data_gtp_ Skitour' }] });
      tx.oncomplete = () => { r.result.close(); ok(); };
    };
  }), SKI);
  return errors;
}
const templates = (page) =>
  page.evaluate(() => new Promise((ok) => {
    const r = indexedDB.open('pack-generator');
    r.onsuccess = () => {
      const q = r.result.transaction('settings').objectStore('settings').get('templates');
      q.onsuccess = () => { r.result.close(); ok(q.result?.value ?? []); };
    };
  }));

test('Velo-Vorlage: Ski-Baustein steht unter Fuer andere Sportarten und laesst sich dazunehmen', async ({ page, context }) => {
  const errors = await start(page, context);
  await page.goto('./#/pack/templates/tpl-jura');
  const blocks = page.getByRole('region', { name: T('Building blocks') });
  await expect(blocks.getByRole('button', { name: /Regen/ }).first()).toBeVisible();
  const other = blocks.locator('details', { has: page.locator('summary', { hasText: T('For other sports') }) });
  await expect(other).toHaveCount(1);
  // in sight: no ski block; it sits behind the closed fold
  await expect(blocks.getByRole('button', { name: /Skitour/ })).toBeHidden();
  await other.locator('summary').click();
  await expect(other.locator('[data-other-sport]')).toHaveText(T('These building blocks hold mostly items for another sport. You can still add them.'));
  await other.getByRole('button', { name: /Skitour/ }).click();
  await expect.poll(async () => (await templates(page)).find((x) => x.id === 'tpl-jura').blocks).toContain(SKI);
  // once in the template it stands with the others; the fold is gone
  await expect(other).toHaveCount(0);
  await expect(blocks.getByRole('button', { name: /Skitour/ }).first()).toBeVisible();

  // a hiking template does not offer the ski block in sight either
  await page.goto('./#/pack/templates/tpl-rigi');
  await expect(page.getByRole('region', { name: T('Building blocks') })).toBeVisible();
  await expect(page.getByRole('region', { name: T('Building blocks') }).getByRole('button', { name: /Skitour/ })).toBeHidden();
  expect(errors).toEqual([]);
});
