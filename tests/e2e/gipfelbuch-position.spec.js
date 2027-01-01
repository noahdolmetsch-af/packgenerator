// Bereich: Gipfelbuch und Rückblick
// «Gipfelbuch ruhiger, zweiter Teil» (Noah «alles umsetzen» 01.01.2027): a place without a position is named under the map and gets its
// position on its own page (the catalogue place of that name, or two numbers pasted from a map app); the album files places under
// «n neue Orte»; a device range never breaks in the middle. Fictional data only, German.
import { test, expect } from './clock.js';
import DE from '../../src/lib/i18n/de/index.js';

const T = (en, vars) => {
  const s = DE[en] ?? en.replace(/\|[a-z]+$/, '');
  return vars ? s.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : s;
};
const pl = (id, name, sport, ele, lat, lon) => ({ id, name, sport, ele, lat, lon, label: '', note: '', createdAt: '2020-01-01T10:00:00.000Z' });

async function seed(page, context, book, extra = {}) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => {
    localStorage.setItem('lang', 'de');
    localStorage.setItem('whatsnew.seen', '9.9.9');
    localStorage.removeItem('gb-view');
  });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./#/flow/gipfelbuch');
  await expect(page.locator('main')).toBeVisible();
  await page.evaluate(async ({ book, extra }) => {
    const db = await new Promise((res, rej) => {
      const r = indexedDB.open('pack-generator');
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
    await new Promise((res, rej) => {
      const tx = db.transaction(['settings'], 'readwrite');
      tx.objectStore('settings').put({ key: 'gipfelbuch', value: book });
      for (const [key, value] of Object.entries(extra)) tx.objectStore('settings').put({ key, value });
      tx.oncomplete = res;
      tx.onerror = () => rej(tx.error);
    });
    db.close();
  }, { book, extra });
  return errors;
}
const readBook = (page) => page.evaluate(async () => {
  const db = await new Promise((res, rej) => {
    const r = indexedDB.open('pack-generator');
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
  const row = await new Promise((res) => {
    const g = db.transaction('settings').objectStore('settings').get('gipfelbuch');
    g.onsuccess = () => res(g.result);
  });
  db.close();
  return row.value;
});

test('Gipfelbuch position: the map names a place without position, its page takes the catalogue position', async ({ page, context }) => {
  const Y = new Date().getFullYear();
  const book = {
    places: [pl('gbp_p1', 'Testpass Nord', 'xc', 2150, 46.73, 8.45), pl('gbp_p2', 'Furkapass', 'bike', 2429, null, null)],
    visits: [{ id: 'gbv_p1', placeId: 'gbp_p1', day: `${Y - 1}-08-14`, ref: 'hand', hm: null }, { id: 'gbv_p2', placeId: 'gbp_p2', day: `${Y - 1}-07-02`, ref: 'hand', hm: null }],
    dismissed: [],
  };
  const errors = await seed(page, context, book);
  await page.goto('./#/flow/gipfelbuch/karte');
  await page.reload();
  const line = page.locator('main [data-gk-nopos]');
  await expect(line).toBeVisible({ timeout: 15000 });
  await expect(line).toContainText('Furkapass');
  await expect(line).not.toContainText('Testpass Nord');
  await line.getByRole('link', { name: 'Furkapass' }).click();
  const section = page.locator('main [data-gp-nopos]');
  await expect(section).toBeVisible();
  const offer = section.locator('[data-gp-offer]').first();
  await expect(offer).toContainText('Furkapass', { timeout: 15000 });
  await offer.locator('[data-gp-take]').click();
  await expect(section).toBeHidden();
  const saved = (await readBook(page)).places.find((p) => p.id === 'gbp_p2');
  expect(saved.lat).toBeCloseTo(46.5726, 3);
  expect(saved.lon).toBeCloseTo(8.4153, 3);
  await page.goto('./#/flow/gipfelbuch/karte');
  await expect(page.locator('main [data-gk-nopos]')).toHaveCount(0);
  await expect(page.locator('main .ph')).not.toContainText(T('{n} place without a position', { n: 1 }));
  expect(errors).toEqual([]);
});

test('Gipfelbuch position: two numbers pasted from a map app set the position of an unknown place', async ({ page, context }) => {
  const Y = new Date().getFullYear();
  const book = {
    places: [pl('gbp_q1', 'Hausbank im Wald', 'hike', 610, null, null)],
    visits: [{ id: 'gbv_q1', placeId: 'gbp_q1', day: `${Y - 1}-05-05`, ref: 'hand', hm: null }],
    dismissed: [],
  };
  const errors = await seed(page, context, book);
  await page.goto('./#/flow/gipfelbuch/gbp_q1');
  await page.reload();
  const section = page.locator('main [data-gp-nopos]');
  await expect(section).toBeVisible();
  await expect(section.locator('[data-gp-offer]')).toHaveCount(0); // no catalogue place of that name, no ride
  await section.locator('[data-gp-pos-input]').fill('nur Text');
  await section.locator('[data-gp-pos-save]').click();
  await expect(section.locator('[role="alert"]')).toBeVisible();
  await section.locator('[data-gp-pos-input]').fill('46.5312, 8.4123');
  await section.locator('[data-gp-pos-save]').click();
  await expect(section).toBeHidden();
  const saved = (await readBook(page)).places[0];
  expect([saved.lat, saved.lon]).toEqual([46.5312, 8.4123]);
  expect(errors).toEqual([]);
});

test('Gipfelbuch position: the album says new places, the device range stays in one piece', async ({ page, context }) => {
  const Y = new Date().getFullYear();
  const book = {
    places: [pl('gbp_r1', 'Testpass Nord', 'xc', 2150, 46.73, 8.45), pl('gbp_r2', 'Testgipfel Alt', 'hike', 1115, 47.29, 8.87)],
    visits: [{ id: 'gbv_r1', placeId: 'gbp_r1', day: `${Y - 1}-08-14`, ref: 'act:zw_hot', hm: null }, { id: 'gbv_r2', placeId: 'gbp_r2', day: `${Y - 1}-05-11`, ref: 'hand', hm: null }],
    dismissed: [],
  };
  const errors = await seed(page, context, book, { 'gipfelbuch-wetter': { gbv_r1: { v: 2, tmin: 4, tmax: 12, mm: 0, code: 1, wind: 8 } } });
  await page.evaluate(async () => {
    const db = await new Promise((res, rej) => { const r = indexedDB.open('pack-generator'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
    const row = { id: 'zw_hot', day: '2026-08-14', time: '08:00', start: '2026-08-14T06:00:00Z', name: 'Testrunde Pass', type: 'Ride', kind: 'bike', km: 90, hm: 1900, movingS: 20000, elapsedS: 22000, gearId: null, tempMin: 15, tempAvg: 24, tempMax: 37, hrAvg: 130, hrMax: 160, line: null, photos: [] };
    await new Promise((res, rej) => { const tx = db.transaction(['activities'], 'readwrite'); tx.objectStore('activities').put(row); tx.oncomplete = res; tx.onerror = () => rej(tx.error); });
    db.close();
  });
  await page.goto('./#/flow/gipfelbuch');
  await page.reload();
  await expect(page.locator(`main [data-gb-album-year="${Y - 1}"]`)).toContainText(T('{n} new places', { n: 2 }), { timeout: 15000 });
  await page.goto('./#/flow/gipfelbuch/gbp_r1');
  const wx = page.locator('main [data-gp-wx]').first();
  await expect(wx).toContainText('4 – 12 °C');
  await expect(wx).toContainText('Gerät: 15 – 37 °C');
  // the device range is one unbreakable piece: its text node holds no ordinary space inside «Gerät: 15 – 37 °C»
  const raw = await wx.innerText();
  expect(raw).toMatch(/Gerät:\u00a015\u00a0–\u00a037\u00a0°C/);
  expect(errors).toEqual([]);
});
