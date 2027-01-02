// Bereich: Neuland, Träume und Abenteuer
// «Neuland: die gewählte Sammlung zuerst» (Noah «alles lösen 1a 2a 3a 4a 5a» 02.01.2027, Impeccable-Test Neuland › Alpenpässe): a link with ?c= lands on
// the chips, the municipalities goal is one closed line, «Dieses Jahr» says what it counts, the list has «Alle · Offen · Erledigt», the window of an
// entry has one ⋯ menu, and the list of finds shows last year until the first find of the new one. Fictional data only.
import { test, expect } from './clock.js';
import DE from '../../src/lib/i18n/de/index.js';
import { ready } from './settle.js';

const T = (en) => DE[en] ?? en.replace(/\|[a-z ]+$/, '');
const today = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' });

async function put(page, store, rows) {
  await page.evaluate(
    ([name, list]) =>
      new Promise((ok, bad) => {
        const r = indexedDB.open('pack-generator');
        r.onerror = () => bad(r.error);
        r.onsuccess = () => {
          const tx = r.result.transaction(name, 'readwrite');
          for (const row of list) tx.objectStore(name).put(row);
          tx.oncomplete = () => (r.result.close(), ok());
          tx.onerror = () => bad(tx.error);
        };
      }),
    [store, rows],
  );
}

test.beforeEach(async ({ context }) => {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (r) => r.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
});

test('Neuland: a link with a collection lands on the chips, the municipalities goal is one closed line', async ({ page }) => {
  await page.goto('./#/neuland');
  await ready(page);
  // no collection chosen: the card stays open as before
  await expect(page.locator('[data-gemeinden-ziel] [data-gz-count]')).toBeVisible({ timeout: 20000 });
  await expect(page.locator('[data-gz-folded]')).toHaveCount(0);

  await page.goto('./#/neuland?c=passes');
  await ready(page);
  const folded = page.locator('[data-gz-folded]');
  await expect(folded).toBeVisible({ timeout: 20000 });
  await expect(folded.locator('[data-gz-count]')).toBeHidden();
  await expect(folded.locator('[data-gz-fold-row]')).toContainText(T('Goal: all municipalities'));
  // the chosen collection is near the top of the screen, not two screens down (Fund F1)
  await expect(page.locator('#nl-h')).toBeVisible();
  await expect.poll(async () => (await page.locator('#nl-h').boundingBox())?.y ?? 9999, { timeout: 10000 }).toBeLessThan(420);
  // a tap on the line opens the whole card
  await folded.locator('[data-gz-fold-row]').click();
  await expect(folded.locator('[data-gz-count]')).toBeVisible();
});

test('Neuland: the year switch says what it counts; the list filter and the one menu of a window', async ({ page }) => {
  await page.goto('./#/neuland?c=passes');
  await ready(page);
  const sec = page.locator('.nl-sec');
  await expect(sec).toBeVisible({ timeout: 20000 });

  // «Dieses Jahr»: the line under the name and the goal card say that the goal counts all years (Fund F2)
  await sec.getByRole('button', { name: T('This year') }).first().click();
  await expect(page.locator('[data-testid="nl-count"]')).toContainText(/Neu in \d{4}: 0 · Alle Jahre: 0 von \d+/);
  await expect(page.locator('[data-sz-alle]')).toBeVisible();
  await sec.getByRole('button', { name: T('All years') }).first().click();
  await expect(page.locator('[data-sz-alle]')).toHaveCount(0);

  // «Alle · Offen · Erledigt» (Fund F8): nothing is done yet, so «Erledigt» is empty and «Offen» keeps every pass
  const filt = page.locator('[data-nl-filter]');
  await expect(filt).toBeVisible();
  await filt.getByRole('button', { name: T('Done|filter') }).click();
  await expect(page.locator('.nl-list .none')).toContainText(T('Nothing done here yet.'));
  await filt.getByRole('button', { name: T('Open|filter') }).click();
  await expect(page.locator('.nl-list .row').first()).toBeVisible();
  await expect(page.locator('.nl-list .tk.on')).toHaveCount(0);
  await filt.getByRole('button', { name: T('All|filter') }).click();

  // the window of a pass: one ⋯ at the top, the three old buttons at the bottom are gone (Fund F5)
  await page.locator('.nl-list .nm').first().click();
  const dlg = page.locator('dialog[open].nl-item');
  await expect(dlg).toBeVisible();
  await expect(dlg.getByRole('button', { name: T('Name and place') })).toHaveCount(0);
  await dlg.locator('[data-item-menu] button').first().click();
  await expect(page.getByRole('menuitem', { name: T('Change|item') })).toBeVisible();
  await expect(page.getByRole('menuitem', { name: T('On the map') })).toBeVisible();
  await expect(page.getByRole('menuitem', { name: T('Hide|item') })).toBeVisible();
});

test('List of finds: shows last year until the first find of the new one', async ({ page }) => {
  await page.goto('./');
  await ready(page);
  const year = today().slice(0, 4);
  const prev = String(Number(year) - 1);
  await put(page, 'settings', [{ key: 'neulandYear', value: [{ id: 'nl-prev', name: 'test_data_gtp_ Vorjahresfund', day: `${prev}-06-01` }] }]);
  await page.reload();
  await ready(page);
  await page.goto('./#/neuland');
  await ready(page);
  const card = page.locator('[data-fundliste]');
  await expect(card).toBeVisible({ timeout: 20000 });
  await expect(card.locator('[data-fund-prev]')).toContainText(`${year}`);
  await expect(card.locator('[data-fund-list]')).toContainText('Vorjahresfund');
  // a find of this year replaces it
  await put(page, 'settings', [{ key: 'neulandYear', value: [{ id: 'nl-prev', name: 'test_data_gtp_ Vorjahresfund', day: `${prev}-06-01` }, { id: 'nl-now', name: 'test_data_gtp_ Jetztfund', day: today() }] }]);
  await page.reload();
  await ready(page);
  await page.goto('./#/neuland');
  await ready(page);
  await expect(page.locator('[data-fundliste] [data-fund-prev]')).toHaveCount(0);
  await expect(page.locator('[data-fundliste] [data-fund-list]')).toContainText('Jetztfund');
});
