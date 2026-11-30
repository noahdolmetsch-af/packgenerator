// Alltagsweg 11 «Alles selbst ändern» (Noah «1-8» 26.11.2026, Plan «Tests auf den neuen App-Stand bringen», Schritt 2, docs/tests.md, Etage 1).
// Bereich: Ganze App
// Die Regel der App (Noah 19.10.2026): was Noah sieht, kann er selbst anlegen, ändern und löschen, und jedes Löschen lässt sich zurücknehmen.
// Ein Weg über zwei Orte: in «Mein Tag» einen eigenen Eintrag anlegen, ihn ändern, ihn löschen (sofort, mit «Rückgängig»), und bei
// «Gelernt» eine Erkenntnis ändern und löschen (die App fragt erst, danach «Rückgängig»). Nichts geht verloren, nichts bleibt stecken.
// Geprüft werden Aussagen («der Eintrag ist da», «nach dem Löschen ist er weg», «mit Rückgängig ist er wieder da und überlebt das Neuladen»).
// Nur erfundene Daten; der Browser läuft in Europe/Zurich, die Uhr steht auf Freitag 9. Oktober 2026, 09:00.
import { test, expect } from '@playwright/test';
import DE from '../../src/lib/i18n/de/index.js';
import { D0, TODAY, put } from './aktiv-fixture.js';
import { ready } from './settle.js';

const T = (en, vars) => {
  const s = DE[en] ?? en.replace(/\|[a-z]+$/, '');
  return vars ? s.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : s;
};
const press = (loc, info) => (info.project.name === 'phone' ? loc.tap() : loc.click());
const RULE = 'test_data_sa_ Wasser frueh auffuellen';
const learning = { id: 'sa1', rule: RULE, action: '', topic: '', priority: 'medium', itemIds: [], source: 'test', appliesTo: ['all'], confirmed: 0, createdAt: '2026-10-01T08:00:00.000Z' };
const ITEMS = [{ id: 'sa-1', kind: 'date', title: 'Zahnarzt', day: TODAY, time: '12:00', mins: 45 }];

const rows = (page, table) =>
  page.evaluate((n) => new Promise((ok) => {
    const r = indexedDB.open('pack-generator');
    r.onsuccess = () => {
      const q = r.result.transaction(n).objectStore(n).getAll();
      q.onsuccess = () => { r.result.close(); ok(q.result); };
    };
  }), table);

test('Weg Alles selbst aendern: add, change, delete with Undo, in Mein Tag and in Gelernt', async ({ page, context }, info) => {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.install({ time: new Date(D0) });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));

  await page.goto('./#/day');
  await page.waitForSelector('h1');
  await put(page, { settings: [{ key: 'week.items', value: ITEMS }], learnings: [learning] });
  await page.reload();
  await expect(page.locator('h1')).toHaveText(T('My day'));

  // 1. Anlegen: ein eigener Eintrag steht danach in der Zeitleiste.
  await press(page.locator('[data-add-entry]'), info);
  const sheet = page.locator('[data-entry-sheet]');
  await expect(sheet).toBeVisible();
  await sheet.locator('#es-title').fill('Bibliothek');
  await sheet.locator('#es-time').fill('14:00');
  await sheet.locator('#es-mins').fill('60');
  await press(sheet.getByRole('button', { name: T('Save') }), info);
  await expect(sheet).toBeHidden();
  await expect(page.locator('.tl')).toContainText('Bibliothek');

  // 2. Ändern: ein Tipp auf den Eintrag öffnet das Fenster, die neue Zeit steht danach da.
  await press(page.locator('[data-entry="sa-1"]'), info);
  await expect(sheet.locator('#es-title')).toHaveValue('Zahnarzt');
  await sheet.locator('#es-time').fill('13:30');
  await press(sheet.getByRole('button', { name: T('Save') }), info);
  await expect(page.locator('[data-entry="sa-1"]')).toContainText('13:30');

  // 3. Löschen: der Eintrag ist weg, «Rückgängig» bringt ihn zurück, und er überlebt das Neuladen.
  await press(page.locator('[data-entry="sa-1"]'), info);
  await press(sheet.getByRole('button', { name: T('Delete') }), info);
  await expect(page.locator('[data-entry="sa-1"]')).toHaveCount(0);
  await press(page.getByRole('button', { name: T('Undo') }).first(), info);
  await expect(page.locator('[data-entry="sa-1"]')).toContainText('Zahnarzt');
  await page.reload();
  await expect(page.locator('[data-entry="sa-1"]')).toContainText('Zahnarzt');

  // 4. Gelernt: eine Erkenntnis löschen. Die App fragt erst; nach «Löschen» ist sie weg, und «Rückgängig» bringt sie zurück.
  await page.goto('./#/debrief/learnings');
  await ready(page);
  await press(page.getByRole('button', { name: T('Edit learning: {name}', { name: RULE }) }), info);
  const lsheet = page.getByTestId('learning-sheet');
  await expect(lsheet).toBeVisible();
  await press(lsheet.getByRole('button', { name: T('Delete'), exact: true }), info);
  await press(page.getByTestId('ask-delete').getByRole('button', { name: T('Delete'), exact: true }), info);
  await expect.poll(async () => (await rows(page, 'learnings')).length, 'die Erkenntnis ist gelöscht').toBe(0);
  await press(page.locator('.rtoast').getByRole('button', { name: T('Undo') }), info);
  await expect.poll(async () => (await rows(page, 'learnings')).map((l) => l.rule), 'mit Rückgängig ist sie wieder da').toEqual([RULE]);

  expect(errors, 'keine Fehler in der Browser-Konsole').toEqual([]);
});
