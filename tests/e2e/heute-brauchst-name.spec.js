// Bereich: Heute
// «Das brauchst du heute»: ein langer Velo-Name wird gekuerzt, die Zahl dahinter (zum Beispiel «5 faellig») bleibt immer ganz sichtbar. Erfundene Daten (Gesamttest).
import { test, expect } from './clock.js';
import { start } from './gesamttest/lib.js';
import { settle } from './settle.js';
import { READY, wallRecord } from '../../src/lib/home/tiles.js';

// without «Jetzt dran» on the wall the chip keeps the bike row (with it the chip leaves the bikes to that card, Heute-Test 02.01.2027)
const WALL = JSON.stringify({ key: 'homeWall', value: wallRecord(READY.filter((x) => x.id !== 'important')) });

const LONG = `(async () => {
  const d = await new Promise((res, rej) => { const r = indexedDB.open('pack-generator'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  const tx = d.transaction(['bikes', 'settings'], 'readwrite'); tx.objectStore('settings').put(JSON.parse('__WALL__')); const st = tx.objectStore('bikes');
  const all = await new Promise((res) => { const q = st.getAll(); q.onsuccess = () => res(q.result); });
  all.forEach((b, i) => st.put({ ...b, name: 'test_data_gtp_ Sehr langer Velo Name Nummer ' + (i + 1) }));
  await new Promise((res) => (tx.oncomplete = res));
  return all.length;
})()`;

for (const [label, w, h] of [['handy', 390, 844], ['laptop', 1440, 800]]) {
  test(`Heute: Chip Das brauchst du heute zeigt die Zahl trotz langem Velo-Namen (${label})`, async ({ page, context }, info) => {
    test.setTimeout(150_000);
    await start(page, context, info);
    await page.setViewportSize({ width: w, height: h });
    await page.goto('./#/');
    await page.locator('main').waitFor();
    await settle(page);
    expect(await page.evaluate(LONG.replace('__WALL__', () => WALL.replace(/\\/g, '\\\\').replace(/'/g, "\\'")))).toBeGreaterThan(0);
    await page.reload();
    await page.locator('main').waitFor();
    await settle(page);
    const chip = page.locator('[data-brauchst-chip="care"]').first();
    await expect(chip).toBeVisible();
    const tail = chip.locator('.tail');
    await expect(tail).toContainText(/\d/);
    const fits = await chip.evaluate((c) => {
      const t = c.querySelector('.tail').getBoundingClientRect();
      const ul = c.closest('ul').getBoundingClientRect();
      return t.left >= ul.left - 1 && t.right <= ul.right + 1;
    });
    expect(fits).toBe(true);
    await expect(chip).toHaveAttribute('title', /Sehr langer Velo Name/);
  });
}
