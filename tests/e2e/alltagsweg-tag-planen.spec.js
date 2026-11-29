// Alltagsweg 2 «Tag planen» (Noah «1-8» 26.11.2026, Plan «Tests auf den neuen App-Stand bringen», Schritt 2, docs/tests.md, Etage 1).
// Bereich: Ganze App
// Der Weg durch «Mein Tag», wie Noah ihn geht: den Tag ansehen, einen eigenen Eintrag anlegen, «Tag planen» vorschlagen lassen und
// übernehmen, es mit «Rückgängig» zurücknehmen, auf einen anderen Tag wechseln und von dort zurück auf heute.
// Jeder Schritt hat «Rückgängig» oder einen Weg zurück; nichts bleibt stecken. Geprüft werden Aussagen («der Eintrag steht in der
// Zeitleiste», «ein leerer Tag sagt, warum er leer ist und wo man plant»), nicht Lage und Wortlaut im Einzelnen.
// Nur erfundene Daten; der Browser läuft in Europe/Zurich, die Uhr steht auf Dienstag 13. Oktober 2026, 09:00.
import { test, expect } from '@playwright/test';
import DE from '../../src/lib/i18n/de/index.js';

const T = (en) => DE[en] ?? en.replace(/\|[a-z]+$/, '');
const TODAY = '2026-10-13';
const D0 = `${TODAY}T09:00:00+02:00`;
const addDays = (day, n) => {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
const ITEMS = [
  { id: 'tp1', kind: 'date', title: 'Zahnarzt', day: TODAY, time: '12:00', mins: 45 },
  { id: 'tp2', kind: 'todo', title: 'Garage anrufen', day: TODAY, time: '' },
  { id: 'tp3', kind: 'date', title: 'Abendessen', day: addDays(TODAY, 1), time: '19:00', mins: 90 },
];

const put = (page, rows) =>
  page.evaluate(async (rows) => {
    const db = await new Promise((res, rej) => {
      const r = indexedDB.open('pack-generator');
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
    await new Promise((res, rej) => {
      const tx = db.transaction(Object.keys(rows), 'readwrite');
      for (const [t, list] of Object.entries(rows)) for (const x of list) tx.objectStore(t).put(x);
      tx.oncomplete = res;
      tx.onerror = () => rej(tx.error);
    });
    db.close();
  }, rows);

const fits = async (page, where) => {
  const width = page.viewportSize().width;
  const sw = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(sw, `${where}: Seite ${sw} px breit, Fenster ${width} px`).toBeLessThanOrEqual(width);
};

test('Weg Tag planen: look, add an entry, plan the day, undo, another day, back to today', async ({ page, context }) => {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.install({ time: new Date(D0) });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));

  // 1. Mein Tag öffnen: der Titel sagt, wo man ist; Termin mit Zeit in der Zeitleiste, Aufgabe ohne Zeit darüber.
  await page.goto('./#/day');
  await page.waitForSelector('h1');
  await put(page, { settings: [{ key: 'week.items', value: ITEMS }] });
  await page.reload();
  await expect(page.locator('h1')).toHaveText(T('My day'));
  await expect(page.locator('.line')).toContainText(T('Today|day'));
  await expect(page.locator('[data-entry="tp1"]')).toContainText('12:00');
  await expect(page.locator('.untimed')).toContainText('Garage anrufen');
  await fits(page, 'Mein Tag');

  // 2. Einen eigenen Eintrag anlegen: er steht danach in der Zeitleiste, mit seiner Zeit.
  await page.locator('[data-add-entry]').click();
  const sheet = page.locator('[data-entry-sheet]');
  await expect(sheet).toBeVisible();
  await sheet.locator('#es-title').fill('Bibliothek');
  await sheet.locator('#es-time').fill('14:00');
  await sheet.locator('#es-mins').fill('60');
  await sheet.getByRole('button', { name: T('Save') }).click();
  await expect(sheet).toBeHidden();
  await expect(page.locator('.tl')).toContainText('Bibliothek');
  await expect(page.locator('.tl')).toContainText('14:00–15:00');

  // 3. «Tag planen» schlägt für die Aufgabe ohne Zeit eine Zeit vor; mit «Übernehmen» steht sie in der Zeitleiste.
  await page.locator('[data-plan-open]').click();
  const plan = page.locator('[data-plan-sheet]');
  await expect(plan).toContainText(T('Plan my day'));
  await expect(plan.locator('[data-plan-pick="tp2"]')).toBeChecked();
  await plan.locator('[data-plan-apply]').click();
  await expect(page.locator('.tl [data-entry="tp2"]')).toContainText('Garage anrufen');
  await expect(page.locator('.untimed')).toHaveCount(0);

  // 4. «Rückgängig» nimmt das Planen zurück: die Aufgabe hat wieder keine Zeit, der eigene Eintrag bleibt.
  await page.getByRole('button', { name: T('Undo') }).first().click();
  await expect(page.locator('.untimed')).toContainText('Garage anrufen');
  await expect(page.locator('.tl')).toContainText('Bibliothek');

  // 5. Ein anderer Tag über den Wochentag-Chip: dort steht der Termin von morgen, nicht die von heute.
  await page.locator(`a.chip[href="#/day/${addDays(TODAY, 1)}"]`).click();
  await expect(page.locator('[data-entry="tp3"]')).toContainText('Abendessen');
  await expect(page.locator('[data-entry="tp1"]')).toHaveCount(0);
  await expect(page.locator('.line')).toContainText(T('Tomorrow|day'));

  // 6. Ein leerer Tag sagt, warum er leer ist, und führt zum Planen (Sackgasse ausgeschlossen).
  await page.goto(`./#/day/${addDays(TODAY, 3)}`);
  await expect(page.getByText(T('Nothing planned on this day'))).toBeVisible();
  await expect(page.getByRole('link', { name: T('Open Woche') })).toBeVisible();
  await fits(page, 'leerer Tag');

  // 7. Zurück auf heute: der eigene Eintrag ist gespeichert und überlebt das Neuladen.
  await page.locator('.today-link').click();
  await expect(page.locator('[data-entry="tp1"]')).toBeVisible();
  await page.reload();
  await expect(page.locator('.tl')).toContainText('Bibliothek');
  await expect(page.locator('[data-entry="tp1"]')).toBeVisible();

  expect(errors, 'keine Fehler in der Browser-Konsole').toEqual([]);
});
