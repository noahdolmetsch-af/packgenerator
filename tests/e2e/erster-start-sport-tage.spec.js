// Bereich: Heute
// «Erster Start, Paket 3» (Noah «1a 2a 3a» 01.01.2027): im ersten Fenster kann man die Sportart waehlen (keine Pflicht), sie liegt im Eintrag
// firstStart und bestimmt das Gebiet der ersten neuen Tour; «Starte hier» hat am Ende die geschlossene Zeile «Was dich in den ersten Tagen erwartet».
// Das Fenster sieht der Browsertest nur mit localStorage «firstStart.ask». Erfundene Daten, Deutsch, Handy und Computer.
import { test, expect } from './clock.js';

async function open(page, context) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => {
    localStorage.setItem('lang', 'de');
    localStorage.setItem('firstStart.ask', '1');
  });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./#/');
  return errors;
}
const win = (page) => page.getByTestId('first-start');
const idb = (page, store, key) => page.evaluate(async ({ store, key }) => {
  const open = indexedDB.open('pack-generator');
  const db = await new Promise((res, rej) => { open.onsuccess = () => res(open.result); open.onerror = () => rej(open.error); });
  return new Promise((res) => { const r = db.transaction(store).objectStore(store).get(key); r.onsuccess = () => res(r.result?.value ?? null); r.onerror = () => res(null); });
}, { store, key });

test('das erste Fenster fragt die Sportart, keine ist vorgewaehlt, die Wahl liegt im Eintrag firstStart', async ({ page, context }) => {
  const errors = await open(page, context);
  await expect(win(page)).toBeVisible();
  const chips = win(page).locator('[data-sport]');
  await expect(chips).toHaveCount(3);
  for (const c of await chips.all()) await expect(c).toHaveAttribute('aria-pressed', 'false');
  await expect(win(page).locator('[data-sport-pick]')).toContainText('Welche Sportart zuerst?');
  // the main button stays fully on the screen
  const box = await win(page).locator('.btn.hi.big').first().boundingBox();
  expect(box.y + box.height).toBeLessThanOrEqual(page.viewportSize().height);
  await win(page).locator('[data-sport="ski"]').click();
  await expect(win(page).locator('[data-sport="ski"]')).toHaveAttribute('aria-pressed', 'true');
  await win(page).locator('[data-step-next="2"]').click();
  await win(page).locator('[data-step-next="3"]').click();
  await win(page).locator('[data-choice="empty"]').click();
  await expect(win(page)).toBeHidden();
  await expect.poll(() => idb(page, 'settings', 'firstStart')).toMatchObject({ choice: 'empty', sports: ['ski'] });
  expect(errors).toEqual([]);
});

test('ohne Wahl bleibt der Eintrag wie bisher; «Starte hier» hat die geschlossene Zeile der ersten Tage', async ({ page, context }) => {
  const errors = await open(page, context);
  await win(page).locator('[data-step-next="2"]').click();
  await win(page).locator('[data-step-next="3"]').click();
  await win(page).locator('[data-choice="empty"]').click();
  await expect(win(page)).toBeHidden();
  await expect.poll(() => idb(page, 'settings', 'firstStart')).toMatchObject({ choice: 'empty' });
  expect(await idb(page, 'settings', 'firstStart')).not.toHaveProperty('sports');
  const days = page.locator('[data-first-days]');
  await expect(days).toBeVisible();
  await expect(days.locator('li')).toHaveCount(4);
  await expect(days.locator('li').first()).toBeHidden(); // closed
  await days.locator('summary').click();
  await expect(days.locator('li').nth(1)).toContainText('Ab Tag 3');
  await expect(days.locator('li').nth(3)).toContainText('14 Tagen oder 10 Touren');
  expect(errors).toEqual([]);
});
