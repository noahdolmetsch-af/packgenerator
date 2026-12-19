// Bereich: Gipfelbuch und Rückblick
// «Gipfelbuch als Sammelalbum», Paket 2 (Noah «3a» 19.12.2026): the book fetches the weather of every visit once by itself
// (Open-Meteo, answered here by the test) and keeps it with the visit; the card shows its symbol, the page of the place
// the sky and the wind. The weather lies in its own record beside the book; the book itself is never written.
// Fictional data only, no real network.
import { test, expect } from './clock.js';
import DE from '../../src/lib/i18n/de/index.js';

const T = (en, vars) => {
  const s = DE[en] ?? en.replace(/\|[a-z]+$/, '');
  return vars ? s.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : s;
};

const pl = (id, name, ele, lat, lon) => ({ id, name, sport: 'bike', ele, lat, lon, label: '', note: '', createdAt: '2026-01-01T10:00:00.000Z' });
const book = {
  places: [pl('gbp_wx1', 'Testpass Wetter', 2224, 46.73, 8.45), pl('gbp_wx2', 'Testgipfel Ohne Ort', 1115, null, null)],
  visits: [
    { id: 'gbv_wx1', placeId: 'gbp_wx1', day: '2026-08-14', ref: 'hand', hm: null, note: 'Test-Notiz bleibt' },
    { id: 'gbv_wx2', placeId: 'gbp_wx1', day: '2024-07-21', ref: 'hand', hm: null, wx: { tmin: 5, tmax: 12, mm: 0 } },
    { id: 'gbv_wx3', placeId: 'gbp_wx2', day: '2026-03-02', ref: 'hand', hm: null },
  ],
  dismissed: [],
};

async function readKey(page, key) {
  return page.evaluate(async (key) => {
    const db = await new Promise((res, rej) => {
      const r = indexedDB.open('pack-generator');
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
    const row = await new Promise((res) => {
      const g = db.transaction('settings').objectStore('settings').get(key);
      g.onsuccess = () => res(g.result);
    });
    db.close();
    return row?.value ?? null;
  }, key);
}

test('Gipfelbuch weather: fetched once per visit, symbol on the card, sky and wind on the place page', async ({ page, context }) => {
  const asked = [];
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => {
    const url = route.request().url();
    if (!/open-meteo\.com/.test(url)) return route.abort();
    const day = /start_date=([\d-]+)/.exec(url)?.[1];
    asked.push(day);
    const snow = day === '2024-07-21';
    return route.fulfill({ json: { daily: { time: [day], weather_code: [snow ? 73 : 2], temperature_2m_min: [snow ? null : 7.6], temperature_2m_max: [snow ? null : 18.4], precipitation_sum: [snow ? 4.2 : 0], wind_speed_10m_max: [21.7] } } });
  });
  await context.addInitScript(() => {
    localStorage.setItem('lang', 'de');
    localStorage.setItem('whatsnew.seen', '9.9.9');
    window.__gbWxAuto = true; // browser tests start without the automatic weather
  });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  // the book is put in while another page is open, so only the book page that opens next asks
  await page.goto('./#/flow');
  await expect(page.locator('main')).toBeVisible();
  await page.evaluate(async (book) => {
    const db = await new Promise((res, rej) => {
      const r = indexedDB.open('pack-generator');
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
    await new Promise((res, rej) => {
      const tx = db.transaction(['settings'], 'readwrite');
      tx.objectStore('settings').put({ key: 'gipfelbuch', value: book });
      tx.oncomplete = res;
      tx.onerror = () => rej(tx.error);
    });
    db.close();
  }, book);
  await page.goto('./#/flow/gipfelbuch?view=album');
  const main = page.locator('main');

  // the card of the place with a position gets the symbol of its newest visit; the place without one is never asked for
  await expect(main.locator('[data-gb-card="Testpass Wetter"] [data-gb-card-temp]')).toHaveAttribute('data-gb-card-sky', 'cloudsun');
  await expect(main.locator('[data-gb-card="Testpass Wetter"] [data-gb-card-temp]')).toContainText('18°');
  await expect.poll(async () => Object.keys((await readKey(page, 'gipfelbuch-wetter')) ?? {}).length).toBe(2);
  expect(asked.sort()).toEqual(['2024-07-21', '2026-08-14']);

  // the book is exactly as it was put in; the weather has its own record, the old temperatures of a visit stay
  expect(await readKey(page, 'gipfelbuch')).toEqual(book);
  const wx = await readKey(page, 'gipfelbuch-wetter');
  expect(wx).toEqual({
    gbv_wx1: { v: 2, tmin: 8, tmax: 18, mm: 0, code: 2, wind: 22 },
    gbv_wx2: { v: 2, tmin: 5, tmax: 12, mm: 4.2, code: 73, wind: 22 },
  });

  // a reload asks for nothing again
  await page.reload();
  await expect(main.locator('[data-gb-card="Testpass Wetter"]')).toBeVisible();
  expect(asked).toHaveLength(2);

  // the page of the place: sky, temperatures, rain and wind of each visit, no button «Weather» any more
  await main.locator('[data-gb-card="Testpass Wetter"] [data-gb-card-link]').click();
  await expect(page).toHaveURL(/#\/flow\/gipfelbuch\/gbp_wx1$/);
  const v1 = main.locator('[data-gp-visit="gbv_wx1"] [data-gp-wx]');
  await expect(v1).toContainText(T('Partly cloudy|sky'));
  await expect(v1).toContainText('8 – 18 °C');
  await expect(v1).toContainText(T('wind {kmh} km/h', { kmh: '22' }));
  await expect(main.locator('[data-gp-visit="gbv_wx2"] [data-gp-wx]')).toContainText(T('Snow|sky'));
  await expect(main.locator('[data-gp-getwx]')).toHaveCount(0);
  expect(errors).toEqual([]);
});
