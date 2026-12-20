// Bereich: Kochen und Alltag
// «Hören» › Übungen: Ruhe-Klänge und eigene Atemübung (Noah 20.12.2026 «5a»). Ein Klang spielt endlos im Player (ohne Leiste und Sprünge,
// mit Timer aus den Chips) und läuft unter einer Atemübung weiter; eine eigene Atemübung wird gebaut, geändert, kopiert und gelöscht
// (mit Rückgängig). Die Klangdateien vom Internet Archive werden nachgebildet (stille Dateien), nichts geht ins Netz.
import { test, expect } from './clock.js';
import { start } from './gesamttest/lib.js';
import { settle } from './settle.js';

function silence(seconds) {
  const rate = 8000;
  const n = rate * seconds;
  const b = Buffer.alloc(44 + n, 128);
  b.write('RIFF', 0);
  b.writeUInt32LE(36 + n, 4);
  b.write('WAVEfmt ', 8);
  b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20);
  b.writeUInt16LE(1, 22);
  b.writeUInt32LE(rate, 24);
  b.writeUInt32LE(rate, 28);
  b.writeUInt16LE(1, 32);
  b.writeUInt16LE(8, 34);
  b.write('data', 36);
  b.writeUInt32LE(n, 40);
  return b;
}
const WAV = silence(90);
const cors = { 'access-control-allow-origin': '*', 'accept-ranges': 'bytes' };
// a sound file with range answers (206), so a jump holds
const sound = (route) => {
  const m = /bytes=(\d+)-(\d*)/.exec(route.request().headers().range ?? '');
  if (!m) return route.fulfill({ status: 200, contentType: 'audio/wav', headers: cors, body: WAV });
  const a = Number(m[1]);
  const b = m[2] ? Number(m[2]) : WAV.length - 1;
  return route.fulfill({ status: 206, contentType: 'audio/wav', headers: { ...cors, 'content-range': `bytes ${a}-${b}/${WAV.length}` }, body: WAV.subarray(a, b + 1) });
};

test.describe('Hoeren Ruhe-Klaenge und eigene Atemuebung', () => {
  let page;
  let context;
  test.beforeEach(async ({ browser }, info) => {
    context = await browser.newContext({ viewport: { width: 1440, height: 800 }, timezoneId: 'Europe/Zurich', serviceWorkers: 'block', baseURL: info.project.use.baseURL, permissions: [] });
    page = await context.newPage();
    await start(page, context, info, { lang: 'de' });
    await context.route(/itunes\.apple\.com\/(search|lookup)/, (route) => route.fulfill({ headers: cors, json: { resultCount: 0, results: [] } }));
    await context.route(/archive\.org\/download\//, sound);
    await settle(page);
  });
  test.afterEach(async () => {
    await context.close();
  });

  test('Klang spielt endlos mit Timer aus den Chips und laeuft unter einer Atemuebung weiter', async () => {
    await page.goto('./#/hoeren?tab=uebungen');
    const card = page.locator('[data-ruhe-klaenge]');
    await expect(card.locator('[data-klang]')).toHaveCount(3);
    await expect(card.getByRole('radio', { name: '30 min' })).toHaveAttribute('aria-checked', 'true');
    const rain = card.locator('[data-klang="regen"] [data-klang-start]');
    await rain.click();
    const player = page.locator('[data-podcast-player]');
    await expect(player).toContainText('Regen auf dem Zelt');
    await expect(player.locator('[data-podcast-loop]')).toHaveText('Läuft endlos und wird am Ende leise');
    await expect(player.locator('[data-podcast-seek]')).toHaveCount(0);
    await expect(player.locator('[data-podcast-back]')).toHaveCount(0);
    await expect(player.locator('[data-podcast-rate]')).toHaveCount(0);
    await expect(rain).toHaveAttribute('aria-pressed', 'true');
    await expect(player.locator('[data-podcast-sleep] option[value="on"]')).toHaveText('Timer: 30 Min.');
    // a chip changes the timer of the sound that plays and stays for next time
    await card.getByRole('radio', { name: '60 min' }).click();
    await expect(player.locator('[data-podcast-sleep] option[value="on"]')).toHaveText('Timer: 60 Min.');
    await card.getByRole('radio', { name: 'Bis ich stoppe' }).click();
    await expect(player.locator('[data-podcast-loop]')).toHaveText('Läuft endlos, bis du stoppst');
    // a breathing exercise does not stop the sound
    await page.locator('[data-uebung="box"] [data-uebung-start]').click();
    await expect(page.locator('[data-uebung-run="box"]')).toBeVisible();
    await expect(rain).toHaveAttribute('aria-pressed', 'true');
    await page.locator('[data-uebung-stop]').click();
    // pause from the card
    await rain.click();
    await expect(rain).toHaveAttribute('aria-pressed', 'false');
    await page.reload();
    await expect(page.locator('[data-ruhe-klaenge]').getByRole('radio', { name: 'Bis ich stoppe' })).toHaveAttribute('aria-checked', 'true');
  });

  test('eigene Atemuebung bauen, aendern, kopieren, loeschen mit Rueckgaengig', async () => {
    await page.goto('./#/hoeren?tab=uebungen');
    const breath = page.locator('[data-uebungen-kind="breath"]');
    await breath.locator('[data-atem-build]').click();
    const form = page.locator('[data-atem-bauen]');
    // without a name nothing is saved
    await form.locator('[data-atem-save]').click();
    await expect(form.getByRole('alert')).toContainText('Gib ihr einen Namen');
    await form.locator('[data-atem-name]').fill('Vor dem Rennen');
    await form.locator('[data-atem-phase="in"]').getByRole('button', { name: /mehr/ }).click();
    await form.locator('[data-atem-phase="out"]').getByRole('button', { name: /mehr/ }).click();
    for (let i = 0; i < 2; i++) await form.locator('[data-atem-phase="hold1"]').getByRole('button', { name: /weniger/ }).click();
    await expect(form.locator('[data-atem-phase="hold1"]').getByRole('button', { name: /weniger/ })).toBeDisabled();
    await form.getByRole('radio', { name: '3 min' }).click();
    await expect(form.locator('[data-atem-sum]')).toHaveText('Eine Runde dauert 12 Sek, das gibt etwa 15 in 3 min.');
    await form.locator('[data-atem-save]').click();
    await expect(form).toHaveCount(0);
    const own = breath.locator('[data-uebung^="eigen-"]');
    await expect(own).toHaveCount(1);
    await expect(own).toContainText('Vor dem Rennen');
    await expect(own).toContainText('5 · 0 · 7 · 0 · 3 min');
    await expect(page.locator('.rstack')).toContainText('«Vor dem Rennen» steht jetzt in der Liste «Atmen».');
    // it runs like the others
    await own.locator('[data-uebung-start]').click();
    const id = await own.getAttribute('data-uebung');
    await expect(page.locator(`[data-uebung-run="${id}"] [data-uebung-say]`)).toContainText('Setz dich bequem hin');
    await expect(page.locator(`[data-uebung-run="${id}"]`)).toContainText('Vor dem Rennen');
    await page.locator('[data-uebung-stop]').click();
    // ⋯ › Ändern: the same form, filled in
    await own.locator('button.dots').click();
    await page.getByRole('menuitem', { name: /Ändern/ }).click();
    await expect(form.locator('[data-atem-name]')).toHaveValue('Vor dem Rennen');
    await form.locator('[data-atem-name]').fill('Vor dem Start');
    await form.locator('[data-atem-save]').click();
    await expect(own).toContainText('Vor dem Start');
    await expect(own).toHaveCount(1);
    // ⋯ › Kopieren
    await own.locator('button.dots').click();
    await page.getByRole('menuitem', { name: /Kopieren/ }).click();
    await expect(own).toHaveCount(2);
    await expect(own.nth(1)).toContainText('Vor dem Start (Kopie)');
    // ⋯ › Löschen, then Undo of this very note
    await own.nth(1).locator('button.dots').click();
    await page.getByRole('menuitem', { name: /Löschen/ }).click();
    await expect(own).toHaveCount(1);
    await page.locator('.rstack > div', { hasText: '«Vor dem Start (Kopie)» gelöscht.' }).getByRole('button', { name: 'Rückgängig', exact: true }).click();
    await expect(own).toHaveCount(2);
    // kept with the settings of Hören
    await page.reload();
    await expect(page.locator('[data-uebungen-kind="breath"] [data-uebung^="eigen-"]')).toHaveCount(2);
  });
});
