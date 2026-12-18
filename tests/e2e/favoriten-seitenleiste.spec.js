// Bereich: Heute
// «Favoriten-Menü spinnt» (Noah 18.12.2026, Mac Chrome 1440×800): the favourites in the sidebar must not run to 0 rows for good, not flicker on a page change,
// and the list of places must not be cut off by the little button «Show more places» that keeps itself alive. Fictional data, German UI.
import { test, expect } from './clock.js';
import { ready } from './settle.js';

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

test('Favoriten Seitenleiste: rows come back after a page with many tabs, one change per page change, nothing cut off', async ({ page, context }, info) => {
  test.skip(info.project.name === 'phone', 'the sidebar is the computer');
  await page.setViewportSize({ width: 1440, height: 800 });
  await context.route(/^https?:\/\/(?!localhost[:/])/, (r) => r.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./');
  await ready(page);
  const hrefs = ['#/week', '#/bikes', '#/trips', '#/auswerten', '#/wetter', '#/me', '#/race', '#/features'];
  const pins = Array.from({ length: 34 }, (_, i) => (i < hrefs.length ? { id: `p${i}`, feature: '', href: hrefs[i], title: `test_data_gtp_ Seite ${i}`, group: '', name: '', note: '' } : { id: `p${i}`, feature: ['f.live', 'f.heatmap', 'f.sos'][i % 3], group: '', name: '', note: '' }));
  await put(page, 'settings', [{ key: 'quickLinks.all', value: { groups: [], pins } }]);
  await page.goto('./#/quick');
  await page.reload();
  await ready(page);
  const rows = page.locator('[data-side-fav]');
  const settled = async () => {
    // the bar is settled when the count is the same for a second
    let last = -1;
    let same = 0;
    for (let i = 0; i < 40 && same < 6; i++) {
      const n = await rows.count();
      same = n === last ? same + 1 : 0;
      last = n;
      await page.waitForTimeout(200);
    }
    return last;
  };
  expect(await settled()).toBe(6); // the page Favoriten has room for all six

  // a page with the tabs open takes room: fewer rows, never none for good, and the list of places is not cut off
  await page.evaluate(() => {
    window.__seq = [];
    const f = () => (window.__seq.push(document.querySelectorAll('[data-side-fav]').length), requestAnimationFrame(f));
    f();
  });
  await page.goto('./#/trips');
  const onTrips = await settled();
  expect(onTrips).toBeGreaterThanOrEqual(1);
  expect(onTrips).toBeLessThan(6);
  const seq = await page.evaluate(() => window.__seq);
  const changes = seq.filter((v, i) => i && v !== seq[i - 1]).length;
  expect(changes, `row counts on the way: ${[...new Set(seq)].join(',')}`).toBeLessThanOrEqual(1); // one step, no dip to 0 and back
  const cut = await page.evaluate(() => {
    const el = document.querySelector('.side .places');
    return { over: el.scrollHeight - el.clientHeight, more: !!document.querySelector('.side [data-menu-more]') };
  });
  expect(cut.over, 'the places fit').toBeLessThanOrEqual(2);
  expect(cut.more, 'no «Show more places» when the places fit').toBe(false);

  // and back: the rows are there again
  await page.goto('./#/quick');
  expect(await settled()).toBe(6);
});
