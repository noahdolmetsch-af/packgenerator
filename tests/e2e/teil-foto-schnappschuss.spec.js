// Bereich: Gipfelbuch und Rückblick
// «Teil per Foto» Paket 2 (Noah 17.12.2026 «4a», geschriebenes Ja 18.12.2026): saving a debrief keeps the name and a tiny photo of
// every packed item on «Packing list, as packed»; the photo stays as it was when the gear changes later, items without a photo add
// nothing, and an older debrief shows the item's photo of today. German UI, fictional data (sn2x-fixture.js), clock Friday 9 Oct 2026.
import { test, expect } from '@playwright/test';
import { writeFileSync, mkdirSync } from 'node:fs';
import { sn2xData, P, D0 } from './sn2x-fixture.js';
import { openData, settle } from './settle.js';

const DATA = sn2xData();
const ABEND = `${P}abend`; // a past day ride without a saved debrief (9 entries: EL01 EL02 LI01 LI02 RA01 RA02 TO01 TO02 TO03)
const SEE = `${P}see`; // a trip with a saved debrief from before (no packed list kept)

async function start(page, context, info) {
  mkdirSync(info.project.outputDir, { recursive: true });
  const file = `${info.project.outputDir}/schnapp-${info.testId}.json`;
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

test('saving a debrief keeps a tiny photo of the packed items; the photo stays when the item changes later', async ({ page, context }, info) => {
  const errors = await start(page, context, info);
  const first = await setPhoto(page, 'EL01', 20);
  await setPhoto(page, 'LI01', 200);
  await page.reload();
  await page.goto(`./#/debrief/${encodeURIComponent(ABEND)}`);
  await page.locator('[data-done-take]').click();
  await expect.poll(async () => (await table(page, 'debriefs')).find((d) => d.tripId === ABEND)?.status).toBe('done');

  const d = (await table(page, 'debriefs')).find((x) => x.tripId === ABEND);
  const rows = d.packed.flatMap((b) => b.items);
  const el = rows.find((x) => x.id === 'EL01');
  const ra = rows.find((x) => x.id === 'RA01');
  expect(el.photo).toMatch(/^data:image\/jpeg;base64,/);
  expect(el.photo.length).toBeLessThan(first.length / 2); // a thumbnail, not the 600 px photo
  expect(rows.find((x) => x.id === 'LI01').photo).toMatch(/^data:image\//);
  expect('photo' in ra).toBe(false); // no photo, nothing stored
  expect(el.name).toBeTruthy();

  // the item gets another photo later: the saved list keeps the old tiny one
  await setPhoto(page, 'EL01', 300);
  await page.reload();
  const packed = await openPack(page, ABEND);
  const thumbs = packed.locator('img[data-item-thumb]');
  await expect(thumbs).toHaveCount(2);
  await expect(thumbs.first()).toHaveAttribute('src', el.photo);
  // rows without a photo keep the place, so the names stay in one column
  const names = await packed.locator('.pki .pkn').evaluateAll((els) => els.filter((e) => e.getBoundingClientRect().width > 0).map((e) => Math.round(e.firstElementChild.getBoundingClientRect().width)));
  expect(new Set(names).size).toBe(1);
  expect(errors).toEqual([]);
});

test('an older debrief without a kept list shows the photo of the item today', async ({ page, context }, info) => {
  const errors = await start(page, context, info);
  const now = await setPhoto(page, 'EL01', 90);
  await page.reload();
  const packed = await openPack(page, SEE);
  await expect(packed.locator('img[data-item-thumb]').first()).toHaveAttribute('src', now);
  expect(errors).toEqual([]);
});
