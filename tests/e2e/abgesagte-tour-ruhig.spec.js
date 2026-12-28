// Bereich: Touren
// «Abgesagte Tour ruhig» (Noah 27.12.2026 «1a 2a und b 3a 4a»): a tour marked «Fällt aus» shows ONE calm page on the plan page, the packing
// page, the tour page, the debrief and «What was along»: «Fällt aus», «Wieder planen», the «⋯» with hide and delete. «What you can do here» has
// no number; the jump chips of a plan page break into rows on a phone. Fictional data, German UI.
import { test, expect } from './clock.js';
import { mkdirSync } from 'node:fs';
import DE from '../../src/lib/i18n/de/index.js';
import { ready } from './settle.js';

const P = 'test_data_abg_';
const T = (en) => DE[en] ?? en.replace(/\|[a-z ]+$/, '');
const SHOTS = process.env.SHOTS_DIR ?? null;
const shot = async (page, info, name) => {
  if (!SHOTS) return;
  mkdirSync(SHOTS, { recursive: true });
  await page.screenshot({ path: `${SHOTS}/${name}-${info.project.name === 'phone' ? '390' : '1440'}.png` });
};
const plusDays = (n) => {
  const d = new Date(`${new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' })}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

async function put(page, store, rows) {
  await page.evaluate(
    ([name, list]) =>
      new Promise((ok, bad) => {
        const r = indexedDB.open('pack-generator');
        r.onerror = () => bad(r.error);
        r.onsuccess = () => {
          const tx = r.result.transaction(name, 'readwrite');
          for (const row of list) tx.objectStore(name).put(row);
          tx.oncomplete = () => (r.result.close(), ok());
          tx.onerror = () => bad(tx.error);
        };
      }),
    [store, rows],
  );
}

const entries = Array.from({ length: 26 }, (_, k) => ({ itemId: `${P}i${k}`, slot: 'seat', qty: 1, packed: false }));
const off = () => ({ id: `${P}ski`, title: `${P}Wildstrubel Süd`, domain: 'ski', startDate: plusDays(-3), days: 1, status: 'planned', entries, ready: [], skipped: true });
const on = () => ({ id: `${P}gloria`, title: `${P}La Gloria`, domain: 'bikepacking', startDate: plusDays(12), days: 3, status: 'planned', entries: [], ready: [], route: { km: 291 } });

async function open(page, context, hash) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (r) => r.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./');
  await ready(page);
  await put(page, 'trips', [off(), on()]);
  await page.evaluate((id) => localStorage.setItem('pack.currentTrip', id), `${P}ski`);
  await page.goto(`./${hash}`);
  await page.reload();
  await ready(page);
}

test('A cancelled tour is one calm page on plan, pack, tour page, debrief and «What was along»', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  for (const hash of ['#/pack', '#/pack?day', `#/tour/${encodeURIComponent(`t:${P}ski`)}`, `#/debrief/${P}ski`, `#/dabei/${P}ski`]) {
    await open(page, context, hash);
    const calm = page.locator('[data-skipped-tour]');
    await expect(calm, hash).toBeVisible();
    await expect(calm.locator('h1')).toContainText(`${P}Wildstrubel Süd`);
    await expect(calm).toContainText(T('Not going|menu'));
    await expect(page.locator('[data-skipped-replan]')).toHaveText(T('Plan again'));
    // no packing list, no checks, no steps
    await expect(page.locator('[data-jump], [data-pack-day], .stepbar')).toHaveCount(0);
    if (hash === '#/pack') await shot(page, info, 'abgesagt-ruhig');
  }
  expect(errors).toEqual([]);
});

test('«Plan again» brings the whole tour back, «Hide» takes it out of the lists with Undo', async ({ page, context }) => {
  await open(page, context, '#/pack');
  await page.locator('[data-skipped-tour] [data-item-menu] button').first().click();
  await expect(page.getByText(T('Hide|item')).first()).toBeVisible();
  await expect(page.getByText(T('Delete|item')).first()).toBeVisible();
  await page.keyboard.press('Escape');
  await page.locator('[data-skipped-replan]').click();
  await expect(page.locator('[data-skipped-tour]')).toHaveCount(0);
  await expect(page.locator('h1').first()).toContainText(`${P}Wildstrubel Süd`);
  // the packing list was saved all the time
  const n = await page.evaluate(
    (id) =>
      new Promise((ok) => {
        const r = indexedDB.open('pack-generator');
        r.onsuccess = () => {
          const g = r.result.transaction('trips').objectStore('trips').get(id);
          g.onsuccess = () => (r.result.close(), ok({ skipped: g.result.skipped, entries: g.result.entries.length }));
        };
      }),
    `${P}ski`,
  );
  expect(n).toEqual({ skipped: false, entries: 26 });
});

test('Plan page: «What you can do here» has no number; the jump chips break into rows on a phone', async ({ page, context }, info) => {
  await open(page, context, '#/pack');
  await page.evaluate((id) => localStorage.setItem('pack.currentTrip', id), `${P}gloria`);
  await page.goto('./#/pack');
  await page.reload();
  await ready(page);
  await shot(page, info, 'plan-chips');
  const line = page.locator('[data-seiteninhalt-line]');
  if (await line.count()) await expect(line.locator('.num')).toHaveCount(0);
  const nav = page.locator('.core-j').first();
  if (info.project.name === 'phone' && (await nav.count())) {
    const box = await nav.boundingBox();
    for (const chip of await nav.locator('.tp-chip').all()) {
      const b = await chip.boundingBox();
      expect(b.x + b.width, 'chip inside the screen').toBeLessThanOrEqual(box.x + box.width + 1);
    }
  }
});
