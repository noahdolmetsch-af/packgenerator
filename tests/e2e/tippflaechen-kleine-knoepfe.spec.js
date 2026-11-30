// Bereich: Aussehen und Bedienung
// Handy: kleine Knöpfe («Problem erfassen», «Bausteine», «Auswählen») haben 44 px Tippfläche (Noah, Abnahme im Herbst 2026, früher ein Fall in «abnahme045»). Erfundener Stand pf-fixture.json (test_data_gtp_), nichts verlässt den Vorschau-Server.
import { test, expect } from './clock.js';
import { T, load, tapArea } from './pf-laden.js';

test('3. touch: small buttons have 44 px tap areas', async ({ page, context }, info) => {
  test.skip(info.project.name !== 'phone', 'touch only');
  await load(page, context, info);
  await page.reload();
  const problem = page.getByRole('button', { name: T('Log a problem') }).first();
  await expect(problem).toBeVisible();
  expect((await tapArea(problem)).h).toBeGreaterThanOrEqual(44);
  await page.goto('./#/gear');
  await page.reload();
  // v0.102.0 Design-Refresh P3: «Building blocks →» moved into the ••• of the toolbar; that button is checked
  const blocks = page.locator('details.gmore:not(.vmenu) > summary');
  expect((await tapArea(blocks)).h).toBeGreaterThanOrEqual(44);
  const select = page.getByRole('button', { name: T('Select'), exact: true }).first();
  expect((await tapArea(select)).h).toBeGreaterThanOrEqual(44);
});
