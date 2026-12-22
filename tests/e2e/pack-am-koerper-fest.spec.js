// Bereich: Packen
// «Am Körper» bei einer schon gefahrenen (festen) Tour: die Teile werden nur gelesen, es gibt kein «Tauschen» und kein
// «Weglassen» mit einer Meldung, die nichts ändert (Noah 18.12.2026: «wenn ich Dinge weglasse, bleiben sie trotzdem sichtbar»).
// Bei einer geplanten Tour lässt «Weglassen» das Teil von der Liste verschwinden. Erfundene Daten (v0520-fixture.js).
import { test, expect } from './clock.js';
import { writeFileSync, mkdirSync } from 'node:fs';
import { tauschData, P, TRIP } from './v0520-fixture.js';
import { openData, settle } from './settle.js';

async function start(page, context, info, { past }) {
  mkdirSync(info.project.outputDir, { recursive: true });
  const file = `${info.project.outputDir}/am-koerper-fest-${info.testId}.json`;
  const data = tauschData();
  if (past) Object.assign(data.tables.trips.find((x) => x.id === TRIP), { startDate: '2026-11-01', finished: '2026-11-01' }); // ridden: ended in the app (a date that passed alone asks first, Noah 21.12.2026)
  writeFileSync(file, JSON.stringify(data));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./');
  const d = await openData(page);
  await d.getByLabel('Backup importieren').setInputFiles(file);
  await d.getByRole('button', { name: 'Alle Daten ersetzen' }).press('Enter');
  await settle(page);
  await page.goto(`./#/pack?abend=${encodeURIComponent(TRIP)}`);
  await expect(page.locator('.worn-card')).toBeVisible();
}

const onTrip = (page) =>
  page.evaluate((id) => new Promise((ok) => {
    const r = indexedDB.open('pack-generator');
    r.onsuccess = () => {
      const q = r.result.transaction('trips').objectStore('trips').get(id);
      q.onsuccess = () => { r.result.close(); ok(q.result.entries.map((e) => e.itemId)); };
    };
  }), TRIP);

test('geplante Tour: Weglassen nimmt das Teil von der Liste', async ({ page, context }, info) => {
  await start(page, context, info, { past: false });
  const card = page.locator('.worn-card');
  const piece = `${P}Trikot kurzarm grau`;
  await card.getByRole('button', { name: `${piece} tauschen` }).click();
  await page.locator('dialog.swap-sheet').getByRole('button', { name: 'Weglassen' }).click();
  await expect(page.locator('.onion-toast')).toContainText('weggelassen');
  await expect(card.locator('.nm', { hasText: piece })).toHaveCount(0);
  expect(await onTrip(page)).not.toContain(`${P}T03`);
});

test('gefahrene Tour: Teile nur lesen, mit Wieder oeffnen', async ({ page, context }, info) => {
  await start(page, context, info, { past: true });
  const card = page.locator('.worn-card');
  await expect(card.locator('.nm', { hasText: `${P}Trikot kurzarm grau` })).toBeVisible();
  await expect(card.getByRole('button', { name: /tauschen/ })).toHaveCount(0);
  await expect(card.getByText('Tippen tauscht')).toHaveCount(0);
  await expect(card.getByRole('button', { name: 'Wieder öffnen' })).toBeVisible();
  expect(await onTrip(page)).toContain(`${P}T03`);
});
