// Gemeinsame Teile der fünf Einzelideen-Tests (Noah 25.10.2026 «bitte umsetzten und fortfahren», früher eine Datei «a-einzeln»):
// erfundene Daten (test_data_gtp_), die Uhr steht auf Freitag 9. Oktober 2026 (home0460-fixture.js).
import { homeFixture, tr, day } from './home0460-fixture.js';

export const T = tr('de');
export const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64');
export const phone = (info) => info.project.name === 'phone';
export const tap = (loc, info) => (phone(info) ? loc.tap() : loc.click());
export const noSideways = (page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
export const rows = (page, name) =>
  page.evaluate((n) => new Promise((ok) => {
    const r = indexedDB.open('pack-generator');
    r.onsuccess = () => {
      const q = r.result.transaction(n).objectStore(n).getAll();
      q.onsuccess = () => { r.result.close(); ok(q.result); };
    };
  }), name);
export const setting = async (page, key) => (await rows(page, 'settings')).find((s) => s.key === key)?.value;

export { day };
export function data() {
  const d = homeFixture();
  const set = (key, value) => {
    const row = d.tables.settings.find((x) => x.key === key);
    if (row) row.value = value;
    else d.tables.settings.push({ key, value });
  };
  set('merken', [{ id: 'test_data_gtp_bd', kind: 'birthday', area: 'birthday', text: 'test_data_gtp_ Mia', bday: { md: day(5).slice(5), year: 1990 }, gift: 'test_data_gtp_ Buch', contact: 'call', created: `${day(-5)}T08:00:00Z`, doneAt: null }]);
  set('alltag.people', [{ id: 'pe-1', name: 'test_data_gtp_ Alex', n: 1, unit: 'month', seen: day(-60), off: false, note: '', ideas: ['test_data_gtp_ Kaffee am See', 'test_data_gtp_ Velotour'] }]);
  d.tables.items.push(
    { id: 'test_data_gtp_jacke', name: 'test_data_gtp_ Jacke', category: 'onbike', weightG: 300, qty: 1, weightStatus: 'measured', carry: 'worn', defaultBag: null, ownership: 'owned', role: null, sets: [], kits: [], domains: ['bikepacking'] },
    { id: 'test_data_gtp_wish', name: 'test_data_gtp_ Tarp', category: 'sleep', weightG: 300, qty: 1, weightStatus: 'measured', carry: 'luggage', defaultBag: null, ownership: 'wishlist', role: null, sets: [], kits: [], domains: ['bikepacking'] },
  );
  return d;
}
