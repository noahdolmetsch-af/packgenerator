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
    await expect(wishes.getByRole('link', { name: 'Neuer Wunsch' })).toHaveAttribute('href', /#\/gear/);
    await expect(wishes.locator('[data-wuensche-homes]')).toContainText('Zu finden in');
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
    await expect(page).toHaveURL(/#\/me\/ideen\?zeige=dreams$/);
    const filter = page.locator('[data-wuensche-filter]');
    await expect(filter).toHaveAttribute('data-wuensche-filter', 'dreams');
    await expect(page.locator('[data-wuensche]')).toHaveCount(1);
    await expect(page.locator('[data-wuensche="dreams"]')).toContainText('test_data_gtp_ Gotthard');
    // «Alle» shows the three words again, with the same numbers
    await filter.locator('[data-zeige=""]').click();
    await expect(page.locator('[data-wuensche]')).toHaveCount(3);
    await expect(filter.locator('[data-zeige=""]')).toContainText('3');
    // the wishlist and the dreams page carry the same line
    await page.goto('./#/gear?view=wish');
    await expect(page.locator('[data-an-einem-ort="wishes"]')).toContainText('1');
    await page.goto('./#/trips/dreams');
    await expect(page.locator('[data-an-einem-ort="dreams"]')).toContainText('1');
    expect(errors).toEqual([]);
  });
});
