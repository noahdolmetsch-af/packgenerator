// Alltagsweg 3 «Wi gaht's?» (Noah «1-8» 26.11.2026, Plan «Tests auf den neuen App-Stand bringen», Schritt 2, docs/tests.md, Etage 1).
// Bereich: Ganze App
// Der Weg der täglichen Abfrage, wie Noah ihn geht: auf Heute steht, was wartet, «Los» öffnet das Fenster, jede Frage hat ihren Bildschirm,
// «Weiter» führt durch, «Speichern» schliesst, danach fragt Heute nicht noch einmal, und die Antworten stehen im Verlauf.
// Nie abgeschnitten (Block 1): Kopf und Fuss des Fensters liegen auch am Laptop 1440×800 ganz im Bild, der Hauptknopf ist erreichbar.
// Die Uhrzeiten (Morgen, Mittag, Abend, Nacht) spielt der Gesamttest nach (Schritt 3); hier läuft der Weg am Morgen um 09:00.
// Nur erfundene Daten (home0460-fixture.js, die Uhr steht auf Freitag 9. Oktober 2026).
import { test, expect } from './clock.js';
import { openHome, homeFixture, day } from './home0460-fixture.js';
import { QUESTIONS, ON_AT_START } from '../../src/lib/abfragen.js';
import { openRound, saveRound } from './runde-fixture.js';

const KEEP = ['erholung.akku', 'koerper.waage', 'spass.emoji'];

/** Die Daten: «Deine Abfragen» seit gestern 19:00, nur drei Fragen an. */
function data() {
  const d = homeFixture();
  const q = Object.fromEntries(QUESTIONS.filter((x) => ON_AT_START.has(x.id) && !KEEP.includes(x.id)).map((x) => [x.id, { on: false }]));
  d.tables.settings.push({ key: 'abfragen', value: { density: 'low', since: `${day(-1)}T19:00`, q, own: [] } });
  d.tables.settings.push({ key: 'datenfragen', value: { zufall: { off: true } } }); // keine Zufallsfrage: der Weg zählt die Fragen
  return d;
}

test('Weg Wi gahts: Heute says what waits, answer the round, it is saved and asked only once', async ({ page, context }, info) => {
  const T = await openHome(page, context, info, { data: data() });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const card = page.locator('[data-section="abfragen"]');

  // 1. Heute sagt, was wartet; das Fenster geht nicht von selbst auf (Noah 24.11.2026), «Los» öffnet es.
  await expect(card).toHaveJSProperty('open', false);
  if (info.project.name !== 'phone') await page.setViewportSize({ width: 1440, height: 800 }); // Noahs Laptop
  await openRound(page);
  await expect(card).toHaveJSProperty('open', true);

  // 2. Eine Frage pro Bildschirm: man weiss, wie weit man ist.
  await expect(card.locator('[data-ab-step]')).toBeVisible();

  // 3. Nie abgeschnitten: Kopf, Fuss und Knopf des Fensters liegen ganz im Bild (das Fenster gleitet erst herein: auf den Endstand warten).
  const vh = page.viewportSize().height;
  const bottom = (loc) => async () => {
    const b = await loc.boundingBox();
    return b ? Math.round(b.y + b.height) : 99999;
  };
  await expect.poll(bottom(card), { message: 'Fenster endet im Bild' }).toBeLessThanOrEqual(vh);
  await expect.poll(async () => (await card.boundingBox()).y, { message: 'Fenster beginnt im Bild' }).toBeGreaterThanOrEqual(0);
  await expect.poll(bottom(card.locator('[data-ab-next], [data-ab-save]').first()), { message: 'Hauptknopf liegt ganz im Bild' }).toBeLessThanOrEqual(vh);

  // 4. Die Akku-Frage beantworten, mit «Weiter» zur nächsten, die Waage ausfüllen und speichern.
  const akku = card.locator('[data-q="erholung.akku"]');
  await akku.getByRole('button', { name: T('okay|step'), exact: true }).click();
  await expect(akku.locator('[data-step="6"]')).toHaveAttribute('aria-pressed', 'true');
  await card.locator('[data-ab-next]').click();
  await card.locator('[data-q="koerper.waage"]').getByRole('textbox').fill('72.0');
  await saveRound(card);

  // 5. Das Fenster ist zu, und nach dem Neuladen fragt Heute nicht noch einmal.
  await expect(card).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => history.state?.pgDialog ?? null)).toBeNull();
  await page.reload();
  await expect(page.locator('[data-section="greeting"]')).toBeVisible();
  await expect(page.locator('[data-section="abfragen"]')).toHaveCount(0);

  // 6. Die Antwort steht im Verlauf (Ich › Daten › Verlauf): nichts ging verloren.
  await page.goto('./#/me/history');
  await expect(page.locator('[data-row="erholung.akku"]').first()).toContainText('6');

  expect(errors, 'keine Fehler in der Browser-Konsole').toEqual([]);
});
