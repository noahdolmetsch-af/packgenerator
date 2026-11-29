// «Gemeinden abhaken» Paket 2 (Noah 27.11.2026 «1a 2b 3a 4a 5a»): Touren › Träume › Neue Gemeinden ranks the tours by new municipalities,
// with the time window half day, whole day, weekend. Reached from the goal card on Neuland and from Dreams. Fictional data only.
import { test, expect } from './clock.js';
import { mkdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import DE from '../../src/lib/i18n/de/index.js';
import { ready } from './settle.js';

const P = 'test_data_gtp_';
const base = JSON.parse(readFileSync(fileURLToPath(new URL('./fixture.json', import.meta.url)), 'utf8'));
const BIKE = base.tables.bikes[0];
// a fictional round as the bike router would answer it: out east of Zurich and back
const ROUND = {
  type: 'FeatureCollection',
  features: [{ type: 'Feature', properties: { 'track-length': '38200', 'filtered ascend': '520', 'total-time': '9000' }, geometry: { type: 'LineString', coordinates: [[8.5417, 47.3769, 410], [8.65, 47.35, 460], [8.72, 47.37, 500], [8.7, 47.33, 480], [8.6, 47.3, 440], [8.5417, 47.3769, 410]] } }],
};
const today = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' });
const SHOTS = process.env.SHOTS_DIR ?? null;
const shot = async (page, info, name) => {
  if (!SHOTS) return;
  mkdirSync(SHOTS, { recursive: true });
  await page.screenshot({ path: `${SHOTS}/${name}-${info.project.name === 'phone' ? '390' : '1440'}.png` });
};
const LINE = [[47.3769, 8.5417], [47.35, 8.56], [47.32, 8.58], [47.29, 8.6], [47.26, 8.63]];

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

test('New municipalities: tours by new municipalities, time window, open a tour', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (r) => r.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./');
  await ready(page);
  await put(page, 'trips', [{ id: `${P}see`, title: `${P}Seerunde`, domain: 'bikepacking', startDate: today(), days: 1, status: 'done', entries: [], route: { name: `${P}See`, km: 30, line: LINE } }]);

  // the way in from the goal card on Neuland
  await page.goto('./#/neuland');
  await page.reload();
  await ready(page);
  const tours = page.locator('[data-gemeinden-ziel] [data-gz-tours]');
  await expect(tours).toBeVisible({ timeout: 20000 });
  await tours.click();
  await expect.poll(() => page.evaluate(() => location.hash)).toBe('#/trips/gemeinden');

  const root = page.locator('[data-neue-gemeinden]');
  await expect(root).toBeVisible();
  await expect(root.locator('h1')).toContainText(DE['New municipalities']);
  const list = root.locator('[data-ng-list]');
  await expect(list).toBeVisible({ timeout: 30000 });
  const cards = list.locator('[data-ng-tour]');
  expect(await cards.count()).toBeGreaterThan(0);
  // the first card has the most new municipalities
  const counts = await cards.evaluateAll((els) => els.map((e) => Number(e.querySelector('[data-ng-fresh]').getAttribute('data-ng-fresh'))));
  expect(counts[0]).toBeGreaterThan(0);
  expect([...counts].sort((a, b) => b - a)).toEqual(counts);
  await expect(cards.first().locator('[data-ng-names]')).not.toBeEmpty();
  await expect(cards.first().locator('[data-ng-trip]')).toContainText(DE['a rough guess']);
  await shot(page, info, 'NG1-liste');

  // a time window: only weekend tours (two or three stages) or an honest empty page; «Alle» brings the list back
  await root.locator('[data-ng-win="weekend"]').click();
  await expect(root.locator('[data-ng-win="weekend"]')).toHaveAttribute('aria-pressed', 'true');
  const weekend = await list.locator('[data-ng-tour]').count();
  if (weekend) await expect(list.locator('[data-ng-tour]').first()).toContainText(/Etappen/);
  await root.locator('[data-ng-win="any"]').click();
  await expect(list.locator('[data-ng-tour]').first()).toBeVisible();

  // the window is kept
  await root.locator('[data-ng-win="half"]').click();
  await expect(root.locator('[data-ng-win="half"]')).toHaveAttribute('aria-pressed', 'true'); // shown after the setting is saved
  await page.reload();
  await ready(page);
  await expect(page.locator('[data-ng-win="half"]')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('[data-ng-win="any"]').click();
  await expect(page.locator('[data-ng-win="any"]')).toHaveAttribute('aria-pressed', 'true');

  // a tap on a card opens the tour in the tour suggestions
  const first = page.locator('[data-ng-tour]').first();
  await expect(first).toBeVisible();
  const id = await first.getAttribute('data-ng-tour');
  await first.locator('a').click();
  await expect.poll(() => page.evaluate(() => location.hash)).toBe(`#/trips/vorschlaege/${id}`);

  // the other way in: Dreams
  await page.goto('./#/trips/dreams');
  await ready(page);
  await expect(page.locator('[data-dreams-gemeinden]')).toBeVisible();
  expect(errors).toEqual([]);
});

test('New municipalities: a round planned for you, sport, no weekend round, plan as a trip', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const asked = [];
  await context.route(/brouter\.de/, (r) => (asked.push(r.request().url()), r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(ROUND) })));
  await context.route(/^https?:\/\/(?!localhost[:/])(?!brouter\.de)/, (r) => r.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./#/trips/gemeinden');
  await ready(page);
  await put(page, 'settings', [{ key: 'homePlace', value: { name: `${P}Zürich`, lat: 47.3769, lon: 8.5417 } }]);
  await put(page, 'bikes', [BIKE]);
  await page.reload();
  await ready(page);

  const card = page.locator('[data-ng-round]');
  await expect(card).toBeVisible({ timeout: 30000 });
  await expect(card).toContainText(`${P}Zürich`);
  expect(asked).toHaveLength(0); // nothing is asked before the tap
  await card.locator('[data-ng-plan]').click();
  const result = card.locator('[data-ng-result]');
  await expect(result).toBeVisible({ timeout: 30000 });
  await expect(result).toContainText('38 km');
  await expect(result).toContainText('520');
  expect(Number(await result.locator('[data-ng-result-fresh]').getAttribute('data-ng-result-fresh'))).toBeGreaterThan(0);
  expect(asked).toHaveLength(1);
  expect(asked[0]).toContain('profile=mtb');
  expect(asked[0]).toContain('lonlats=8.54170,47.37690|');
  await shot(page, info, 'NG2-runde');

  // another sport: the list of mountain bike tours goes, the round stays and asks the road bike profile
  await page.locator('[data-ng-sport="road"]').click();
  await expect(page.locator('[data-ng-list]')).toHaveCount(0);
  await expect(page.locator('[data-ng-hint]')).toContainText(DE['Our list holds mountain bike tours only. For this sport the app plans a round for you.']);
  await card.locator('[data-ng-plan]').click();
  await expect(card.locator('[data-ng-result]')).toBeVisible();
  await expect.poll(() => asked.length).toBe(2);
  expect(asked[1]).toContain('profile=fastbike');
  await shot(page, info, 'NG3-rennvelo');

  // a weekend has no round
  await page.locator('[data-ng-win="weekend"]').click();
  await expect(card.locator('[data-ng-round-none]')).toBeVisible();
  await expect(card.locator('[data-ng-plan]')).toHaveCount(0);

  // back to the mountain bike and a day: plan it as a trip
  await page.locator('[data-ng-sport="mtb"]').click();
  await page.locator('[data-ng-win="any"]').click();
  await expect(page.locator('[data-ng-list]')).toBeVisible({ timeout: 20000 });
  await card.locator('[data-ng-plan]').click();
  await expect(card.locator('[data-ng-round-trip]')).toBeVisible();
  await card.locator('[data-ng-round-trip]').click();
  await expect.poll(() => page.evaluate(() => location.hash)).toContain('#/pack');
  const trip = await page.evaluate(
    () =>
      new Promise((ok) => {
        const r = indexedDB.open('pack-generator');
        r.onsuccess = () => {
          const q = r.result.transaction('trips').objectStore('trips').getAll();
          q.onsuccess = () => (r.result.close(), ok(q.result.map((x) => ({ title: x.title, km: x.route?.km ?? null }))));
        };
      }),
  );
  const made = trip.find((x) => x.title?.includes(DE['Round for new municipalities: +{n}'].split('+')[0]));
  expect(made).toBeTruthy();
  expect(made.km).toBeGreaterThan(5);
  expect(errors).toEqual([]);
});

test('New municipalities: the real timetable on a tap, there and back', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const asked = [];
  const conn = (dep, arr) => ({ from: { departure: `2026-11-29T${dep}:00+0100`, station: { name: 'Zürich HB' }, platform: '31' }, to: { arrival: `2026-11-29T${arr}:00+0100`, station: { name: 'Ziel' } }, duration: '00d01:20:00', transfers: 1, sections: [{ journey: { category: 'IR', number: '15' } }] });
  await context.route(/transport\.opendata\.ch/, (r) => {
    const url = r.request().url();
    asked.push(url);
    const body = url.includes('/locations') ? { stations: [{ id: String(8500000 + Math.round(Number(new URL(url).searchParams.get('x')) * 100)), name: 'Bahnhof', distance: 400 }] } : { connections: [conn('08:02', '09:22'), conn('08:32', '09:52')] };
    return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
  });
  await context.route(/^https?:\/\/(?!localhost[:/])(?!transport\.opendata\.ch)/, (r) => r.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./#/trips/gemeinden');
  await ready(page);
  await put(page, 'settings', [{ key: 'homePlace', value: { name: `${P}Zürich`, lat: 47.3769, lon: 8.5417 } }]);
  await page.reload();
  await ready(page);

  const card = page.locator('[data-ng-tour]').first();
  await expect(card).toBeVisible({ timeout: 30000 });
  expect(asked).toHaveLength(0); // nothing is asked before the tap
  await card.locator('[data-ng-train]').click();
  await expect(card.locator('[data-ng-train-leg="out"]')).toContainText('08:02 → 09:22');
  await expect(card.locator('[data-ng-train-leg="out"]')).toContainText(DE['There|train']);
  await expect(card.locator('[data-ng-train-note]')).toBeVisible();
  // a tour that ends elsewhere also shows the way back
  const oneWay = (await card.locator('.th small').textContent()).includes(DE['One way|tour']);
  await expect(card.locator('[data-ng-train-leg="back"]')).toHaveCount(oneWay ? 1 : 0);
  expect(asked.some((u) => u.includes('/connections'))).toBe(true);
  await shot(page, info, 'NG4-fahrplan');
  expect(errors).toEqual([]);
});
