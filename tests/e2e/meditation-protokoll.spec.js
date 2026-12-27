// Bereich: Training, Woche und Challenge
// «Protokoll» der Meditation (Noah 23.12.2026 «1c 2b 3a»): Meditation › Sitzungen › Protokoll shows every finished meditation as a row of the table of «Alle Aktivitäten»
// (all columns on from the start), sorts by a column head, switches columns off, narrows by chip and search, adds up the choice, saves a file for Excel and has the ⋯ of the list.
// German, phone + desktop, fictional data (test_data_mp_), the clock on Friday 9 October 2026, 09:00 Zurich. SHOTS=<folder> saves pictures.
import { test, expect } from '@playwright/test';
import { D0, TODAY, addDays, put } from './aktiv-fixture.js';
import { ready } from './settle.js';
import { pulsRow } from '../../src/lib/flow/medpuls.js';

const NOW = new Date(D0);
const iso = (ms) => new Date(ms).toISOString();
const base = { actId: 'meditation', marks: [], bowl: null, sound: 'bowl', endSound: 'bowl', place: null, tplId: null };
const day = (n) => addDays(TODAY, -n);
// A: yesterday, 10 minutes planned, sat on 3:25 after the gong, depth 4, a note, a place, what helped, mood before and after
const A = { ...base, id: 'test_data_mp_a', day: day(1), at: `${day(1)}T04:30:00.000Z`, endAt: `${day(1)}T04:43:25.000Z`, min: 13, sec: 805, gongSec: 600, target: 10, art: 'omahhung', place: 'outside', depth: 4, moods: ['calm'], moodBefore: 'restless', helped: ['early'], note: 'Fictional: quiet after the gong' };
// B: three days ago, 20 minutes, depth 2
const B = { ...base, id: 'test_data_mp_b', day: day(3), at: `${day(3)}T05:00:00.000Z`, endAt: `${day(3)}T05:20:00.000Z`, min: 20, sec: 1200, target: 20, art: 'bodyscan', depth: 2, moods: [], helped: [] };
const logOf = (s) => ({ id: s.id, actId: 'meditation', day: s.day, at: s.at, n: 1, min: s.min, via: 'timer' });
// C: only ticked, no record
const C = { id: 'test_data_mp_c', actId: 'meditation', day: day(4), at: `${day(4)}T06:00:00.000Z`, n: 1, min: 0, via: 'tick' };
const curve = (low) => {
  const c = [];
  for (let m = 0.5; m < 28; m += 1) c.push([m, m < 10 ? 72 : m <= 25 ? Math.max(low, 72 - Math.round((m - 10) * 2)) : 62]);
  return { ok: true, curve: c, stepS: 60, avg: 64, max: 74, n: 400, tailS: 180, endMin: 25 };
};
const rows = () => ({ flowLog: [logOf(A), logOf(B), C], flowSessions: [A, B], meta: [pulsRow(A, curve(48), NOW)], healthDays: [] });
const HASH = '#/flow/act/meditation/log?view=protokoll';
const ROWS = '[data-section="protokoll"] [data-session]';

const shot = async (page, name, frame = null) => {
  if (!process.env.SHOTS) return;
  // the new part is framed in orange on every picture for Noah (01.12.2026)
  if (frame) await page.locator(frame).first().evaluate((el) => (el.style.outline = '3px solid #e8590c'));
  const project = test.info().project.name;
  await page.screenshot({ path: `${process.env.SHOTS}/${name}-${project === 'desktop' ? 'computer-1440x900' : 'handy-390'}.png` });
  if (project === 'desktop') {
    await page.setViewportSize({ width: 1440, height: 800 });
    await page.screenshot({ path: `${process.env.SHOTS}/${name}-laptop-1440x800.png` });
    await page.setViewportSize({ width: 1440, height: 900 });
  }
};
const readDb = (page, store, key) =>
  page.evaluate(
    ([st, k]) =>
      new Promise((res) => {
        const r = indexedDB.open('pack-generator');
        r.onsuccess = () => {
          const g = r.result.transaction(st).objectStore(st).get(k);
          g.onsuccess = () => res(g.result ?? null);
        };
      }),
    [store, key],
  );

async function open(page, context, data, hash) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.install({ time: NOW });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./#/flow');
  await ready(page);
  await put(page, data);
  await page.reload();
  await ready(page);
  await page.goto(`./${hash}`);
  await ready(page);
  return errors;
}

test('the tab «Protokoll» lists every meditation with all columns, the newest first', async ({ page, context }, info) => {
  const errors = await open(page, context, rows(), '#/flow/act/meditation/log');
  await page.locator('[data-view="protokoll"]').click();
  await expect(page.locator('[data-protokoll]')).toBeVisible();
  await expect(page).toHaveURL(/view=protokoll/);
  const list = page.locator(ROWS);
  await expect(list.first()).toBeVisible();
  // a ticked meditation without a record stands in the table too: three rows (a table row holds the name link and, on a phone, the row link)
  await expect(page.locator('[data-section="protokoll"] a[data-session]')).toHaveCount(3);
  await expect(page.locator('[data-sum]')).toContainText('3 Sitzungen');
  await expect(page.locator('[data-sum]')).toContainText('Alles:');
  if (info.project.name === 'phone') {
    const first = page.locator('[data-section="protokoll"] .prow').first();
    await expect(first).toContainText('Om Ah Hung');
    await expect(first).toContainText('+3:25');
    await expect(first).toContainText('Tiefe 4');
    await expect(first).toContainText('Tiefster Puls 48');
  } else {
    // every column on from the start (2b): date … note, plus the three narrow ones (icon, arrow, ⋯)
    await expect(page.locator('[data-table] thead th')).toHaveCount(16 + 3);
    const first = page.locator('[data-table] tbody tr').first();
    await expect(first).toContainText('+3:25');
    await expect(first).toContainText('Om Ah Hung');
    await expect(first).toContainText('13 min');
    await expect(first).toContainText('Fictional: quiet after the gong');
  }
  await shot(page, 'protokoll-0-tabelle', '[data-section="protokoll"]');
  if (info.project.name === 'phone') {
    // the rows lower on the page
    await page.locator('[data-section="protokoll"]').evaluate((el) => el.scrollIntoView({ block: 'start' }));
    await shot(page, 'protokoll-3-zeilen');
  } else {
    // the right part of the table: the pulse, the place, what helped, the note
    await page.locator('[data-section="protokoll"] .scroll').evaluate((el) => (el.scrollLeft = el.scrollWidth));
    await shot(page, 'protokoll-2-rechts', '[data-section="protokoll"]');
  }
  expect(errors).toEqual([]);
});

test('a column head sorts, «Spalten» switches a column off and keeps the choice', async ({ page, context }, info) => {
  test.skip(info.project.name === 'phone', 'the heads are only on a computer; the phone rows use the same chosen columns');
  await open(page, context, rows(), HASH);
  const heads = page.locator('[data-table] thead th');
  await page.locator('[data-table] thead').getByRole('button', { name: /^Tiefe/ }).click();
  // descending by depth: A (4), B (2), C (none)
  await expect(page.locator('[data-table] tbody tr').first()).toContainText('Om Ah Hung');
  await page.locator('[data-table] thead').getByRole('button', { name: /^Tiefe/ }).click();
  await expect(page.locator('[data-table] tbody tr').first()).not.toContainText('Om Ah Hung');
  await page.locator('[data-spalten-open]').click();
  await expect(page.locator('[data-spalten] input')).toHaveCount(16);
  await expect(page.locator('[data-spalten] input:checked')).toHaveCount(16);
  await page.locator('[data-spalte="note"]').uncheck();
  await page.locator('[data-spalten-sheet] button', { hasText: 'Fertig' }).click();
  await expect(heads).toHaveCount(15 + 3);
  await expect(page.locator('[data-table] thead')).not.toContainText('Notiz');
  await page.reload();
  await ready(page);
  await expect(page.locator('[data-table] thead th')).toHaveCount(15 + 3);
  expect((await readDb(page, 'settings', 'meditation.protokoll.spalten'))?.value).not.toContain('note');
});

test('chips and the search narrow the rows and the line adds up only the choice; «Als Datei» saves the rows for Excel', async ({ page, context }, info) => {
  await open(page, context, rows(), HASH);
  await page.locator('[data-chip-longer]').click();
  await expect(page.locator('[data-section="protokoll"] a[data-session]')).toHaveCount(1);
  await expect(page.locator('[data-sum]')).toContainText('In deiner Auswahl:');
  await expect(page.locator('[data-sum]')).toContainText('1 Sitzung');
  await expect(page.locator('[data-sum]')).toContainText('1 Mal länger gesessen');
  await shot(page, 'protokoll-1-auswahl', '[data-sum]');
  await page.locator('[data-chip-longer]').click();
  await page.locator('[data-find]').fill('bodyscan');
  await expect(page.locator('[data-section="protokoll"] a[data-session]')).toHaveCount(0);
  await page.locator('[data-find]').fill('');
  await page.locator('[data-chip-art="bodyscan"]').click();
  await expect(page.locator('[data-section="protokoll"] a[data-session]')).toHaveCount(1);
  await page.locator('[data-chip-art="bodyscan"]').click();
  const download = page.waitForEvent('download');
  await page.locator('[data-csv]').click();
  const file = await download;
  expect(file.suggestedFilename()).toMatch(/^meditationsprotokoll-\d{4}-\d\d-\d\d\.csv$/);
  const text = (await import('node:fs')).readFileSync(await file.path(), 'utf8').replace(/^\ufeff/, '');
  const lines = text.trim().split('\r\n');
  expect(lines[0]).toBe('Datum;Übung;Dauer;Geplant;Nach dem Gong;Aufgestanden;Tiefe;Stimmung vorher;Stimmung nachher;Puls vorher;Tiefster Puls;Pulsabfall;Ort;Was geholfen hat;Vorlage;Notiz');
  expect(lines).toHaveLength(4);
  // A: minutes, planned, seconds after the gong, depth as numbers
  expect(lines.find((l) => l.includes('Fictional: quiet'))).toMatch(/;13;10;205;\d\d:\d\d;4;/);
});

test('a row opens its session; the ⋯ deletes it with Undo', async ({ page, context }) => {
  await open(page, context, rows(), HASH);
  await page.locator(`[data-session-menu="${B.id}"]`).getByRole('button', { name: /Mehr zu/ }).click();
  await page.getByRole('menuitem', { name: /Löschen/ }).click();
  await expect(page.locator(`[data-session="${B.id}"]`)).toHaveCount(0);
  expect(await readDb(page, 'flowSessions', B.id)).toBeNull();
  await page.getByRole('button', { name: /Rückgängig/ }).first().click();
  await expect(page.locator(`[data-session="${B.id}"]`).first()).toBeVisible();
  expect((await readDb(page, 'flowSessions', B.id))?.min).toBe(20);
  await page.locator(`a[data-session="${A.id}"]`).first().click();
  await expect(page).toHaveURL(new RegExp(`/s/${A.id}`));
});

test('without a meditation the tab says why it is empty and offers the next step', async ({ page, context }) => {
  await open(page, context, { flowLog: [], flowSessions: [] }, HASH);
  await expect(page.locator('[data-protokoll]')).toContainText('Noch keine Meditation');
  await expect(page.locator('[data-protokoll]').getByRole('link', { name: 'Zur Meditation' })).toBeVisible();
});

// Repair after PR 2680: the tippzahl guard counts only real links with the address of the function (…?view=protokoll)
test('the page Meditation has a visible link «Protokoll» that opens the table', async ({ page, context }) => {
  await open(page, context, rows(), '#/flow/act/meditation');
  const link = page.locator('a[data-to="protokoll"]');
  await expect(link).toBeVisible();
  await expect(link).toHaveAttribute('href', '#/flow/act/meditation/log?view=protokoll');
  await link.click();
  await expect(page.locator('[data-protokoll]')).toBeVisible();
  await expect(page.locator('[data-view="protokoll"]')).toHaveAttribute('aria-pressed', 'true');
});

// the test data of the tap guard has no meditation yet: the link stands in the head of «Look back», which is always there
test('the link «Protokoll» on the page Meditation is there before the first session too', async ({ page, context }) => {
  await open(page, context, { flowLog: [], flowSessions: [] }, '#/flow/act/meditation');
  await expect(page.locator('a[data-to="protokoll"]')).toBeVisible();
});
