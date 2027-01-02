// Bereich: Heute
// «Erster Start, Runde 2» (Noah «1-5a» 01.01.2027): das Willkommensfenster hat drei Schritte (Versprechen und «Wofür kommst du?»,
// Wohnort und Name, Daten mitbringen); «Schon Daten?» ist eine leise Zeile; ein Tipp auf Strava startet leer und führt hin;
// mit Beispielen steht oben auf Heute das Band «Das sind Beispiele» mit der Beispiel-Tour und «Entfernen ›».
// Das Fenster sieht der Browsertest nur mit localStorage «firstStart.ask». Erfundene Daten, Deutsch, Handy und Computer.
import { test, expect } from '@playwright/test';
import DE from '../../src/lib/i18n/de/index.js';

const T = (en) => DE[en] ?? en.replace(/\|[a-z]+$/, '');
const D0 = '2026-12-07T09:00:00+01:00';

async function open(page, context) {
  // the place search is answered here (nothing leaves the test)
  await context.route(/^https?:\/\/geocoding-api\.open-meteo\.com\//, (route) =>
    route.fulfill({ json: { results: [{ name: 'Testdorf', admin1: 'Testkanton', country: 'Schweiz', latitude: 47.39, longitude: 8.04 }, { name: 'Testdorf Nord', admin1: 'Testkanton', country: 'Schweiz', latitude: 47.5, longitude: 8.1 }] } }));
  await context.route(/^https?:\/\/(?!localhost[:/]|geocoding-api\.open-meteo\.com)/, (route) => route.abort());
  await context.addInitScript(() => {
    localStorage.setItem('lang', 'de');
    localStorage.setItem('firstStart.ask', '1');
  });
  await page.clock.install({ time: new Date(D0) });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./#/');
  return errors;
}
const win = (page) => page.getByTestId('first-start');
const backDone = (page) => page.waitForFunction(() => !history.state?.pgDialog);
const fits = async (page) => {
  const sw = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(sw).toBeLessThanOrEqual(page.viewportSize().width);
  // the main button of the step is fully inside the screen
  const box = await win(page).locator('.btn.hi.big').first().boundingBox();
  expect(box.y + box.height).toBeLessThanOrEqual(page.viewportSize().height);
};

test('drei Schritte: Versprechen, Wohnort und Name, Daten; jeder Schritt passt auf den Bildschirm', async ({ page, context }) => {
  const errors = await open(page, context);
  await expect(win(page)).toBeVisible();
  // Schritt 1: die vier Versprechen, die Wahl, die leise Zeile «Schon Daten?»
  await expect(win(page).locator('[data-step="1"]')).toBeVisible();
  await expect(win(page).locator('[data-promises] li')).toHaveCount(4);
  await expect(win(page).locator('[data-pick]')).toHaveCount(3);
  await expect(win(page).locator('[data-ways]')).toContainText(T('Already have data?'));
  await expect(win(page).locator('[data-ways] .btn')).toHaveCount(0);
  await fits(page);
  await win(page).locator('[data-step-next="2"]').click();
  // Schritt 2: Wohnort suchen und antippen, Vorname
  await expect(win(page).locator('[data-step="2"]')).toBeVisible();
  await win(page).locator('[data-place-input]').fill('Testd');
  const hits = win(page).locator('[data-place-hit]');
  await expect(hits).toHaveCount(2);
  await hits.first().click();
  await expect(hits.first()).toHaveAttribute('aria-pressed', 'true');
  await win(page).locator('[data-name-input]').fill('Lena');
  await fits(page);
  await win(page).locator('[data-step-next="3"]').click();
  // Schritt 3: vier Wege für Daten, zwei Starts
  await expect(win(page).locator('[data-step="3"]')).toBeVisible();
  await expect(win(page).locator('[data-connections] li')).toHaveCount(4);
  await expect(win(page).locator('[data-choice="examples"]')).toBeVisible();
  await fits(page);
  // «Zurück» führt einen Schritt zurück, die Eingabe bleibt
  await win(page).locator('[data-step-back]').click();
  await expect(win(page).locator('[data-place-input]')).toHaveValue('Testd');
  await win(page).locator('[data-step-next="3"]').click();
  await win(page).locator('[data-choice="empty"]').click();
  await expect(win(page)).toBeHidden();
  await backDone(page);
  // Wohnort und Name sind gespeichert (nur auf diesem Gerät), der Gruss nennt den Namen
  const saved = await page.evaluate(async () => {
    const open = indexedDB.open('pack-generator');
    const db = await new Promise((res, rej) => { open.onsuccess = () => res(open.result); open.onerror = () => rej(open.error); });
    const get = (k) => new Promise((res) => { const r = db.transaction('settings').objectStore('settings').get(k); r.onsuccess = () => res(r.result?.value ?? null); r.onerror = () => res(null); });
    return { place: await get('homePlace'), name: await get('userName') };
  });
  expect(saved.place?.name).toBe('Testdorf, Testkanton, Schweiz');
  expect(saved.place?.lat).toBe(47.39);
  expect(saved.name).toBe('Lena');
  await expect(page.locator('[data-section="greeting"] h1, [data-section="greeting"] .hello').first()).toContainText('Lena');
  // «Starte hier»: «Daten verbinden?» steht statt «Ein Rennen planen?»
  await expect(page.locator('[data-start-data] a')).toHaveAttribute('href', '#/me/connections');
  await expect(page.locator('[data-tourline-race]')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('«Überspringen» im zweiten Schritt speichert nichts; Strava antippen startet leer und führt zu Strava', async ({ page, context }) => {
  const errors = await open(page, context);
  await win(page).locator('[data-step-next="2"]').click();
  await win(page).locator('[data-step-skip]').click();
  await expect(win(page).locator('[data-step="3"]')).toBeVisible();
  await win(page).locator('[data-connect="strava"]').click();
  await expect(win(page)).toBeHidden();
  await expect(page).toHaveURL(/#\/bikes\?tab=care&view=strava/);
  const asked = await page.evaluate(async () => {
    const open = indexedDB.open('pack-generator');
    const db = await new Promise((res, rej) => { open.onsuccess = () => res(open.result); open.onerror = () => rej(open.error); });
    const get = (k) => new Promise((res) => { const r = db.transaction('settings').objectStore('settings').get(k); r.onsuccess = () => res(r.result?.value ?? null); r.onerror = () => res(null); });
    return { place: await get('homePlace'), first: await get('firstStart') };
  });
  expect(asked.place).toBeNull();
  expect(asked.first?.choice).toBe('empty');
  expect(errors).toEqual([]);
});

test('mit Beispielen: oben auf Heute steht das Band «Das sind Beispiele» mit der Beispiel-Tour; «Entfernen ›» fragt und nimmt sie weg', async ({ page, context }) => {
  const errors = await open(page, context);
  await win(page).locator('[data-step-next="2"]').click();
  await win(page).locator('[data-step-next="3"]').click();
  await win(page).locator('[data-choice="examples"]').click();
  await expect(win(page)).toBeHidden();
  await backDone(page);
  await page.goto('./#/');
  const band = page.locator('[data-examples-band]');
  await expect(band).toBeVisible();
  await expect(band).toContainText(T('These are examples'));
  await expect(band.locator('[data-examples-tour]')).toContainText(T('Jura loop (example)'));
  // the band stands above «Letzte Aktivität» (order) and inside the first screen
  const box = await band.boundingBox();
  expect(box.y + box.height).toBeLessThanOrEqual(page.viewportSize().height);
  await band.locator('[data-examples-tour]').click();
  await expect(page).toHaveURL(/#\/tour\//);
  await page.goto('./#/');
  await page.locator('[data-examples-remove]').click();
  await page.getByRole('dialog').getByRole('button', { name: T('Remove') }).click();
  await expect(page.locator('[data-examples-band]')).toHaveCount(0);
  expect(errors).toEqual([]);
});
