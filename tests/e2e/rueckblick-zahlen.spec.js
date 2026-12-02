// Bereich: Gipfelbuch und Rückblick
// Noah 01.12.2026 «1a 2a»: the lines of a saved Rückblick name the numbers: what you carried for nothing, in grams
// (group «Gepäck und Velo»), and, when you booked what you used up, how much of the food was eaten (group
// «Unterwegs»). No count typed, no food line. German UI, phone 390 and desktop 1440, fictional data.
import { test, expect } from './clock.js';
import DE from '../../src/lib/i18n/de/index.js';
import { openHome, homeFixture } from './home0460-fixture.js';

const T = (en, vars) => (DE[en] ?? en).replace(/\{(\w+)\}/g, (m, k) => vars?.[k] ?? m);
const TRIP = 'test_data_gtp_Napf';

function data({ booked }) {
  const d = JSON.parse(JSON.stringify(homeFixture()));
  const tb = d.tables;
  const base = tb.items[3];
  tb.items.push(
    { ...base, id: 'FD01', name: 'test_data_gtp_ Bar', nameDe: 'test_data_gtp_ Riegel', category: 'food', weightG: 60, qty: 1 },
    { ...base, id: 'FD02', name: 'test_data_gtp_ Gel', nameDe: 'test_data_gtp_ Gel', category: 'food', weightG: 40, qty: 1 },
  );
  tb.trips = tb.trips.map((x) => (x.id === TRIP ? { ...x, entries: [...x.entries.filter((e) => !/^FD/.test(e.itemId)), { itemId: 'FD01', slot: 'seat', qty: 4, packed: true }, { itemId: 'FD02', slot: 'seat', qty: 4, packed: true }], ...(booked ? { used: { FD01: 3, FD02: 2 } } : {}) } : x));
  tb.debriefs = tb.debriefs.map((b) => (b.tripId === TRIP ? { ...b, items: { EL02: 'unused', EL03: 'unused' } } : b));
  return d;
}

const line = (page, group) => page.locator(`section.grp[data-group="${group}"] .gl`);

for (const booked of [true, false]) {
  test(`Rueckblick lines: grams not used${booked ? ' and food eaten' : ', no food line without a booked count'}`, async ({ page, context }, info) => {
    await openHome(page, context, info, { data: data({ booked }), hour: 9 });
    await page.goto(`./#/debrief/${TRIP}`);
    // the line fills in when the data has loaded: wait for the new text, then read the other group
    await expect(line(page, 'pack')).toHaveText(/2 Teile nicht gebraucht, \d+ g umsonst mitgetragen/, { timeout: 60000 });
    const way = line(page, 'way');
    await expect(way).toContainText(T('Food and drink'));
    if (booked) await expect(way).toContainText(T('Food: {used} of {n} items eaten', { used: 5, n: 8 }));
    else await expect(way).not.toContainText(/Essen: \d/);
  });
}
