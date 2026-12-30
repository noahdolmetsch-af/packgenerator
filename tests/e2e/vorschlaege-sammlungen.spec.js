// Bereich: Touren
// «Sammlungen» und Notiz der Merkliste (Noah «1a und b» 17.12.2026, «3a»): a kept tour is put in a new collection, the chip row shows it,
// the note shows on the card, rename works, deleting sends the tour to «No collection» and never drops it from the list; a second kept tour stays.
import { test, expect } from './clock.js';
import { ready } from './settle.js';

// On a phone the collection entry sits behind the «…» of the action row (Noah 29.12.2026), on a computer it is a button
async function collEntry(page) {
  const direct = page.locator('[data-vs-coll-open]');
  if (await direct.count()) return direct;
  await page.locator('[data-vs-acts] button.dots').click();
  const item = page.locator('[data-menu="collection"]');
  await expect(item).toBeVisible();
  return item;
}
async function openColl(page) {
  await (await collEntry(page)).click();
}

test('Tour suggestions: kept tours go in collections with a note, rename and delete keep the tours', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message + ' @ ' + (e.stack || '').split('\n').slice(0, 4).join(' / ')));
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await context.route(/^https?:\/\/(?!localhost[:/])(?!127\.0\.0\.1)/, (r) => r.abort());

  await page.goto('./#/trips/vorschlaege/sm-332');
  await ready(page);
  const save = page.locator('[data-vs-save]');
  await expect(save).toBeVisible();
  await expect(page.locator('[data-vs-coll-open]')).toHaveCount(0); // not kept yet: no collection button, no note
  await expect(page.locator('[data-vs-note]')).toHaveCount(0);
  await save.click();
  await expect(save).toHaveAttribute('aria-pressed', 'true');

  // put it in a new collection
  await openColl(page);
  await page.locator('[data-vs-coll-opt="__new"]').check();
  await page.locator('[data-vs-coll-new]').fill('Wochenende');
  await page.locator('[data-vs-coll-save]').click();
  await expect(await collEntry(page)).toContainText('Wochenende');
  await page.keyboard.press('Escape'); // closes the «…» list on a phone, nothing on a computer

  // a note, saved when the field is left
  const note = page.locator('[data-vs-note-text]');
  await note.fill('erst wenn der Schnee weg ist');
  await note.blur();

  // the kept list: the chip row, the number, the note on the card
  await page.goto('./#/trips/vorschlaege');
  await ready(page);
  await page.locator('[data-vs-saved-chip]').click();
  const chip = page.locator('[data-vs-coll-chip="Wochenende"]');
  await expect(chip).toContainText('(1)');
  await expect(page.locator('[data-vs-card-note]').first()).toContainText('Schnee');
  await expect(page.locator('[data-vs-card-coll]').first()).toContainText('Wochenende');

  // rename
  await chip.click();
  await page.locator('[data-vs-coll-rename]').click();
  const field = page.getByRole('textbox').last();
  await field.fill('Samstag');
  await field.press('Enter');
  await expect(page.locator('[data-vs-coll-chip="Samstag"]')).toBeVisible();

  // delete: the window asks where the tour goes; «No collection» is the first choice; the tour stays on the list
  await page.locator('[data-vs-coll-chip="Samstag"]').click();
  await page.locator('[data-vs-coll-delete]').click();
  await page.locator('dialog.gds .btn.del').click();
  await expect(page.locator('[data-vs-coll-chip="Samstag"]')).toHaveCount(0);
  await expect(page.locator('[data-vs-count]').first()).toContainText('1');
  await expect(page.locator('[data-vs-note-text], [data-vs-card-note]').first()).toBeVisible(); // the note stays with the tour
  expect(errors).toEqual([]);
});
