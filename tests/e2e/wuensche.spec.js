// Bereich: Neuland, Träume und Abenteuer
// «Vereinfachen» 5 Stufe 1 (Noah 01.12.2026): Ich › Träume, Wunschliste, Ideen reads dreams, wishes and ideas from every place they live in and leads back to each; nothing is stored. Fictional data only.
import { test, expect } from './clock.js';
import { ready } from './settle.js';

const noSideways = (page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

async function put(page, store, value) {
  await page.evaluate(
    ([name, v]) =>
      new Promise((ok) => {
        const r = indexedDB.open('pack-generator');
        r.onsuccess = () => {
          const tx = r.result.transaction(name, 'readwrite');
          tx.objectStore(name).put(v);
          tx.oncomplete = () => (r.result.close(), ok());
        };
      }),
    [store, value],
  );
}

async function start(page, context) {
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./');
  await ready(page);
  return errors;
}

test.describe('Ich › Träume, Wunschliste, Ideen', () => {
  test('three words show every place with origin and lead back to it', async ({ page, context }) => {
    const errors = await start(page, context);
    await put(page, 'settings', { key: 'dreams', value: { dreams: [{ id: 'a', title: 'test_data_gtp_ Gotthard', kind: 'alps', days: 2, at: '2026-10-01' }] } });
    await put(page, 'settings', { key: 'compass', value: { boxes: [{ key: 'dreams', name: 'Dreams|compass' }, { key: 'ideas', name: 'Ideas|compass' }], entries: [{ id: 'e1', box: 'dreams', text: 'test_data_gtp_ Lofoten' }, { id: 'e2', box: 'ideas', text: 'test_data_gtp_ Nachtfahrt' }] } });
    await put(page, 'settings', { key: 'merken.lists', value: [{ id: 'ideas', name: 'My ideas', check: true, items: [{ id: 'i1', text: 'test_data_gtp_ Picknick', done: null, at: '2026-10-02' }] }] });
    await put(page, 'items', { id: 'g1', name: 'test_data_gtp_ Lenkertasche', ownership: 'wishlist' });
    await put(page, 'frei', { id: 'l1', kind: 'longing', text: 'Meer', data: { dest: 'test_data_gtp_ Sardinien' }, at: '2026-10-03' });
    await page.goto('./#/me/ideen');
    await page.reload();
    await ready(page);
    const dreams = page.locator('[data-wuensche="dreams"]');
    await expect(dreams.getByRole('heading', { name: /Träume/ })).toBeVisible();
    await expect(dreams.locator('[data-wuensche-row]')).toHaveCount(3);
    await expect(dreams).toContainText('test_data_gtp_ Gotthard');
    await expect(dreams).toContainText('test_data_gtp_ Lofoten');
    await expect(dreams).toContainText('test_data_gtp_ Sardinien');
    await expect(page.locator('[data-wuensche="wishes"]')).toContainText('test_data_gtp_ Lenkertasche');
    const ideas = page.locator('[data-wuensche="ideas"]');
    await expect(ideas.locator('[data-wuensche-row]')).toHaveCount(2);
    expect(await noSideways(page)).toBeLessThanOrEqual(1);
    // a row leads to where it lives
    await dreams.locator('[data-wuensche-row]', { hasText: 'Lofoten' }).click();
    await expect(page).toHaveURL(/#\/me\/compass/);
    expect(errors).toEqual([]);
  });

  test('the same dream twice shows as one row and counts once', async ({ page, context }) => {
    const errors = await start(page, context);
    const twice = 'test_data_gtp_ Über dem Nebelmeer: auf einen Hügel fahren';
    await put(page, 'settings', { key: 'dreams', value: { dreams: [{ id: 'a', title: twice, kind: 'other', days: 2, at: '2026-10-01' }, { id: 'b', title: twice, kind: 'other', days: 2, at: '2026-10-02' }] } });
    await page.goto('./#/me/ideen');
    await page.reload();
    await ready(page);
    const dreams = page.locator('[data-wuensche="dreams"]');
    await expect(dreams.locator('[data-wuensche-row]')).toHaveCount(1);
    await expect(dreams).toContainText(twice);
    expect(errors).toEqual([]);
  });

  test('empty words say what they are for and offer the next step', async ({ page, context }) => {
    const errors = await start(page, context);
    await page.goto('./#/me/ideen');
    const wishes = page.locator('[data-wuensche="wishes"]');
    await expect(wishes).toBeVisible();
    await expect(wishes.locator('[data-wuensche-row]')).toHaveCount(0);
    // an empty word is one calm line with one quiet button (no big card three times), the button opens the field right here
    await expect(wishes.locator('[data-empty-small]')).toContainText('Was du unter «Wunschliste» ablegst');
    await expect(wishes.getByRole('button', { name: 'Neuer Wunsch' })).toHaveCount(1);
    // «Zu finden in» only where a word lives in more than one place; a wish lives in one
    await expect(wishes.locator('[data-wuensche-homes]')).toHaveCount(0);
    await expect(page.locator('[data-wuensche="dreams"] [data-wuensche-homes]')).toContainText('Zu finden in');
    expect(errors).toEqual([]);
  });

  // Vorschlag 3 (Noah «2b» 13.12.2026): one list with a filter, and every place counts the same as the list
  test('the filter shows one word, the Kompass counts the dreams of every place', async ({ page, context }) => {
    const errors = await start(page, context);
    await put(page, 'settings', { key: 'dreams', value: { dreams: [{ id: 'a', title: 'test_data_gtp_ Gotthard', kind: 'alps', days: 2, at: '2026-10-01' }] } });
    await put(page, 'settings', { key: 'compass', value: { boxes: [{ key: 'dreams', name: 'Dreams|compass' }, { key: 'ideas', name: 'Ideas|compass' }], entries: [{ id: 'e2', box: 'ideas', text: 'test_data_gtp_ Nachtfahrt' }] } });
    await put(page, 'items', { id: 'g1', name: 'test_data_gtp_ Lenkertasche', ownership: 'wishlist' });
    // the Kompass box «Träume» is empty, but one dream lives in Abenteuer: the line says 1 and leads to the filtered list
    await page.goto('./#/me/compass');
    await page.reload();
    await ready(page);
    const line = page.locator('[data-box="dreams"] [data-an-einem-ort="dreams"]');
    await expect(line).toContainText('Alle Träume an einem Ort');
    await expect(line).toContainText('1');
    await line.click();
    // «Träume» is the page of the dream tours under the same row (Noah «1a» 30.12.2026): one page, four tabs
    await expect(page).toHaveURL(/#\/trips\/dreams$/);
    const filter = page.locator('[data-wuensche-filter]');
    await expect(filter).toHaveAttribute('data-wuensche-filter', 'dreams');
    await expect(filter.locator('[data-zeige="dreams"]')).toContainText('1');
    await expect(page.locator('[data-page="dreams"]')).toContainText('test_data_gtp_ Gotthard');
    await expect(page.locator('[data-an-einem-ort="dreams"]')).toHaveCount(0); // the row says it now
    // the old address with ?zeige=dreams lands on the same page
    await page.goto('./#/me/ideen?zeige=dreams');
    await expect(page).toHaveURL(/#\/trips\/dreams$/);
    // «Alle» shows the three words again, with the same numbers
    await filter.locator('[data-zeige=""]').click();
    await expect(page).toHaveURL(/#\/me\/ideen$/);
    await expect(page.locator('[data-wuensche]')).toHaveCount(3);
    await expect(filter.locator('[data-zeige=""]')).toContainText('3');
    // the wishlist chip shows one word
    await filter.locator('[data-zeige="wishes"]').click();
    await expect(page.locator('[data-wuensche]')).toHaveCount(1);
    await expect(page.locator('[data-wuensche="wishes"]')).toContainText('test_data_gtp_ Lenkertasche');
    // the wishlist carries the line «Alle Wünsche an einem Ort»
    await page.goto('./#/gear?view=wish');
    await expect(page.locator('[data-an-einem-ort="wishes"]')).toContainText('1');
    expect(errors).toEqual([]);
  });

  // «Alle Funde» (Noah 29.12.2026, Impeccable-Test): a row leads to the thing itself, the page can add, change and delete, every row has the one menu
  test('a row opens its thing, and new, change and delete work right on the page with Undo', async ({ page, context }) => {
    const errors = await start(page, context);
    await put(page, 'settings', { key: 'dreams', value: { dreams: [{ id: 'a', title: 'test_data_gtp_ Gotthard', kind: 'alps', days: 2, at: '2026-10-01' }] } });
    await put(page, 'items', { id: 'g1', name: 'test_data_gtp_ Lenkertasche', ownership: 'wishlist' });
    await page.goto('./#/me/ideen');
    await page.reload();
    await ready(page);
    // the origin line stays away while a word has one place only; the wish leads to its own piece
    const wishes = page.locator('[data-wuensche="wishes"]');
    await expect(wishes.locator('[data-wuensche-row] small')).toHaveCount(0);
    await expect(wishes.locator('[data-wuensche-row]')).toHaveAttribute('href', '#/gear?item=g1');
    // new idea: the empty line offers it, the field opens right here, the list «My ideas» is made
    const ideas = page.locator('[data-wuensche="ideas"]');
    await ideas.getByRole('button', { name: 'Neue Idee' }).click();
    await page.getByRole('dialog').getByRole('textbox').fill('test_data_gtp_ Sonnenaufgang?');
    await page.getByRole('dialog').getByRole('textbox').press('Enter');
    await expect(ideas.locator('[data-wuensche-row]')).toHaveCount(1);
    await expect(ideas).toContainText('test_data_gtp_ Sonnenaufgang?');
    await expect(ideas.locator('[data-wuensche-row]')).toHaveAttribute('href', '#/calendar/list/ideas');
    // change a dream through its ⋯
    const dreams = page.locator('[data-wuensche="dreams"]');
    await dreams.locator('[data-item-menu] button[aria-haspopup="menu"]').first().click();
    await page.getByRole('menuitem', { name: /^Ändern/ }).click();
    const field = page.getByRole('dialog').getByRole('textbox');
    await field.fill('test_data_gtp_ Furka');
    await field.press('Enter');
    await expect(dreams).toContainText('test_data_gtp_ Furka');
    await expect(dreams).not.toContainText('Gotthard');
    // delete it: gone at once, Undo brings it back
    await dreams.locator('[data-item-menu] button[aria-haspopup="menu"]').first().click();
    await page.getByRole('menuitem', { name: /^Löschen/ }).click();
    await expect(dreams.locator('[data-wuensche-row]')).toHaveCount(0);
    await page.getByRole('button', { name: /Rückgängig/ }).first().click();
    await expect(dreams).toContainText('test_data_gtp_ Furka');
    expect(await noSideways(page)).toBeLessThanOrEqual(1);
    expect(errors).toEqual([]);
  });

  test('on a laptop the three words stand side by side, on a phone the filter is one row', async ({ page, context }) => {
    const errors = await start(page, context);
    await put(page, 'items', { id: 'g1', name: 'test_data_gtp_ Lenkertasche', ownership: 'wishlist' });
    await page.setViewportSize({ width: 1440, height: 800 });
    await page.goto('./#/me/ideen');
    await page.reload();
    await ready(page);
    const tops = await page.locator('[data-wuensche]').evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().top)));
    expect(new Set(tops).size).toBe(1);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.reload();
    await ready(page);
    const chips = await page.locator('[data-wuensche-filter] a').evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().top)));
    expect(new Set(chips).size).toBe(1);
    expect(await noSideways(page)).toBeLessThanOrEqual(1);
    expect(errors).toEqual([]);
  });
});
