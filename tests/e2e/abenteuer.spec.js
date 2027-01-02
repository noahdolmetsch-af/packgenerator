// Bereich: Neuland, Träume und Abenteuer
// «Abenteuer» (Noah 29.11.2026 «1b 2b 3b 4a, alles als 1 Paket»): Touren › Abenteuer › Erlebt | Als Nächstes | Träume. Keep an adventure,
// the week in one row, «Los» (window with the parts, Undo), dreams with a trigger and the line «Your dream fits» on Heute.
// Fictional data only (home place, bike, forecast, air layers, calendar, rides, dreams); no real network.
import { test, expect } from './clock.js';
import { readFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import DE from '../../src/lib/i18n/de/index.js';
import { ready } from './settle.js';

const P = 'test_data_gtp_';
const T = (en, vars) => {
  const text = DE[en] ?? en.replace(/\|[a-z ]+$/, '');
  return vars ? text.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : text;
};
const base = JSON.parse(readFileSync(fileURLToPath(new URL('./fixture.json', import.meta.url)), 'utf8'));
const BIKE = { ...base.tables.bikes[0], name: `${P}Gravel` };
const ITEMS = base.tables.items.slice(0, 8).map((x) => ({ ...x, standard: true, owned: 'yes' }));
const HOME = { name: `${P}Zürich`, lat: 47.3769, lon: 8.5417 };
const SHOTS = process.env.SHOTS_DIR ?? null;
if (process.env.VH) test.use({ viewport: { width: 1440, height: Number(process.env.VH) } });
const shot = async (page, info, name, { keepNotes = false } = {}) => {
  if (!SHOTS) return;
  mkdirSync(SHOTS, { recursive: true });
  // the Undo notes would cover the picture: close them first
  const closes = page.getByRole('button', { name: T('Dismiss message'), exact: true });
  while (!keepNotes && (await closes.count()) > 0) {
    const n = await closes.count();
    await closes.first().click({ force: true });
    await expect(closes).toHaveCount(n - 1);
  }
  const bereich = page.locator('[data-vs-bereich]'); // the new row of «Vorschläge» is framed (Noah 01.12.2026: the new part in a frame)
  const framed = (await bereich.count()) > 0;
  if (framed) await bereich.evaluate((n) => ((n.style.outline = '3px solid #d6336c'), (n.style.outlineOffset = '4px')));
  const w = page.viewportSize();
  await page.screenshot({ path: `${SHOTS}/${name}-${w.width}x${w.height}.png` });
  if (framed) await bereich.evaluate((n) => ((n.style.outline = ''), (n.style.outlineOffset = '')));
};
const noSideways = async (page) => expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
/** the main button of an open window is fully inside the viewport (Never cut off) */
async function mainButtonInside(page, dlg) {
  const b = dlg.locator('button[type="submit"], button.hi').last();
  await b.scrollIntoViewIfNeeded();
  const r = await b.boundingBox();
  const v = page.viewportSize();
  expect(r.x).toBeGreaterThanOrEqual(0);
  expect(r.y).toBeGreaterThanOrEqual(0);
  expect(r.x + r.width).toBeLessThanOrEqual(v.width);
  expect(r.y + r.height).toBeLessThanOrEqual(v.height);
}

/** everything is made in the page, so the days follow the (fixed) clock of the test */
async function seed(page) {
  await page.evaluate(
    async ([home, bike, items]) => {
      const ymd = (d) => d.toLocaleDateString('sv-SE');
      const dayN = (n) => {
        const d = new Date();
        d.setDate(d.getDate() + n);
        return ymd(d);
      };
      // forecast: 16 days; day 1 dry (fog), day 3 and 6 wet
      const W = [[1, 7, 0, 10], [0, 6, 0, 5], [2, 9, 0.2, 20], [3, 8, 6, 90], [2, 8, 0, 15], [1, 6, 0, 10], [3, 7, 4, 80]];
      const days = Array.from({ length: 16 }, (_, i) => {
        const [min, max, rainMm, rainPct] = W[i] ?? [2, 8, 0, 10];
        return { date: dayN(i), min, max, rainMm, rainPct };
      });
      // air layers: 3 days of hours from local midnight; tomorrow 9–15 h a fog deck to about 900 m with clear sky above
      const Z = { 1000: 110, 975: 330, 950: 550, 925: 780, 900: 1000, 850: 1500, 800: 2000, 700: 3000, 600: 4200 };
      const FOG = { rh: { 1000: 98, 975: 98, 950: 97, 925: 96, 900: 40 }, t: { 1000: 3, 975: 2.5, 950: 2, 925: 1, 900: 9 } };
      const CLEAR = { rh: { 1000: 60, 975: 55, 950: 50, 925: 45, 900: 40 }, t: { 1000: 6, 975: 4, 950: 3, 925: 1, 900: -1 } };
      const mid = new Date(`${dayN(0)}T00:00:00`);
      const offset = -mid.getTimezoneOffset() * 60;
      const hours = Array.from({ length: 72 }, (_, i) => {
        const d = Math.floor(i / 24);
        const h = i % 24;
        const fog = d === 1 && h >= 7 && h <= 16;
        const air = fog ? FOG : CLEAR;
        const lay = Object.keys(Z).map((l) => [Z[l], air.t[l] ?? -5 - (3000 - Z[l]) / 1000, air.rh[l] ?? 30]);
        return { ms: mid.getTime() + i * 36e5, t: fog ? 3.5 : 6, rh: fog ? 98 : 60, low: fog ? 100 : 5, mid: 0, high: 0, vis: fog ? 600 : 20000, lay };
      });
      const events = [{ id: `${home.name}|e1`, gid: 'e1', cal: `${home.name}cal`, title: `${home.name}Termin`, allDay: false, day: dayN(1), lastDay: dayN(1), start: `${dayN(1)}T08:00:00+01:00`, end: `${dayN(1)}T10:00:00+01:00`, busy: true }];
      const rides = [
        { id: 'r-1', date: dayN(-2), time: '09:10', km: 62, name: `${home.name} Albis-Runde`, type: 'ride', gear: '', source: 'strava', hm: 900 },
        { id: 'r-2', date: dayN(-5), time: '10:00', km: 34, name: `${home.name} Seerunde`, type: 'ride', gear: '', source: 'strava', hm: 300 },
      ];
      const dreams = {
        dreams: [
          { id: 'd1', title: `${home.name} Über dem Nebel`, kind: 'hills', days: 1, note: '', url: '', at: new Date().toISOString(), ausloeser: { nebel: true, nebelUnter: 1000, stunden: 0, vor: '', form: false } },
          { id: 'd2', title: `${home.name} Furka und Grimsel`, kind: 'alps', days: 3, note: '', url: '', at: new Date().toISOString() },
          { id: 'd3', title: `${home.name} Jura-Überquerung`, kind: 'hills', days: 2, note: '', url: '', at: new Date().toISOString() },
        ],
      };
      const rows = {
        settings: [{ key: 'homePlace', value: home }, { key: 'dreams', value: dreams }],
        meta: [
          { key: 'homeForecast', fetchedAt: new Date().toISOString(), place: home, days },
          { key: `wx-profil:${home.lat.toFixed(2)},${home.lon.toFixed(2)}`, at: Date.now(), place: { lat: home.lat, lon: home.lon }, elev: 410, offset, hours },
        ],
        gEvents: events,
        rides,
        bikes: [bike],
        items,
      };
      await new Promise((ok, bad) => {
        const r = indexedDB.open('pack-generator');
        r.onerror = () => bad(r.error);
        r.onsuccess = () => {
          const names = Object.keys(rows);
          const tx = r.result.transaction(names, 'readwrite');
          for (const n of names) for (const row of rows[n]) tx.objectStore(n).put(row);
          tx.oncomplete = () => (r.result.close(), ok());
          tx.onerror = () => bad(tx.error);
        };
      });
    },
    [HOME, BIKE, ITEMS],
  );
}

test('Adventures: tab with three chips, keep an adventure, the week, Go, trigger and the line on Heute', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (r) => r.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./');
  await ready(page);
  await seed(page);
  await page.reload();
  await ready(page);

  // 1. Heute: one calm line, the dream with the fog trigger fits tomorrow (fog is in the data for tomorrow)
  const line = page.locator('[data-traum-passt]');
  await expect(line).toBeVisible({ timeout: 30000 });
  await expect(line).toContainText(T('Your dream «{name}» fits tomorrow', { name: `${P}Zürich Über dem Nebel` }));
  await noSideways(page);
  await line.scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy(0, 160));
  await shot(page, info, 'A0-heute');

  // 2. Touren: the second tab is «Abenteuer» with the chips Erlebt, Vorschläge (with «Für heute», the old «Als Nächstes»), Träume und Wünsche
  await page.goto('./#/trips/abenteuer');
  await ready(page);
  await expect(page.locator('[data-abenteuer-erlebt]')).toBeVisible();
  // a tab or a chip has no path line of its own (Test «App aus einem Guss» F1): the place stands in the bar, the chip is marked below the title
  await expect(page.locator('main nav[data-pfadzeile]')).toHaveCount(0);
  // On the phone the chips Erlebt, Vorschläge, Träume und Wünsche stand under the title; on the computer the side bar lists «Abenteuer» (that is «Erlebt») with the two sub-entries (PR 2175/2198); «Als Nächstes» is «Für heute» in Vorschläge since 02.01.2027 (Noah «1-5a», Frage 2a)
  const phone = info.project.name === 'phone';
  for (const name of phone ? ['Adventures|tab', 'Lived|tab', 'Suggestions|tab', 'Dreams and wishes|tab'] : ['Adventures|tab', 'Suggestions|tab', 'Dreams and wishes|tab']) await expect(page.getByRole('link', { name: T(name), exact: true }).first()).toBeVisible();
  await expect(page.getByRole('link', { name: T('Up next|tab'), exact: true })).toHaveCount(0);

  // 3. Erlebt: keep a ride with a name; it lands in the adventure year; a ride kept is no longer offered
  await expect(page.locator('[data-festhalten-ride]')).toHaveCount(2);
  await page.locator('[data-festhalten-ride="r-1"]').click();
  const fs = page.locator('[data-festhalten-sheet]');
  await expect(fs).toBeVisible();
  await expect(fs.locator('#fh-name')).toHaveValue(`${P}Zürich Albis-Runde`);
  await fs.locator('#fh-name').fill(`${P}Nebelmeer über dem Albis`);
  await fs.locator('#fh-note').fill('Kalt, klar, Sonne ab 700 m.');
  await fs.getByRole('radio', { name: T('Yes'), exact: true }).click();
  await noSideways(page);
  await mainButtonInside(page, fs);
  await shot(page, info, 'A1-festhalten-fenster');
  await fs.getByRole('button', { name: T('Done'), exact: true }).click();
  await expect(fs).toBeHidden();
  await expect(page.locator('[data-album-item]')).toHaveCount(1);
  await expect(page.locator('[data-abenteuer-album]')).toContainText(`${P}Nebelmeer über dem Albis`);
  await expect(page.locator('[data-festhalten-ride]')).toHaveCount(1);
  await noSideways(page);
  await shot(page, info, 'A2-erlebt');

  // 4. Für heute (the old «Als Nächstes», same address): 7 days, tomorrow is the fog sea day and the best one
  await page.goto('./#/trips/abenteuer/naechstes');
  await ready(page);
  // F2: the page has its own name as title; a tab page shows no path line above it (one level per page)
  await expect(page.locator('.vhead h1').first()).toHaveText(T('For today|vs'));
  await expect(page.locator('[data-vs-bereich-btn="heute"]')).toHaveAttribute('aria-pressed', 'true'); // one switch of the area «Vorschläge»
  await expect(page.locator('.vhead .crumbs')).toHaveCount(0);
  const week = page.locator('[data-woche-streifen]');
  await expect(week.locator('button')).toHaveCount(7, { timeout: 30000 });
  await expect(week.locator('button.best')).toHaveCount(1);
  await expect(week.locator('button.best')).toHaveAttribute('data-kind', 'nebel');
  await expect(week.locator('button[data-kind="nass"]')).toHaveCount(2);
  await expect(page.locator('[data-los-karte]')).toContainText(T('Fog sea ride|abenteuer'));
  await noSideways(page);
  await shot(page, info, 'A3-als-naechstes');

  // 5. «Go»: the window lists what is made; take the reminder off; set up; the trip exists; Undo takes it back
  await page.locator('[data-los-go]').click();
  const los = page.locator('[data-los-sheet]');
  await expect(los).toBeVisible();
  await expect(los.locator('[data-los-part]')).toHaveCount(2);
  await mainButtonInside(page, los);
  await noSideways(page);
  await shot(page, info, 'A4-los-fenster');
  await los.locator('[data-los-part="remind"] input').uncheck();
  await los.getByRole('button', { name: T('Set up|los'), exact: true }).click();
  await expect(los).toBeHidden();
  await expect(page.locator('[data-los-made]')).toBeVisible();
  const trips = await page.evaluate(() => new Promise((ok) => { const r = indexedDB.open('pack-generator'); r.onsuccess = () => { const q = r.result.transaction('trips').objectStore('trips').getAll(); q.onsuccess = () => ok(q.result.map((t) => ({ title: t.title, startDate: t.startDate, hours: t.hours }))); }; }));
  expect(trips.filter((t) => t.title.includes(T('Fog sea ride|abenteuer')))).toHaveLength(1);
  const merken = await page.evaluate(() => new Promise((ok) => { const r = indexedDB.open('pack-generator'); r.onsuccess = () => { const q = r.result.transaction('settings').objectStore('settings').get('merken'); q.onsuccess = () => ok(q.result?.value ?? []); }; }));
  expect(merken).toHaveLength(0); // the reminder was taken off
  await shot(page, info, 'A5-angelegt', { keepNotes: true });
  await page.getByRole('button', { name: T('Undo'), exact: true }).first().click();
  await expect(page.locator('[data-los-made]')).toHaveCount(0);

  // 6. a dream with a trigger: the card says it fits; the window of the trigger; a second dream gets a trigger
  const card = page.locator('[data-traum-ausloeser]');
  await expect(card.locator('[data-ausloeser-row="d1"]')).toContainText(T('Fits {day}', { day: '' }).trim().split(' ')[0]);
  await card.locator('[data-ausloeser-set="d2"]').click();
  const au = page.locator('[data-ausloeser-sheet]');
  await expect(au).toBeVisible();
  await au.locator('[data-au="zeit"] input').check();
  await au.locator('#au-std').fill('8');
  await mainButtonInside(page, au);
  await noSideways(page);
  await shot(page, info, 'A6-ausloeser-fenster');
  await au.getByRole('button', { name: T('Save'), exact: true }).click();
  await expect(au).toBeHidden();
  await expect(card.locator('[data-ausloeser-row="d2"]')).toBeVisible();
  await shot(page, info, 'A7-traeume-karte');

  // 7. Träume: the old page and its address still work
  await page.goto('./#/trips/dreams');
  await ready(page);
  await expect(page.locator('[data-page="dreams"]')).toBeVisible();
  expect(errors).toEqual([]);
});
