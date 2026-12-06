// Bereich: Heute
// «Jedes Ding hat ein ⋯» (Noah 06.12.2026 «1b 2a 3a 4b»): the words of «Heute baden oder Sauna?» have the menu of the app: change,
// replace with …, delete, each with Undo; the ticks and the challenge go along; 12 words; right click opens the same menu.
// Fictional data (test_data_gtp_), German UI, clock on Friday 9 October 2026.
import { test, expect } from './clock.js';
import { homeFixture, openHome } from './home0460-fixture.js';
import { withWall } from './wall-fixture.js';

const WORDS = ['Swim', 'Sauna', 'Walk by the lake', 'Yoga', 'Gym', 'Tennis', 'Hockey', 'Velo'];
const CH = { id: 'c1', area: 'today', what: 'Sauna', times: 5, from: '2026-10-01', until: '2026-10-31', doneOn: null, stopped: false };

function fixture(words = WORDS, extra = {}) {
  const data = withWall(homeFixture());
  data.tables.settings = [
    ...(data.tables.settings || []),
    { key: 'suggest.today', value: { options: words, pick: 'Sauna', ticks: { Sauna: ['2026-10-07', '2026-10-08'], Yoga: ['2026-10-08'] } } },
    { key: 'challenges', value: [CH] },
    ...(extra.settings || []),
  ];
  return data;
}
const read = (page, key) =>
  page.evaluate(
    (k) =>
      new Promise((res, rej) => {
        const r = indexedDB.open('pack-generator');
        r.onerror = () => rej(r.error);
        r.onsuccess = () => {
          const g = r.result.transaction('settings').objectStore('settings').get(k);
          g.onsuccess = () => (r.result.close(), res(g.result?.value ?? null));
          g.onerror = () => rej(g.error);
        };
      }),
    key,
  );
const tile = (page) => page.locator('section[data-suggest]').first();
const openMenu = async (page) => {
  await tile(page).scrollIntoViewIfNeeded();
  await tile(page).locator('.chip.menu + .ma .dots').click();
};
const item = (page, name) => page.getByRole('menuitem', { name });

test('change, replace and delete a word, each with Undo, and the ticks and the challenge go along', async ({ page, context }, info) => {
  await openHome(page, context, info, { data: fixture() });
  await expect(tile(page).locator('.chip.menu')).toHaveText('Sauna');

  // the menu: the verbs in their fixed order, Delete last
  await openMenu(page);
  await expect(page.getByRole('menuitem')).toHaveText([/Ändern/, /Ersetzen durch/, /Löschen/]);

  // change: the ticks and the running challenge go along
  await item(page, /Ändern/).click();
  await page.locator('dialog.rename input').fill('Dampfbad');
  await page.locator('dialog.rename').getByRole('button', { name: 'Speichern' }).click();
  await expect(tile(page).locator('.chip.menu')).toHaveText('Dampfbad');
  await expect.poll(async () => (await read(page, 'suggest.today')).ticks.Dampfbad).toEqual(['2026-10-07', '2026-10-08']);
  await expect.poll(async () => (await read(page, 'challenges'))[0].what).toBe('Dampfbad');

  // Undo brings the word, the ticks and the challenge back
  await page.getByRole('button', { name: /Rückgängig/ }).first().click();
  await expect(tile(page).locator('.chip.menu')).toHaveText('Sauna');
  await expect.poll(async () => (await read(page, 'challenges'))[0].what).toBe('Sauna');

  // replace with an idea
  await openMenu(page);
  await item(page, /Ersetzen durch/).click();
  const sheet = page.locator('[data-replace-sheet]');
  await expect(sheet).toBeVisible();
  await sheet.getByRole('button', { name: 'Nickerchen' }).click();
  await sheet.getByRole('button', { name: 'Ersetzen', exact: true }).click();
  await expect(tile(page).locator('.chip.menu')).toHaveText('Nickerchen');
  await expect(tile(page).getByRole('button', { name: 'Sauna', exact: true })).toHaveCount(0);

  // delete a word with a history asks first, then offers Undo
  await openMenu(page);
  await item(page, /Löschen/).click();
  await page.locator('dialog[open]').last().getByRole('button', { name: /Löschen/ }).click();
  await expect(tile(page).locator('[data-word="Nickerchen"]')).toHaveCount(0);
  await page.getByRole('button', { name: /Rückgängig/ }).first().click();
  await expect(tile(page).locator('[data-word="Nickerchen"]')).toHaveCount(1);
});

test('a Standard word can be deleted, and Standard words back brings it back', async ({ page, context }, info) => {
  await openHome(page, context, info, { data: fixture() });
  await tile(page).scrollIntoViewIfNeeded();
  // a word without a history is deleted at once, with Undo
  await tile(page).locator('[data-word="Tennis"]').click({ button: 'right' }); // a right click opens the menu on any word
  await item(page, /Löschen/).click();
  await expect(tile(page).locator('[data-word="Tennis"]')).toHaveCount(0);
  // the Standard word «Baden»
  await tile(page).locator('[data-word="Swim"]').click({ button: 'right' });
  await item(page, /Löschen/).click();
  await expect(tile(page).locator('[data-word="Swim"]')).toHaveCount(0);
  await tile(page).getByRole('button', { name: /Mehr zu Heute baden oder Sauna/ }).click();
  await page.getByRole('menuitem', { name: /Standardwörter zurückholen/ }).click();
  await expect(tile(page).locator('[data-word="Swim"]')).toHaveCount(1);
});

test('the tile holds 12 words and says so when it is full', async ({ page, context }, info) => {
  const twelve = [...WORDS, 'A1', 'A2', 'A3', 'A4'];
  await openHome(page, context, info, { data: fixture(twelve) });
  await tile(page).scrollIntoViewIfNeeded();
  await expect(tile(page).locator('[data-full]')).toBeVisible();
  await expect(tile(page).locator('.chip.add')).toHaveCount(0);
  // a word that goes makes room
  await tile(page).locator('[data-word="A4"]').click({ button: 'right' });
  await item(page, /Löschen/).click();
  await expect(tile(page).locator('.chip.add')).toBeVisible();
});

test('after every word is deleted the tile says so and still offers an own word', async ({ page, context }, info) => {
  await openHome(page, context, info, { data: fixture(['Yoga']) });
  await tile(page).scrollIntoViewIfNeeded();
  await tile(page).locator('[data-word="Yoga"]').click({ button: 'right' });
  await item(page, /Löschen/).click();
  await page.locator('dialog[open]').last().getByRole('button', { name: /Löschen/ }).click();
  await expect(tile(page).locator('[data-empty-words]')).toBeVisible();
  await expect(tile(page).locator('.chip.add')).toBeVisible();
});
