// Bereich: Touren
// «Aufräumen» bei den Vorlagen und «Velo und Taschen» (Noah «1-5a» 19.12.2026): die App schlägt vor, ein Tipp macht
// es, «Rückgängig» holt es zurück, kein Teil geht verloren. Erfundene Daten (test_data_gtp_).
import { test, expect } from '@playwright/test';
import { readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import DE from '../../src/lib/i18n/de/index.js';
import { openData, settle } from './settle.js';

const T = (en, vars) => {
  const text = DE[en] ?? en.replace(/\|[a-z]+$/, '');
  return vars ? text.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : text;
};
// the fixture with one loose block on two items and one template with a technical name
function fixture() {
  const d = JSON.parse(readFileSync(fileURLToPath(new URL('./templates-fixture.json', import.meta.url)), 'utf8'));
  for (const it of d.tables.items) if (it.id === 'TA01' || it.id === 'TA02') it.sets = [...(it.sets ?? []), 'u-kit-handschuhe'];
  const tpls = d.tables.settings.find((r) => r.key === 'templates');
  tpls.value = tpls.value.map((x) => (x.id === 'tpl-regen' ? { ...x, name: 'regentag-pendeln-kurz' } : x));
  const file = join(tmpdir(), `vorlagen-aufraeumen-${process.pid}.json`);
  writeFileSync(file, JSON.stringify(d));
  return file;
}
async function start(page, context) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.setFixedTime(new Date('2026-10-09T10:00:00+02:00'));
  await page.goto('./');
  const data = await openData(page);
  await data.getByLabel(T('Import backup')).setInputFiles(fixture());
  await data.getByRole('button', { name: T('Replace all data') }).press('Enter');
  await settle(page);
  await expect(data.getByText(/importiert/)).toBeVisible();
  return errors;
}
const table = (page, name) =>
  page.evaluate((n) => new Promise((ok) => {
    const r = indexedDB.open('pack-generator');
    r.onsuccess = () => {
      const q = r.result.transaction(n).objectStore(n).getAll();
      q.onsuccess = () => { r.result.close(); ok(q.result); };
    };
  }), name);
const setting = async (page, key) => (await table(page, 'settings')).find((s) => s.key === key)?.value;

test('Aufraeumen: benennen, rueckgaengig, umbenennen, keine Teile weg', async ({ page, context }) => {
  const errors = await start(page, context);
  const before = (await table(page, 'items')).length;
  await page.goto('./#/pack/templates');
  // Noah «1a» 01.01.2027: the page has one closed line, the steps are in its window
  await page.locator('[data-tidy-open]').click();
  const tidy = page.locator('[data-tidy]');
  await expect(tidy).toBeVisible();
  await expect(tidy.locator('[data-tidy-row]')).toHaveCount(2);

  // a loose block gets a name, «Undo» takes it back
  const row = tidy.locator('[data-tidy-row="name:u-kit-handschuhe"]');
  await row.getByRole('textbox').fill('test_data_gtp_ Handschuhe');
  await row.getByRole('button', { name: T('Name|tidy') }).click();
  await expect(row).toHaveCount(0);
  await expect.poll(async () => (await setting(page, 'sets')).find((s) => s.key === 'u-kit-handschuhe')?.name).toBe('test_data_gtp_ Handschuhe');
  await page.locator('[data-tidy-last]').getByRole('button', { name: T('Undo') }).click(); // the window shows its own Undo (the page's toast lies behind it)
  await expect(tidy.locator('[data-tidy-row="name:u-kit-handschuhe"]')).toBeVisible();
  await expect.poll(async () => (await setting(page, 'sets')).some((s) => s.key === 'u-kit-handschuhe')).toBe(false);

  // a technical template name: the suggestion is taken with one tap
  const ren = tidy.locator('[data-tidy-row="tplname:tpl-regen"]');
  await expect(ren.getByRole('textbox')).toHaveValue('Regentag pendeln kurz');
  await ren.getByRole('button', { name: T('Rename|tidy') }).click();
  await expect(ren).toHaveCount(0);
  await expect.poll(async () => (await setting(page, 'templates')).find((x) => x.id === 'tpl-regen')?.name).toBe('Regentag pendeln kurz');

  expect((await table(page, 'items')).length).toBe(before);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});

test('Velo und Taschen: Zeile in der Vorlage, Mein Setup fuehrt hin', async ({ page, context }) => {
  const errors = await start(page, context);
  await page.goto('./#/pack/templates/tpl-jura');
  await expect(page.locator('[data-tpl-bike]')).toContainText(T('Bike and bags'));
  await page.goto('./#/bikes?tab=rig');
  const link = page.locator('[data-rig-tpl]');
  await expect(link).toHaveText(new RegExp(T('Bags in {n} templates', { n: 4 })));
  await link.click();
  await expect(page).toHaveURL(/#\/pack\/templates$/);
  expect(errors).toEqual([]);
});
