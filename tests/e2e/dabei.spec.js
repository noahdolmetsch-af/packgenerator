// Bereich: Gipfelbuch und Rückblick
// «Was war dabei» (Noah 18.12.2026 «1b 2a 3a 4a»): the page of one trip shows the gear by bag (photo or name tile, «nicht gebraucht»),
// the kept list when the debrief is saved and today's gear with a note when it is not, a link from the debrief, and the row
// «Dabei auf Touren» in the item. German UI, fictional data (sn2x-fixture.js), clock Friday 9 Oct 2026.
import { test, expect } from '@playwright/test';
import { writeFileSync, mkdirSync } from 'node:fs';
import { sn2xData, P, D0 } from './sn2x-fixture.js';
import { openData, settle } from './settle.js';

const DATA = sn2xData();
const ABEND = `${P}abend`; // a past day ride without a saved debrief (9 entries: EL01 EL02 LI01 LI02 RA01 RA02 TO01 TO02 TO03)
const SEE = `${P}see`; // a trip with a saved debrief from before (no packed list kept)

async function start(page, context, info) {
  mkdirSync(info.project.outputDir, { recursive: true });
  const file = `${info.project.outputDir}/dabei-${info.testId}.json`;
  writeFileSync(file, JSON.stringify(DATA));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => {
    if (!localStorage.getItem('lang')) localStorage.setItem('lang', 'de');
    if (!localStorage.getItem('whatsnew.seen')) localStorage.setItem('whatsnew.seen', '9.9.9');
  });
  await page.clock.setFixedTime(new Date(`${D0}T10:00:00+02:00`));
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  page.on('dialog', (d) => d.accept());
  await page.goto('./');
  const panel = await openData(page);
  await panel.getByLabel('Backup importieren').setInputFiles(file);
  await panel.getByRole('button', { name: 'Alle Daten ersetzen' }).press('Enter');
  await settle(page);
  return errors;
}
const table = (page, name) =>
  page.evaluate(
    (s) =>
      new Promise((ok, no) => {
        const r = indexedDB.open('pack-generator');
        r.onerror = () => no(r.error);
        r.onsuccess = () => {
          const q = r.result.transaction(s).objectStore(s).getAll();
          q.onsuccess = () => (r.result.close(), ok(q.result));
        };
      }),
    name,
  );
/** Sets the photo of an item in the data (a 600 x 600 picture made in the page, `hue` tells the pictures apart). */
const setPhoto = (page, id, hue) =>
  page.evaluate(
    ([itemId, h]) =>
      new Promise((ok, no) => {
        const c = document.createElement('canvas');
        c.width = 600;
        c.height = 600;
        const x = c.getContext('2d');
        const g = x.createLinearGradient(0, 0, 600, 600);
        g.addColorStop(0, `hsl(${h} 70% 50%)`);
        g.addColorStop(1, `hsl(${(h + 120) % 360} 60% 30%)`);
        x.fillStyle = g;
        x.fillRect(0, 0, 600, 600);
        const photo = c.toDataURL('image/jpeg', 0.78);
        const r = indexedDB.open('pack-generator');
        r.onerror = () => no(r.error);
        r.onsuccess = () => {
          const tx = r.result.transaction('items', 'readwrite');
          const st = tx.objectStore('items');
          const g2 = st.get(itemId);
          g2.onsuccess = () => st.put({ ...g2.result, photo });
          tx.oncomplete = () => (r.result.close(), ok(photo));
          tx.onerror = () => no(tx.error);
        };
      }),
    [id, hue],
  );
const openPack = async (page, tripId) => {
  await page.goto(`./#/debrief/${encodeURIComponent(tripId)}`);
  const head = page.locator('section[data-group="pack"] button.gb');
  await expect(head).toBeVisible();
  if ((await head.getAttribute('aria-expanded')) !== 'true') await head.click();
  const packed = page.locator('section[data-group="pack"] [data-packed]');
  await expect(packed).toBeVisible();
  for (const d of await packed.locator('details.pkb').all()) await d.locator('summary').click();
  return packed;
};


test('the page of a saved trip shows the kept list: photo tile, name tile and the note', async ({ page, context }, info) => {
  const errors = await start(page, context, info);
  const photo = await setPhoto(page, 'EL01', 20);
  await page.reload();
  await page.goto(`./#/debrief/${encodeURIComponent(ABEND)}`);
  await page.locator('[data-done-take]').click();
  await expect.poll(async () => (await table(page, 'debriefs')).find((d) => d.tripId === ABEND)?.status).toBe('done');

  // the link in the debrief leads to the page
  await page.goto(`./#/debrief/${encodeURIComponent(ABEND)}`);
  const head = page.locator('section[data-group="pack"] button.gb');
  await expect(head).toBeVisible();
  if ((await head.getAttribute('aria-expanded')) !== 'true') await head.click();
  await page.locator('[data-dabei-link]').click();
  await expect(page).toHaveURL(new RegExp(`#/dabei/`));

  const root = page.locator('[data-dabei]');
  await expect(root.locator('[data-dabei-tile]').first()).toBeVisible();
  await expect(root.locator('[data-dabei-note="kept"]')).toBeVisible();
  const withPhoto = root.locator('[data-dabei-tile="EL01"]');
  await expect(withPhoto.locator('img')).toHaveCount(1);
  expect(await withPhoto.locator('img').getAttribute('src')).toMatch(/^data:image\/jpeg;base64,/);
  expect(photo.length).toBeGreaterThan(0);
  const plain = root.locator('[data-dabei-tile="RA01"]');
  await expect(plain).toBeVisible();
  await expect(plain.locator('img')).toHaveCount(0);
  await expect(plain.locator('svg')).toHaveCount(1); // the category symbol
  await expect(plain.locator('.nm')).not.toBeEmpty();
  // a tile opens the item in Gear
  await expect(plain).toHaveAttribute('href', /#\/gear\?item=RA01/);
  expect(errors).toEqual([]);
});

test('a trip without a kept list shows today\'s gear and says so; every item knows its trips', async ({ page, context }, info) => {
  const errors = await start(page, context, info);
  await setPhoto(page, 'EL01', 90);
  await page.reload();
  await page.goto(`./#/dabei/${encodeURIComponent(SEE)}`);
  const root = page.locator('[data-dabei]');
  await expect(root.locator('[data-dabei-tile]').first()).toBeVisible();
  await expect(root.locator('[data-dabei-note="today"]')).toBeVisible();
  // the photos of today's gear are really painted (no empty tiles)
  await expect.poll(() => root.locator('img').evaluateAll((l) => l.length > 0 && l.every((i) => i.complete && i.naturalWidth > 0))).toBe(true);

  // a trip that does not exist is a quiet page, not an error
  await page.goto(`./#/dabei/gibt-es-nicht`);
  await expect(page.locator('[data-dabei]')).toBeVisible();
  await expect(page.locator('[data-dabei] [data-dabei-tile]')).toHaveCount(0);

  // the row in the item: «Dabei auf Touren» is closed, lists the trip when opened and leads to its page
  await page.goto('./#/gear?item=EL01');
  await page.locator('[data-fold="life"] > summary').click(); // the row «Lebenslauf» of the item window
  const fold = page.locator('[data-along-fold]');
  await expect(fold).toBeVisible();
  await expect(page.locator('[data-along]')).toBeHidden(); // closed until opened
  await fold.locator('summary').click();
  const link = page.locator('[data-along-trip]').first();
  await expect(link).toBeVisible();
  await link.click();
  await expect(page).toHaveURL(/#\/dabei\//);
  await expect(page.locator('[data-dabei] [data-dabei-tile]').first()).toBeVisible();
  expect(errors).toEqual([]);
});

test('a long word in a name does not push the page sideways or over its neighbour tile', async ({ page, context }, info) => {
  // Gesamttest 23.12.2026: «Kurze Hose (Reissverschlusstaschen)» widened its column; the tile covered the next one and the page scrolled sideways
  const errors = await start(page, context, info);
  await page.evaluate(
    () =>
      new Promise((ok, no) => {
        const r = indexedDB.open('pack-generator');
        r.onerror = () => no(r.error);
        r.onsuccess = () => {
          const tx = r.result.transaction('items', 'readwrite');
          const st = tx.objectStore('items');
          const g = st.get('EL01');
          g.onsuccess = () => st.put({ ...g.result, name: 'Reissverschlusstaschenreparaturset (Zelt/Isomatte/Tasche)' });
          tx.oncomplete = () => (r.result.close(), ok());
          tx.onerror = () => no(tx.error);
        };
      }),
  );
  await page.reload();
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto(`./#/dabei/${encodeURIComponent(SEE)}`);
  const tile = page.locator('[data-dabei-tile="EL01"]');
  await expect(tile).toBeVisible();
  await expect(tile.locator('.nm')).toContainText('Reissverschlusstaschen');
  const fits = await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1);
  expect(fits).toBe(true);
  // no tile covers the one next to it
  const boxes = await page.locator('[data-dabei] [data-dabei-tile] .pic').evaluateAll((l) => l.map((e) => e.getBoundingClientRect()).map((r) => [r.left, r.top, r.right, r.bottom]));
  for (let i = 0; i < boxes.length; i++)
    for (let j = i + 1; j < boxes.length; j++) {
      const [a, b] = [boxes[i], boxes[j]];
      const overlap = Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 1 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 1;
      expect(overlap).toBe(false);
    }
  expect(errors).toEqual([]);
});
