// Bereich: Training, Woche und Challenge
// «Eigene Tempo-Vorlagen» und die Tempo-Frage auf Aktiv (Noah «beides» 02.01.2027): the sections of a treadmill run are kept under a name in the window «Tempo», put
// back with one tap, renamed, replaced and deleted with the one menu (⋯, right click) and Undo; the question «Mit welchem Tempo?» stands in the row of «Wie war's?»
// on Aktiv. German, phone + desktop, fictional data, the clock on Friday 9 October 2026. With SHOTS_DIR the pictures for Noah are written.
import { test, expect } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { D0, TODAY, addDays, put } from './aktiv-fixture.js';
import { ready } from './settle.js';

const SHOTS = process.env.SHOTS_DIR ?? null;
const DAY = addDays(TODAY, -1);
const KEY = 'test_tempovorlagen_key';
const RUN = { type: 'TREADMILL', name: 'Laufband, Joggen', start: '12:45', end: '14:22', min: 97, km: 11.49, kcal: 827, steps: 10615, hr: 135, azm: 131 };
const ID = encodeURIComponent(`${DAY}|12:45|TREADMILL`);
const TICK_ID = `fl-fbl-${DAY}-1245`;
const curve = Array.from({ length: 101 }, (_, m) => [m, m < 3 ? 100 + m * 20 : m < 58 ? 156 + ((m * 7) % 11) : m < 60 ? 125 : 92 + ((m * 5) % 10)]);

const frame = async (page, info, name, sel) => {
  if (!SHOTS) return;
  mkdirSync(SHOTS, { recursive: true });
  await page.locator(sel).first().scrollIntoViewIfNeeded();
  await page.evaluate((s) => {
    const el = document.querySelector(s);
    if (el) {
      el.style.setProperty('outline', '3px solid #e8590c', 'important');
      el.scrollIntoView({ block: 'center' });
    }
  }, sel);
  if (info.project.name === 'phone') return void (await page.screenshot({ path: `${SHOTS}/${name}-390.png` }));
  await page.screenshot({ path: `${SHOTS}/${name}-1440x900.png` });
  await page.setViewportSize({ width: 1440, height: 800 });
  await page.screenshot({ path: `${SHOTS}/${name}-1440x800.png` });
  await page.setViewportSize({ width: 1440, height: 900 });
};


async function open(page, context, hash) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript((key) => {
    localStorage.setItem('lang', 'de');
    localStorage.setItem('pg.strava.key', key);
    localStorage.setItem('whatsnew.seen', '9.9.9');
  }, KEY);
  await page.clock.install({ time: new Date(D0) });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./#/flow');
  await ready(page);
  await put(page, {
    settings: [{ key: 'training.healthfeel', value: { v: 1, map: { [`${DAY}|12:45|TREADMILL`]: { nocut: true } } } }],
    healthDays: [{ date: DAY, exercises: [RUN], restingHr: 50, steps: 12000 }],
    flowLog: [{ id: TICK_ID, actId: 'run', day: DAY, at: `${DAY}T10:45:00.000Z`, n: 1, min: 97, via: 'fitbit', auto: true }],
  });
  await page.goto(`./#${hash}`);
  await page.reload();
  await ready(page);
  return { errors };
}

const fill = async (sheet, rows) => {
  await sheet.locator('[data-tempo-add]').click();
  for (const [i, [m, v]] of rows.entries()) {
    await sheet.locator(`[data-tempo-m="${i}"]`).fill(String(m));
    await sheet.locator(`[data-tempo-v="${i}"]`).fill(String(v));
  }
};
const named = async (page, name) => {
  const dlg = page.locator('dialog[open]').last();
  await dlg.locator('input').fill(name);
  await dlg.locator('input').press('Enter');
};

test('Tempo templates: keep the sections under a name, put them back, rename, replace and delete with Undo', async ({ page, context }, info) => {
  const { errors } = await open(page, context, `/flow/training/w/${ID}`);
  await page.locator('[data-tempo-open]').click();
  const sheet = page.locator('[data-tempo-sheet]');
  await expect(sheet.locator('[data-tempo-eigene-keep]')).toHaveCount(0); // one speed for the whole time is no template
  await fill(sheet, [[60, 9], [37, 12]]);
  await expect(sheet.locator('[data-tempo-eigene-keep]')).toBeVisible();
  await frame(page, info, 'vorlagen-1-merken', '[data-tempo-eigene-keep]');
  await sheet.locator('[data-tempo-eigene-keep]').click();
  await named(page, 'Mein Lauf');
  const chip = sheet.locator('[data-tempo-eigene-chip]');
  await expect(chip).toHaveText('Mein Lauf');
  await frame(page, info, 'vorlagen-2-chip', '[data-tempo-eigene]');
  // another set of sections, then one tap brings the template back (the minutes fit the length of the run)
  await sheet.locator('[data-tempo-m="0"]').fill('10');
  await sheet.locator('[data-tempo-v="0"]').fill('15');
  await chip.click();
  await expect(sheet.locator('[data-tempo-m="0"]')).toHaveValue('60');
  await expect(sheet.locator('[data-tempo-v="0"]')).toHaveValue('9');
  await expect(sheet.locator('[data-tempo-m="1"]')).toHaveValue('37');
  await expect(sheet.locator('[data-tempo-v="1"]')).toHaveValue('12');
  // kept in the settings, so the backup carries it
  const stored = await page.evaluate(
    () =>
      new Promise((ok) => {
        const r = indexedDB.open('pack-generator');
        r.onsuccess = () => {
          const g = r.result.transaction('settings').objectStore('settings').get('training.tempovorlagen');
          g.onsuccess = () => (r.result.close(), ok(g.result?.value ?? null));
        };
      }),
  );
  expect(stored.list[0].name).toBe('Mein Lauf');
  expect(stored.list[0].parts).toEqual([{ m: 60, v: 9 }, { m: 37, v: 12 }]);
  // the menu: change (rename)
  await chip.click({ button: 'right' });
  await page.getByRole('menuitem', { name: /^Ändern/ }).click();
  await named(page, 'Intervalle daheim');
  await expect(chip).toHaveText('Intervalle daheim');
  await frame(page, info, 'vorlagen-3-menue', '[data-tempo-eigene]');
  // replace by the sections now
  await sheet.locator('[data-tempo-m="0"]').fill('50');
  await sheet.locator('[data-tempo-v="0"]').fill('10');
  await sheet.locator('[data-tempo-m="1"]').fill('47');
  await chip.click({ button: 'right' });
  await page.getByRole('menuitem', { name: /^Ersetzen durch/ }).click();
  await sheet.locator('[data-tempo-m="0"]').fill('5');
  await chip.click();
  await expect(sheet.locator('[data-tempo-m="0"]')).toHaveValue('50');
  await expect(sheet.locator('[data-tempo-v="0"]')).toHaveValue('10');
  // delete with Undo
  await chip.click({ button: 'right' });
  await page.getByRole('menuitem', { name: /^Löschen/ }).click();
  await expect(chip).toHaveCount(0);
  await page.getByRole('button', { name: /Rückgängig/ }).first().click();
  await expect(chip).toHaveCount(1);
  expect(errors).toEqual([]);
});

test('Tempo question on Aktiv: the row of «Wie war\'s?» asks for the speed, one entry answers it, «Nein danke» stops asking', async ({ page, context }, info) => {
  const { errors } = await open(page, context, '/flow');
  const row = page.locator('[data-feel-row]').first();
  await expect(row).toBeVisible();
  const q = row.locator('[data-feel-tempo]');
  await expect(q).toBeVisible();
  await expect(q).toContainText('Mit welchem Tempo');
  await frame(page, info, 'vorlagen-4-aktiv-frage', '[data-feel-tempo]');
  await q.locator('[data-feel-tempo-v]').fill('10,9');
  await q.locator('[data-feel-tempo-yes]').click();
  await expect(page.locator('[data-feel-tempo]')).toHaveCount(0);
  await page.goto(`./#/flow/training/w/${ID}`);
  await expect(page.locator('[data-val="tempo"]')).toContainText('10.9 km/h');
  await expect(page.locator('[data-val="km"]')).toContainText('17.62');
  expect(errors).toEqual([]);
});

test('Tempo question on Aktiv: it goes on after the word, and «Nein danke» is kept', async ({ page, context }) => {
  await open(page, context, '/flow');
  await page.locator('[data-feel-word="good"]').first().click();
  await expect(page.locator('[data-joy-row] [data-feel-tempo]')).toBeVisible();
  await page.locator('[data-feel-tempo-no]').click();
  await expect(page.locator('[data-feel-tempo]')).toHaveCount(0);
  await page.reload();
  await ready(page);
  await expect(page.locator('[data-feel-tempo]')).toHaveCount(0);
});
