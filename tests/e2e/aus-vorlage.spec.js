// Bereich: Touren
// «Aus Vorlage» (Noah «Ja, so umsetzen» 19.12.2026, Packvorlagen auffindbar): die Tour sagt, aus welcher Vorlage sie kommt,
// und eigene Änderungen gehen mit einem Tipp in die Vorlage zurück. Erfundene Daten (test_data_gtp_), Deutsch.
import { test, expect } from '@playwright/test';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import DE from '../../src/lib/i18n/de/index.js';
import { importAndSettle } from './settle.js';

const FIX = fileURLToPath(new URL('../fixtures/gesamttest/test_data_gtp_daten.json', import.meta.url));
const T = (en, vars) => {
  const text = DE[en] ?? en.replace(/\|[a-z]+$/, '');
  return vars ? text.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : text;
};
const PLANNED = 'test_data_gtp_trip27'; // still planned (14. October)
const TPL = 'tpl-gtp-06';
const table = (page, name) =>
  page.evaluate((n) => new Promise((ok) => {
    const r = indexedDB.open('pack-generator');
    r.onsuccess = () => {
      const q = r.result.transaction(n).objectStore(n).getAll();
      q.onsuccess = () => { r.result.close(); ok(q.result); };
    };
  }), name);

test('Tour aus Vorlage: Kachel fuehrt zur Vorlage, 2 eigene Aenderungen gehen mit einem Tipp in die Vorlage', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  // the planned trip comes from a template that has its list without the last two items
  const data = JSON.parse(readFileSync(FIX, 'utf8'));
  const trip = data.tables.trips.find((x) => x.id === PLANNED);
  trip.templateId = TPL;
  const own = trip.entries.filter((e) => !e.src);
  const tpls = data.tables.settings.find((s) => s.key === 'templates').value;
  const tpl = tpls.find((x) => x.id === TPL);
  tpl.entries = own.slice(0, -2).map(({ itemId, slot, qty }) => ({ itemId, slot, qty }));
  const file = info.outputPath('aus-vorlage.json');
  writeFileSync(file, JSON.stringify(data));

  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.setFixedTime(new Date('2026-10-12T10:00:00+02:00'));
  await page.goto('./');
  await importAndSettle(page, file);
  await page.evaluate((x) => localStorage.setItem('pack.currentTrip', x), PLANNED);
  await page.goto('./#/pack');
  await page.reload();

  const cell = page.locator(`[data-tpl-from="${TPL}"]`);
  await expect(cell).toContainText(T('From template'));
  await expect(cell).toContainText(tpl.name);
  await expect(cell).toHaveAttribute('href', `#/pack/templates/${TPL}`);

  const sync = page.locator('[data-tpl-sync]');
  await expect(sync).toContainText(T('{n} changes against «{name}»', { n: 2, name: tpl.name }));
  await sync.click();
  const dlg = page.locator('dialog[open]');
  await expect(dlg).toBeVisible();
  await dlg.getByRole('button', { name: T('Update|template'), exact: true }).click();
  await expect(sync).toHaveCount(0);
  const saved = (await table(page, 'settings')).find((s) => s.key === 'templates').value.find((x) => x.id === TPL);
  const ids = new Set(templateIds(saved));
  for (const e of own) expect(ids.has(e.itemId)).toBe(true);

  await cell.click();
  await expect(page).toHaveURL(new RegExp(`#/pack/templates/${TPL}$`));
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});

const templateIds = (tpl) => [...(tpl.entries ?? []), ...(tpl.extras ?? [])].map((e) => e.itemId);
