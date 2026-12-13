// Bereich: Heute
// «Favoriten verlässlich» (Noah «1a 2a 3a 4a 5a» 06.12.2026): ONE list for the phone and the computer (the two records of the earlier versions are read
// as one, nothing is lost), a new favourite stands first on the page and on Heute, the groups are filter chips, the quiet line is the place in the app, and
// «Opened lately» agrees with the star. Fictional data, German UI.
import { test, expect } from './clock.js';
import DE from '../../src/lib/i18n/de/index.js';
import { ready } from './settle.js';

const P = 'test_data_gtp_';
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
const getSetting = (page, key) =>
  page.evaluate(
    (k) =>
      new Promise((ok, bad) => {
        const r = indexedDB.open('pack-generator');
        r.onerror = () => bad(r.error);
        r.onsuccess = () => {
          const g = r.result.transaction('settings').objectStore('settings').get(k);
          g.onsuccess = () => (r.result.close(), ok(g.result?.value ?? null));
          g.onerror = () => bad(g.error);
        };
      }),
    key,
  );

test('Favoriten: one list for phone and computer, a new favourite first, groups as chips, «Opened lately» agrees with the star', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (r) => r.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./');
  await ready(page);
  await put(page, 'trips', [{ id: `${P}jura`, title: `${P}Jura`, domain: 'bikepacking', startDate: plusDays(6), days: 3, status: 'planned', entries: [], ready: [], route: { km: 312 }, wx: { min: 4, max: 12 }, arrival: 'train' }]);
  // the lists of the earlier versions: a phone and a computer, with one function on both and each its own
  const computer = { groups: [{ id: 's1', std: 'Before the trip', name: '' }, { id: 'gc', std: '', name: `${P}Winter` }], pins: [
    { id: 'p-f.live', feature: 'f.live', group: 's1', name: '', note: '' },
    { id: 'p-f.heatmap', feature: 'f.heatmap', group: 'gc', name: '', note: '' }] };
  const phone = { groups: [{ id: 's1', std: 'Before the trip', name: '' }], pins: [
    { id: 'q-f.live', feature: 'f.live', group: 's1', name: '', note: '' },
    { id: 'p-f.sos', feature: 'f.sos', group: 's1', name: '', note: '' }] };
  await put(page, 'settings', [{ key: 'quickLinks.computer', value: computer }, { key: 'quickLinks.phone', value: phone }]);
  await page.evaluate((id) => localStorage.setItem('pack.currentTrip', id), `${P}jura`);

  // 3a: both lists are one, each function once, nothing lost; no sentence about «the other device», no «take over» button
  await page.goto('./#/quick');
  await page.reload();
  await ready(page);
  await expect(page.locator('[data-quick-pin]')).toHaveCount(3);
  await expect(page.locator('[data-quick-pin="f.live"]')).toHaveCount(1);
  await expect(page.locator('[data-quick-pin="f.heatmap"]')).toHaveCount(1);
  await expect(page.locator('[data-quick-pin="f.sos"]')).toHaveCount(1);
  await expect(page.locator('[data-quick-takeover], [data-quick-device]')).toHaveCount(0);
  // the shared record exists now, the old ones stay as they were
  await expect.poll(() => getSetting(page, 'quickLinks.all').then((v) => v?.pins?.length ?? 0)).toBe(3);
  expect(await getSetting(page, 'quickLinks.computer')).toEqual(computer);
  expect(await getSetting(page, 'quickLinks.phone')).toEqual(phone);

  // 2a: the groups are chips, only those that hold favourites; a chip filters, «All» shows everything again
  await page.locator('[data-fav-groups-toggle]').click(); // the chips are the areas now (Noah «3a» 13.12.2026), the groups stand behind «Groups»
  await expect(page.locator('[data-fav-chip]')).toHaveCount(2);
  await page.locator('[data-fav-chip="gc"]').click();
  await expect(page.locator('[data-quick-pin]')).toHaveCount(1);
  await page.locator('[data-fav-chip-all]').click();
  await expect(page.locator('[data-quick-pin]')).toHaveCount(3);
  // 5a: the quiet line is the place in the app, not the area of the catalogue
  await expect(page.locator('[data-quick-pin="f.heatmap"] small')).not.toHaveText('');

  // 1a: the star on a tour makes it the FIRST favourite, on the page and on Heute
  await page.goto(`./#/tour/${encodeURIComponent(`t:${P}jura`)}`);
  await ready(page);
  const star = page.locator('[data-fav-star]').first();
  await expect(star).toHaveAttribute('aria-pressed', 'false');
  await star.click();
  await expect(star).toHaveAttribute('aria-pressed', 'true');
  await page.goto('./#/quick');
  await ready(page);
  await expect(page.locator('[data-quick-pin], [data-quick-view]').first()).toHaveAttribute('data-quick-view', /#\/tour\//);
  await expect(page.locator('[data-quick-pin], [data-quick-view]')).toHaveCount(4);
  // the same check everywhere: a page starred at its title is a favourite in «Opened lately» too (it said «Merken» next to a filled star)
  await page.goto('./#/trips');
  await ready(page);
  const mark = page.locator('[data-pinview^="#/trips"]');
  await expect(mark).toBeVisible({ timeout: 10_000 });
  const href = await mark.getAttribute('data-pinview');
  // the page counts as opened once its title stands still: wait until this device has noted it
  const used = `quickLinks.used.${info.project.name === 'phone' ? 'phone' : 'computer'}`;
  await expect.poll(() => getSetting(page, used).then((v) => (v?.recent ?? []).some((r) => r.href.startsWith('#/trips')))).toBe(true);
  await mark.click();
  await expect(mark).toHaveAttribute('aria-pressed', 'true');
  await page.goto('./#/quick');
  await ready(page);
  await expect(page.locator('[data-quick-pin], [data-quick-view]').first()).toHaveAttribute('data-quick-view', href); // 1a: the newest favourite first
  const recent = page.locator('[data-quick-recent] li').filter({ has: page.locator(`a[href="${href}"]`) });
  await expect(recent).toHaveCount(1);
  await expect(recent).toContainText(DE['Pinned|quick']);
  await expect(recent.getByRole('button')).toHaveCount(0);
  await page.goto('./#/');
  await ready(page);
  await expect(page.locator('[data-pins-compact] .pr-pin').first()).toHaveAttribute('data-pin', href);
  await expect(page.locator('[data-pins-compact] [data-pin^="#/tour/"]')).toHaveCount(1);
  expect(errors).toEqual([]);
});
