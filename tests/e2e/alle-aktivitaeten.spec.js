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
  await expect(page.getByRole('heading', { level: 1, name: 'Aktivitäten', exact: true })).toBeVisible(); // Noah «4b» 29.12.2026: the title is the name of the tab
  const rows = page.locator('[data-section="activities"] a[data-activity]');
  await expect(rows.first()).toBeVisible();
  const total = await rows.count();
  expect(total).toBeGreaterThanOrEqual(8);
  await expect(page.locator('[data-fetch-state]')).toBeVisible();
  // every row has the ⋯ of the app («Nicht gemacht»)
  await expect(page.locator('[data-activity-menu]')).toHaveCount(total);
  // Noah «1a» 29.12.2026: the quiet things are out of the list; the sum says it counts the movement
  await expect(page.locator('[data-sum]')).toContainText('Bewegung');

  // «Mit Ruhe» brings them in (the sum names them beside the movement), the second tap takes them out again
  await page.locator('[data-chip-ruhe]').click();
  await expect(rows).toHaveCount(total + 1);
  await expect(page.locator('[data-sum]')).toContainText('Alles');
  await expect(page.locator('[data-sum]')).toContainText('dazu 1 ruhige (20 min)');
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
  await expect(page.getByRole('heading', { level: 1, name: 'Aktivitäten', exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});

// Noah «1a» 29.12.2026: a search finds the quiet things without «Mit Ruhe»
test('Alle Aktivitaeten: die Suche findet auch Ruhiges, ohne den Chip', async ({ page, context }) => {
  const errors = await open(page, context);
  const rows = page.locator('[data-section="activities"] a[data-activity]');
  // the list is drawn a moment after the page (the count of an empty list made «total» 0 and the last line wait for 0 rows)
  await expect(rows.first()).toBeVisible();
  const total = await rows.count();
  expect(total).toBeGreaterThanOrEqual(8);
  await expect(page.locator('[data-chip-ruhe]')).toHaveAttribute('aria-pressed', 'false');
  await page.locator('[data-find]').fill('ruhig');
  await expect(rows).toHaveCount(1);
  await page.locator('[data-find]').fill('');
  await expect(rows).toHaveCount(total);
  expect(errors).toEqual([]);
});

// Noah «3a» 29.12.2026: the choice stays when a row is opened and «Back» comes to the list
test('Alle Aktivitaeten: der Filter bleibt beim Zurueckgehen', async ({ page, context }) => {
  const errors = await open(page, context);
  const rows = page.locator('[data-section="activities"] a[data-activity]');
  await page.locator('[data-find]').fill('Rückhand');
  await expect(rows).toHaveCount(1);
  await rows.first().click();
  await expect(page).not.toHaveURL(/#\/flow\/alle$/);
  await page.goBack();
  await expect(page.locator('[data-sum]')).toContainText('In deiner Auswahl');
  await expect(page.locator('[data-find]')).toHaveValue('Rückhand');
  await expect(rows).toHaveCount(1);
  expect(errors).toEqual([]);
});

// Noah «3a» 29.12.2026: a phone has no column heads, so the order is a field next to the month
test('Alle Aktivitaeten: am Handy waehlt ein Feld die Reihenfolge', async ({ page, context }, info) => {
  const errors = await open(page, context);
  const sel = page.locator('[data-sort-select]');
  if (info.project.name !== 'phone') {
    await expect(sel).toHaveCount(0);
  } else {
    const rows = page.locator('[data-section="activities"] a[data-activity]');
    await sel.selectOption('km:-1');
    const kms = await rows.evaluateAll((els) => els.map((e) => Number((/(\d+(?:[.,]\d+)?)\s*km/.exec(e.textContent) ?? [0, 0])[1].toString().replace(',', '.'))));
    expect(kms.length).toBeGreaterThan(2);
    for (let i = 1; i < kms.length; i++) expect(kms[i]).toBeLessThanOrEqual(kms[i - 1]);
  }
  expect(errors).toEqual([]);
});
