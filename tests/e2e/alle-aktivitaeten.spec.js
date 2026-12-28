// Bereich: Training, Woche und Challenge
// «Alle Aktivitäten» (Noah 23.12.2026 «1c 2a 3a 4abcd 5a», Variante A): eine Tabelle von allem, was getan wurde: Strava, Uhr und Haken.
// Erfundene Daten. Der Weg: Seite öffnen, filtern, Spalten wählen, Summe, Datei, alte Adresse leitet um.
import { test, expect } from './clock.js';
import { ready } from './settle.js';
import { seedActivities, activities, day, P } from './leistung-data.js';

const tick = (id, actId, back, min, extra = {}) => ({ id, actId, day: day(-back), at: `${day(-back)}T08:00:00.000Z`, n: 1, min, ...extra });

async function open(page, context) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (r) => r.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./');
  await ready(page);
  await seedActivities(page, { acts: activities().slice(0, 8) });
  await page.evaluate(
    (rows) =>
      new Promise((ok, bad) => {
        const r = indexedDB.open('pack-generator');
        r.onsuccess = () => {
          const tx = r.result.transaction(['flowLog'], 'readwrite');
          for (const x of rows) tx.objectStore('flowLog').put(x);
          tx.oncomplete = () => (r.result.close(), ok());
          tx.onerror = () => bad(tx.error);
        };
      }),
    [tick('test_alle_med1', 'meditation', 2, 20, { note: `${P}ruhig` }), tick('test_alle_ten1', 'tennis', 4, 60, { note: `${P}Rückhand lief gut` })],
  );
  await page.goto('./#/flow/alle');
  await page.reload();
  await ready(page);
  return errors;
}

test('Alle Aktivitaeten: Tabelle, Filter, Summe, Spalten und Datei', async ({ page, context }, info) => {
  const errors = await open(page, context);
  await expect(page.getByRole('heading', { level: 1, name: 'Alle Aktivitäten' })).toBeVisible();
  const rows = page.locator('[data-section="activities"] a[data-activity]');
  await expect(rows.first()).toBeVisible();
  const total = await rows.count();
  expect(total).toBeGreaterThanOrEqual(8);
  await expect(page.locator('[data-fetch-state]')).toBeVisible();
  // every row has the ⋯ of the app («Nicht gemacht»)
  await expect(page.locator('[data-activity-menu]')).toHaveCount(total);
  await expect(page.locator('[data-sum]')).toContainText('Alles');

  // a chip per sport, the quiet ones apart; the sum follows the choice
  await page.locator('[data-chip-ruhe]').click();
  await expect(rows).toHaveCount(1);
  await expect(page.locator('[data-sum]')).toContainText('In deiner Auswahl');
  await expect(page.locator('[data-sum]')).toContainText('20 min');
  await page.locator('[data-chip-ruhe]').click();
  await expect(rows).toHaveCount(total);

  // the search finds the note too
  await page.locator('[data-find]').fill('Rückhand');
  await expect(rows).toHaveCount(1);
  await page.locator('[data-find]').fill('');
  await expect(rows).toHaveCount(total);

  // choose columns: one more, saved
  const heads = info.project.name === 'phone' ? 0 : await page.locator('[data-table] thead th').count();
  await page.locator('[data-spalten-open]').click();
  const sheet = page.locator('[data-spalten-sheet]');
  await expect(sheet).toBeVisible();
  await sheet.locator('[data-spalte="kcal"]').click();
  await sheet.getByRole('button', { name: 'Fertig' }).click();
  await expect(sheet).toBeHidden();
  if (info.project.name !== 'phone') await expect(page.locator('[data-table] thead th')).toHaveCount(heads + 1);

  // the file
  const dl = page.waitForEvent('download');
  await page.locator('[data-csv]').click();
  expect((await dl).suggestedFilename()).toMatch(/\.csv$/);
  expect(errors).toEqual([]);
});

// B-06 (better-interface 28.12.2026): the search field of the table bar shows a focus frame (the bar is shared with the meditation log).
test('Alle Aktivitaeten: das Suchfeld zeigt einen Fokusrahmen', async ({ page, context }) => {
  const errors = await open(page, context);
  const field = page.locator('[data-find]');
  await expect(field).toBeVisible();
  const frame = () => page.locator('label.find').evaluate((el) => {
    const c = getComputedStyle(el);
    return { style: c.outlineStyle, width: parseFloat(c.outlineWidth) };
  });
  expect((await frame()).style).toBe('none');
  await field.focus();
  const on = await frame();
  expect(on.style).not.toBe('none');
  expect(on.width).toBeGreaterThan(0);
  expect(errors).toEqual([]);
});

test('Alle Aktivitaeten: die alte Adresse der Liste fuehrt hierher', async ({ page, context }) => {
  const errors = await open(page, context);
  await page.goto('./#/flow/training?view=list');
  await expect(page).toHaveURL(/#\/flow\/alle/);
  await expect(page.getByRole('heading', { level: 1, name: 'Alle Aktivitäten' })).toBeVisible();
  expect(errors).toEqual([]);
});
