// Bereich: Heute
// «Das brauchst du heute»: ein langer Velo-Name wird gekuerzt, die Zahl dahinter (zum Beispiel «5 faellig») bleibt immer ganz sichtbar. Erfundene Daten (Gesamttest).
import { test, expect } from './clock.js';
import { start } from './gesamttest/lib.js';
import { settle } from './settle.js';

const LONG = `(async () => {
  const d = await new Promise((res, rej) => { const r = indexedDB.open('pack-generator'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  const tx = d.transaction(['bikes'], 'readwrite'); const st = tx.objectStore('bikes');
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
    expect(await page.evaluate(LONG)).toBeGreaterThan(0);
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
    await expect(chip.locator('.words')).toHaveAttribute('title', /Sehr langer Velo Name/);
  });
}
