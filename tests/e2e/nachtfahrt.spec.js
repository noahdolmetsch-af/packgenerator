// Lange Nachtfahrt auf der Tour-Seite (Noah 29.11.2026 «2a 3a 4a»): Hinweis zum vollen Flaschenhalter, Akkudauer der Lichter
// gegen die Dunkelheit der Tour, Verpflegungszeile aus dem Verpflegungsplan. Erfundene Daten.
// Bereich: Packen
import { test, expect } from './clock.js';
import { openHome, homeFixture, trip, day, base } from './home0460-fixture.js';

const PLAN = 'test_data_gtp_Nacht';
const N = 121;
const line = Array.from({ length: N }, (_, i) => [47.2 + Math.sin((i / (N - 1)) * Math.PI * 2) * 0.35, 7.9 + (Math.cos((i / (N - 1)) * Math.PI * 2) - 1) * 0.5]);
const profile = Array.from({ length: 269 }, (_, k) => [k, 450 + Math.round(Math.max(0, Math.sin(k / 30)) * 200)]);
const route = { name: 'test_data_gtp_ Neuland-Runde', km: 268, gainM: 2057, lossM: 2057, start: { lat: line[0][0], lon: line[0][1] }, end: { lat: line.at(-1)[0], lon: line.at(-1)[1] }, line, profile };
const PACE = { kmh: 24, climbMh: 700, n: 12 }; // your own pace from 12 rides: the card counts with it (Noah 30.11.2026 «1a»)
const LIGHTS = [
  { id: 'f', name: 'test_data_gtp_ Frontlicht', left: 'full', mode: 'hi', modes: [{ id: 'lo', name: 'Eco', pct: 5, min: 60 }, { id: 'hi', name: 'Max', pct: 25, min: 60 }], charge: { pct: 20, min: 23 } },
  { id: 'r', name: 'test_data_gtp_ Ruecklicht', left: 'full', mode: 'a', modes: [{ id: 'a', name: '', pct: 4, min: 60 }], charge: null },
];

test('Nachtfahrt: voller Flaschenhalter, Akkudauer der Lichter, Verpflegung', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const d = homeFixture();
  d.tables.containers.push({ id: 'bag-cage1', name: 'test_data_gtp_ Flaschenhalter (Unterrohr)', slot: 'cage1', volumeL: 0.75 }, { id: 'bag-cage2', name: 'test_data_gtp_ Flaschenhalter (Sitzrohr)', slot: 'cage2', volumeL: 0.75 });
  d.tables.items.push({ id: 'BO01', name: 'test_data_gtp_ Trinkflasche 0.75 L', category: 'food', weightG: 90, qty: 1, weightStatus: 'measured', carry: 'luggage', defaultBag: null, ownership: 'owned', role: null, sets: [], kits: [], domains: ['bikepacking'], waterL: 0.75 });
  d.tables.items.push({ id: 'RG10x', name: 'test_data_gtp_ Night glasses', category: 'rain', weightG: 30, qty: 1, weightStatus: 'measured', carry: 'body', defaultBag: null, ownership: 'owned', role: null, sets: [], kits: [], domains: ['bikepacking'] });
  d.tables.settings.push({ key: 'pace', value: PACE });
  const gear = base.tables.items.filter((i) => !/^TA/.test(i.id)).slice(0, 12).map((i) => ({ itemId: i.id, slot: 'cage1', qty: 1, packed: false }));
  d.tables.trips = [
    trip('Nacht', day(0), { days: 1, hours: 20, rideStart: ['17:00'], route, title: 'test_data_gtp_ Neuland-Runde', setup: { seat: null, frame: null, top: null, cage1: 'bag-cage1', cage2: 'bag-cage2' }, entries: [...gear, { itemId: 'BO01', slot: 'cage2', qty: 2, packed: false }] }),
    ...d.tables.trips.filter((x) => !/Herbstrunde|TEST-Runde/.test(x.title)),
  ];
  await context.addInitScript(([id, lights]) => { localStorage.setItem('pack.currentTrip', id); localStorage.setItem('pg-live-lights', JSON.stringify(lights)); }, [PLAN, LIGHTS]);
  await openHome(page, context, info, { data: d, hour: 9 });
  await page.goto('./#/pack');
  await expect(page.locator('section.rc')).toBeVisible();

  // 12 things in a bottle cage: the hint asks for a bag
  await expect(page.locator('[data-cage-crowded="cage1"]')).toBeVisible();
  await expect(page.locator('[data-cage-crowded="cage2"]')).toHaveCount(0);

  // the food line counts 20 riding hours (not 10): 60 g per hour = 1200 g, the bottles carry 1.5 L
  const food = page.locator('[data-food-line]');
  await expect(food).toBeVisible();
  await expect(food).toContainText(/1.?200/);
  await expect(food).toContainText('1.5');

  // the lights: the front light on Max does not last the dark hours, the rear one does; no double line for the reflective strip
  const sky = page.locator('[data-sky="light"]');
  await expect(sky).toBeVisible();
  const lights = sky.locator('[data-sky-light]');
  await expect(lights).toHaveCount(2);
  await expect(sky.locator('[data-sky-light="short"]')).toHaveCount(1);
  await expect(sky.locator('[data-sky-light="ok"]')).toHaveCount(1);
  const wants = await sky.locator('.sk-want li').allTextContents();
  expect(new Set(wants).size).toBe(wants.length);
  // the yellow night glasses stand under the dark, though they sit in the category «rain»
  await expect(sky.locator('.sk-want li').filter({ hasText: /Night glasses|Nachtbrille/ })).toHaveCount(1);

  // one riding time: the card of the route counts with your pace, like the line «Riding hours» (20 h 10 at the standard guess)
  const min = Math.round(((route.km / PACE.kmh + route.gainM / PACE.climbMh) * 60) / 10) * 10; // the same rule as pack/tourpace.js (tests/tourpace.test.js)
  const text = min % 60 ? `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, '0')}` : `${Math.floor(min / 60)} h`;
  await expect(page.locator('section.rc .nums li').filter({ hasText: text })).toHaveCount(1);

  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  expect(errors).toEqual([]);
});
