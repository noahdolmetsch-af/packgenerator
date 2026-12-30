// Bereich: Rennen
// «Die Planungszahl stimmt überall» (Noah «alle befunde» 29.12.2026, Impeccable-Test Rennen, F1): die Rennen-Liste nennt dieselbe Zahl wie der Reiter «Bereit?», auch wenn die gespeicherte Zahl veraltet ist (zum Beispiel nach dem Laden der Strecke).
// Musterrennen (erfundene Daten).
import { test, expect } from './clock.js';
import { openHome } from './home0460-fixture.js';

// writes an old count (0 of 21) into the race record, the way the tab «Bereit?» kept it before the route was loaded
const makeStale = (page) =>
  page.evaluate(
    () =>
      new Promise((ok, fail) => {
        const r = indexedDB.open('pack-generator');
        r.onerror = () => fail(r.error);
        r.onsuccess = () => {
          const db = r.result;
          const tx = db.transaction('settings', 'readwrite');
          const st = tx.objectStore('settings');
          const g = st.get('races');
          g.onsuccess = () => {
            const rec = g.result;
            const race = rec.value.races['race-sample'];
            race.planung = { ...(race.planung ?? {}), sum: { done: 0, of: 21 } };
            st.put(rec);
          };
          tx.oncomplete = () => { db.close(); ok(); };
          tx.onerror = () => fail(tx.error);
        };
      }),
  );

test('Race planning count: the list says the number of the tab, even after an old count was kept', async ({ page, context }, info) => {
  const T = await openHome(page, context, info);
  await page.goto('./#/race');
  await page.locator('[data-race-sample-open]').click();
  await expect(page.locator('[data-planung]')).toBeVisible();
  const fresh = Number(await page.locator('[data-planung-sum] .pl-big b').innerText());
  expect(fresh).toBeGreaterThan(0);
  await makeStale(page);
  // the list names the count of the tab, not the old one
  await page.goto('./#/race');
  await page.reload();
  await expect(page.locator('[data-coming-planung]')).toContainText(T('Planning: {a} of {b} points', { a: fresh, b: 21 }));
});
