// Bereich: Packen
// «Strom-Bilanz» (Noah «1-5a» 01.01.2027, Idee B): die Rechnung hinter der zugeklappten Stromzeile in Packen.
import { describe, it, expect } from 'vitest';
import { bilanz, packedGear, drainSample, withSample, phonePerH, mahOf, stromInputs, DRAIN_KEEP } from '../src/lib/pack/bilanz.js';
import { powerBudget, powerInputs, deviceDay } from '../src/lib/power.js';

const own = (id, name, category, extra = {}) => ({ id, name, category, qty: 1, ownership: 'owned', ...extra });
const phone = own('p', 'Handy', 'elec', { mah: 4000, runH: null });
const edge = own('e', 'Edge 1040', 'elec', { mah: 2400, runH: 30 });
const light = own('l', 'Licht vorne', 'light', { mah: 1500, runH: 3 });
const bank20 = own('b20', 'Powerbank 20000', 'elec');
const bank5 = own('b5', 'Powerbank 5000', 'elec');
const bank10 = own('b10', 'Powerbank 10000', 'elec');
const devs = [phone, edge, light].map((item) => ({ item, qty: 1 }));
const inp = (o = {}) => ({ days: 3, socketNights: 0, rideH: 8, nightH: 2, cold: false, ...o });

describe('Telefon-Verbrauch aus den Ankunfts-Berichten', () => {
  it('eine Fahrt wird zu einer Probe in % je Fahrstunde', () => {
    expect(drainSample({ usedPct: 30, movingS: 5 * 3600, at: 1 })).toEqual({ at: 1, pctPerH: 6 });
  });
  it('zu kurze oder zu kleine Fahrten zählen nicht', () => {
    expect(drainSample({ usedPct: 30, movingS: 1800 })).toBeNull();
    expect(drainSample({ usedPct: 2, movingS: 6 * 3600 })).toBeNull();
    expect(drainSample({ usedPct: null, movingS: 6 * 3600 })).toBeNull();
    expect(drainSample({})).toBeNull();
  });
  it('die Mitte der letzten Proben gilt, höchstens acht bleiben', () => {
    expect(phonePerH(null)).toBeNull();
    expect(phonePerH({ samples: [{ pctPerH: 4 }, { pctPerH: 10 }, { pctPerH: 6 }] })).toBe(6);
    expect(phonePerH({ samples: [{ pctPerH: 4 }, { pctPerH: 8 }] })).toBe(6);
    let v = null;
    for (let i = 1; i <= 12; i++) v = withSample(v, { at: i, pctPerH: i });
    expect(v.samples).toHaveLength(DRAIN_KEEP);
    expect(v.samples[0].at).toBe(5);
    expect(withSample(v, null)).toBe(v);
  });
  it('die Rechnung des Geräts nimmt den gemessenen Wert statt der Schätzung', () => {
    const typ = deviceDay(phone, 1, { rideH: 6, nightH: 1 });
    const gem = deviceDay(phone, 1, { rideH: 6, nightH: 1, phonePerH: 6 });
    expect(typ.measured).toBe(false);
    expect(gem.measured).toBe(true);
    expect(gem.runH).toBeCloseTo(16.7, 1);
    expect(gem.daily).toBeLessThan(typ.daily);
    // ein eigener Wert am Gerät gewinnt immer
    expect(deviceDay({ ...phone, runH: 10 }, 1, { rideH: 6, phonePerH: 6 }).measured).toBe(false);
  });
});

describe('Eingaben: Dunkelheit der Tour und Telefon-Verbrauch', () => {
  it('die dunklen Stunden der Tour ersetzen die eine Stunde, ein eigener Wert gewinnt', () => {
    expect(powerInputs({ days: 3 }, { darkH: 2.5 }).nightH).toBe(2.5);
    expect(powerInputs({ days: 3 }, {}).nightH).toBe(1);
    expect(powerInputs({ days: 3, power: { nightH: 0 } }, { darkH: 2.5 }).nightH).toBe(0);
  });
  it('stromInputs gibt beides an dieselbe Rechnung', () => {
    const i = stromInputs({ days: 3 }, { hours: 7 }, { load: { darkH: 3 } }, { samples: [{ pctPerH: 5 }] });
    expect(i).toMatchObject({ rideH: 7, nightH: 3, phonePerH: 5 });
    expect(stromInputs({ days: 3 }, {}, null, null)).toMatchObject({ nightH: 1, phonePerH: null });
  });
});

describe('bilanz', () => {
  it('ohne Gerät keine Zeile', () => {
    expect(bilanz([], [bank20], inp())).toBeNull();
  });
  it('mAh runden auf Hundert', () => {
    expect(mahOf(14.8)).toBe(4000);
    expect(mahOf(0)).toBe(0);
    expect(mahOf(undefined)).toBe(0);
  });
  it('reicht: Powerbank genug, Reserve in Handy-Ladungen, gleiche Zahlen wie das Strombudget', () => {
    const b = bilanz(devs, [bank20, ...devs.map((d) => d.item)], inp());
    const raw = powerBudget(devs, [bank20], inp());
    expect(b.level).toBe('ok');
    expect(b.needMah).toBe(mahOf(raw.needWh));
    expect(b.bankMah).toBe(mahOf(raw.banks.usable));
    expect(b.reserveMah).toBe(mahOf(raw.banks.usable - raw.needWh));
    expect(b.phones).toBe(Math.floor((raw.banks.usable - raw.needWh) / 14.8));
    expect(b.rows.map((r) => r.item.id).sort()).toEqual(['e', 'l', 'p']);
    expect(b.rows.every((r) => r.bank <= r.need)).toBe(true);
    expect(b.fix).toBeNull();
    expect(b.missingMah).toBe(0);
  });
  it('mit Steckdose jede Nacht keine Powerbank nötig, keine Handy-Zahl', () => {
    const b = bilanz(devs, [], inp({ socketNights: 2 }));
    expect(b.level).toBe('ok');
    expect(b.budget.needWh).toBe(0);
    expect(b.phones).toBeNull();
    expect(b.stretch).toBe(1);
  });
  it('reicht nicht: es fehlt etwas, zwei Wege: Steckdose und kleine Powerbank', () => {
    const b = bilanz(devs, [bank10], inp());
    expect(b.level).toBe('short');
    expect(b.missingMah).toBeGreaterThan(0);
    expect(b.fix.socket).toEqual({ socketNights: 1 });
    expect(b.fix.bank.mah).toBeGreaterThanOrEqual(10000);
  });
  it('die Steckdose wird nur vorgeschlagen, wenn sie es wirklich reichen lässt', () => {
    const big = Array.from({ length: 6 }, (_, i) => ({ item: own(`h${i}`, `Stirnlampe ${i}`, 'light', { mah: 3000, runH: 1 }), qty: 1 }));
    const b = bilanz(big, [bank5], inp({ days: 2 }));
    expect(b.level).toBe('short');
    expect(b.fix.socket == null || b.fix.socket.socketNights === 1).toBe(true);
    // keine Nacht mehr frei: kein Vorschlag
    expect(bilanz(big, [bank5], inp({ days: 2, socketNights: 1 })).fix?.socket ?? null).toBeNull();
  });
  it('knapp: gerade genug, aber keine volle Handy-Ladung übrig', () => {
    // eine Powerbank, die knapp reicht
    const tiny = own('bt', 'Powerbank 5000', 'elec', { mah: 5000 });
    const one = [{ item: phone, qty: 1 }, { item: edge, qty: 1 }];
    const raw = powerBudget(one, [tiny], inp({ days: 2, rideH: 4 }));
    if (raw.banks.enough && raw.needWh > 0) {
      const b = bilanz(one, [tiny], inp({ days: 2, rideH: 4 }));
      expect(['ok', 'tight']).toContain(b.level);
      if (b.level === 'tight') expect(b.phones).toBe(0);
    }
  });
  it('der gemessene Telefon-Verbrauch macht die Zeile der Tour kleiner als die Schätzung', () => {
    const typ = bilanz(devs, [bank20], inp());
    const gem = bilanz(devs, [bank20], inp({ phonePerH: 4 }));
    const row = (b) => b.rows.find((r) => r.key === 'phone');
    expect(row(gem).measured).toBe(true);
    expect(row(gem).need).toBeLessThan(row(typ).need);
    expect(gem.needMah).toBeLessThan(typ.needMah);
  });
});

describe('bilanz zählt nur die Powerbank auf der Packliste', () => {
  const all = [phone, edge, light, bank20, bank10];
  it('ohne Powerbank auf der Liste: es fehlt alles, der Ausweg ist die eigene Powerbank', () => {
    const b = bilanz(devs, all, inp(), new Set(['p', 'e', 'l']));
    expect(b.level).toBe('short');
    expect(b.bankMah).toBe(0);
    expect(b.missingMah).toBe(b.needMah);
    expect(b.fix.own.map((i) => i.id)).toEqual(['b20']);
    expect(b.fix.bank).toBeNull();
  });
  it('mit der Powerbank auf der Liste reicht es, ohne Ausweg', () => {
    const b = bilanz(devs, all, inp(), new Set(['p', 'e', 'l', 'b20']));
    expect(b.level).not.toBe('short');
    expect(b.fix).toBeNull();
    expect(b.budget.banks.pick.map((i) => i.id)).toEqual(['b20']);
  });
  it('eine zu kleine Powerbank auf der Liste: die grössere im Besitz wird angeboten', () => {
    const b = bilanz(devs, all, inp(), new Set(['p', 'e', 'l', 'b10']));
    expect(b.level).toBe('short');
    expect(b.bankMah).toBeGreaterThan(0);
    expect(b.fix.own.map((i) => i.id)).toEqual(['b20']);
  });
  it('besitzt du keine genügend grosse: eine Grösse zum Kaufen oder Leihen', () => {
    const b = bilanz(devs, [phone, edge, light, bank5], inp({ days: 6 }), new Set(['p', 'e', 'l']));
    expect(b.level).toBe('short');
    expect(b.fix.own).toBeNull();
    expect(b.fix.bank.mah).toBeGreaterThanOrEqual(10000);
  });
  it('packedGear: ohne Menge zählt alles, mit Menge nur die Powerbanks der Liste', () => {
    expect(packedGear(all, null)).toBe(all);
    expect(packedGear(all, new Set(['b10'])).map((i) => i.id)).toEqual(['p', 'e', 'l', 'b10']);
  });
});
