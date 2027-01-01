// Bereich: Velos und Pflege
// F6 (Noah «F6 a» 01.01.2027): ein ausser Dienst gestelltes Velo bleibt im Jahresrückblick des Jahres, in dem es gefahren ist,
// und fehlt bei «Verschleiss-Fotos». Erfundene Daten (tests/e2e/pf-fixture.json).
import { test, expect } from './clock.js';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { openData, settle } from './settle.js';

const P = 'test_data_gtp_';
const RAW = readFileSync(fileURLToPath(new URL('./pf-fixture.json', import.meta.url)), 'utf8');
const today = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' });

function fixtureFile(info) {
  const fix = JSON.parse(RAW.replace(/"@([+-]\d+)"/g, (m) => `"${today()}"`));
  const gravel = fix.tables.bikes.find((b) => b.id === `${P}gravel`);
  gravel.archived = true;
  gravel.retired = { at: today(), reason: 'broken', note: '' };
  const ride = (n, km) => ({ id: `${P}ausser-${n}`, bikeId: gravel.id, date: today(), km, kind: 'ride', source: 'hand', state: 'counted', sure: 'user', at: `${today()}T08:00:00Z` });
  fix.tables.kmBook = [...(fix.tables.kmBook ?? []), ride(1, 30), ride(2, 14)];
  const path = info.outputPath('ausser-dienst-fixture.json');
  writeFileSync(path, JSON.stringify(fix));
  return path;
}

test('a retired bike stays in the year review with its km and is not in the wear photos', async ({ page, context }, info) => {
  const file = fixtureFile(info);
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./');
  const data = await openData(page);
  await data.getByLabel('Backup importieren').setInputFiles(file);
  await data.getByRole('button', { name: 'Alle Daten ersetzen' }).press('Enter');
  await settle(page);
  await expect(data.getByText(/importiert.*alle Daten ersetzt/i)).toBeVisible();
  await page.goto(`./#/bikes?tab=care&view=year&bike=${P}spark`);
  await expect(page.locator(`[data-year-bike="${P}gravel"]`)).toBeVisible();
  await expect(page.locator(`[data-year-bike="${P}gravel"]`)).toContainText('ausser Dienst');
  await expect(page.locator(`[data-year-bike="${P}gravel"] [data-year-km]`)).toHaveText('44');
  await expect(page.locator('[data-year-retired]')).toContainText('44 km');
  await page.goto(`./#/bikes?tab=care&view=photos&bike=${P}spark`);
  await expect(page.getByText('Verschleiss-Fotos').first()).toBeVisible();
  await expect(page.locator('body')).not.toContainText('Gravel Grinder');
});
