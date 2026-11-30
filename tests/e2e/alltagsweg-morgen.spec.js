// Alltagsweg 1 «Morgen» (Noah «1-8» 26.11.2026, Plan «Tests auf den neuen App-Stand bringen», Schritt 2, docs/tests.md, Etage 1).
// Bereich: Ganze App
// Ein Weg, wie Noah ihn am Morgen geht, von Anfang bis Ende und über drei Orte: Heute öffnen, sehen, was zählt, eine Einheit
// abhaken (mit Rückgängig), über Plan zu Mein Tag gehen, den Tag sehen, und zurück auf Heute: der Haken steht noch.
// Der Test prüft Aussagen, die Noah unterschreiben würde, nicht Wortlaut und Lage: der Weg gelingt ohne Sackgasse, jede Seite sagt
// in ihrem Titel, wo man ist, nichts schiebt die Seite zur Seite, die Browser-Konsole bleibt leer.
// Nur erfundene Daten; der Browser läuft in Europe/Zurich, die Uhr steht auf Freitag 9. Oktober 2026, 07:52.
import { test, expect } from '@playwright/test';
import DE from '../../src/lib/i18n/de/index.js';
import { flowSeeded, putWall } from './wall-fixture.js';

const T = (en, vars) => {
  const s = DE[en] ?? en.replace(/\|[a-z]+$/, '');
  return vars ? s.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : s;
};
const DAY = '2026-10-09';
const D0 = `${DAY}T07:52:00+02:00`;
const ITEMS = [
  { id: 'wg1', kind: 'date', title: 'Zahnarzt', day: DAY, time: '12:00', mins: 45 },
  { id: 'wg2', kind: 'todo', title: 'Garage anrufen', day: DAY, time: '' },
];

const press = (loc, info) => (info.project.name === 'phone' ? loc.tap() : loc.click());

/** Schreibt Zeilen in die Tabellen der geöffneten App (wie ein Mensch, der Einträge angelegt hat). */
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

/** Die Seite schiebt nicht zur Seite. */
const fits = async (page, where) => {
  const width = page.viewportSize().width;
  const sw = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(sw, `${where}: Seite ${sw} px breit, Fenster ${width} px`).toBeLessThanOrEqual(width);
};

/** Ein sichtbarer Link zu einer Adresse (am Handy in der Leiste, am Computer in der Seitenleiste). */
const link = (page, hash) => page.locator(`a[href="${hash}"]:visible`).first();

test('Weg Morgen: Heute, tick one session, look at Mein Tag, back to Heute', async ({ page, context }, info) => {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.install({ time: new Date(D0) });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));

  // 1. Heute öffnen: man sieht, wo man ist, und die Einheiten zum Abhaken stehen vorne.
  await page.goto('./#/');
  await flowSeeded(page);
  await putWall(page);
  await put(page, { settings: [{ key: 'week.items', value: ITEMS }] });
  await page.reload();
  const push = page.locator('[data-section="flow"] [data-act="pushups"]');
  await expect(push, 'eine Einheit steht auf Heute zum Abhaken bereit').toBeVisible();
  await expect(push).toHaveAttribute('aria-pressed', 'false');
  await fits(page, 'Heute');

  // 2. Abhaken: ein Tipp, eine Meldung sagt, was geschah, und «Rückgängig» ist da.
  await press(push, info);
  await expect(push).toHaveAttribute('aria-pressed', 'true');
  const toast = page.locator('.ftoast');
  await expect(toast).toContainText('Liegestütze');
  await expect(toast.getByRole('button', { name: T('Undo') })).toBeVisible();

  // 3. Von Heute zu Mein Tag: über Plan, wie ein Mensch es tut (kein Eintippen der Adresse).
  await press(link(page, '#/week'), info);
  await expect(page.locator('h1')).toBeVisible();
  await fits(page, 'Plan');
  await press(link(page, '#/day'), info);
  await expect(page.locator('h1')).toHaveText(T('My day'));

  // 4. Mein Tag zeigt den heutigen Tag: der Termin mit Zeit steht in der Zeitleiste, die Aufgabe ohne Zeit darüber.
  await expect(page.locator('[data-entry="wg1"]')).toContainText('Zahnarzt');
  await expect(page.locator('[data-entry="wg1"]')).toContainText('12:00');
  await expect(page.locator('.untimed')).toContainText('Garage anrufen');
  await fits(page, 'Mein Tag');

  // 5. Zurück auf Heute (Zurück-Taste des Browsers genügt nicht als Weg: der Link in der Navigation muss da sein).
  await press(link(page, '#/'), info);
  await expect(page.locator('[data-section="flow"] [data-act="pushups"]'), 'der Haken von vorhin steht noch').toHaveAttribute('aria-pressed', 'true');

  expect(errors, 'keine Fehler in der Browser-Konsole').toEqual([]);
});
