// Bereich: Kurse und Bezahlen
// «Kursblick» ruhiger Wochensatz (Noah «1a 2a 3a 4a 5b» 19.12.2026): the rules of src/lib/kurse/wochensatz.js, the fixed week of woche.js.
import { describe, it, expect } from 'vitest';
import { addDays } from '../src/lib/kurse/rechnen.js';
import { freitagBis, wochenEnde, gemeinsamesEnde, woche, wochenZeilen } from '../src/lib/kurse/woche.js';
import { satzDerWoche, wochenKette, folge, jahresRand, duSatz, zielAmFreitag, FOLGE_AB, ZIEL_NAH, SEHR_RUHIG } from '../src/lib/kurse/wochensatz.js';

// a series of weekday closes from `start` to `end`, the value of each day from f(dayIndex, day)
function reihe(start, end, f) {
  const out = [];
  let i = 0;
  for (let d = start; d <= end; d = addDays(d, 1)) {
    const wd = new Date(`${d}T00:00:00Z`).getUTCDay();
    if (wd === 0 || wd === 6) continue;
    out.push([d, f(i++, d)]);
  }
  return out;
}
const FR = '2026-12-18'; // a Friday
const flach = (v = 100) => reihe('2025-06-02', FR, () => v);
// a gentle wave: never a year high or low at the end, small weekly moves
const welle = (amp, v = 100) => reihe('2025-06-02', FR, (i) => v * (1 + amp * Math.sin(i / 3)));

describe('the fixed week (Friday to Friday)', () => {
  it('ends on the last Friday on or before a day', () => {
    expect(freitagBis('2026-12-18')).toBe('2026-12-18'); // Friday
    expect(freitagBis('2026-12-19')).toBe('2026-12-18'); // Saturday
    expect(freitagBis('2026-12-20')).toBe('2026-12-18'); // Sunday
    expect(freitagBis('2026-12-23')).toBe('2026-12-18'); // Wednesday: the week is still the one to last Friday
    expect(freitagBis('2026-12-25')).toBe('2026-12-25');
    expect(freitagBis('nope')).toBeNull();
  });
  it('stays the same from Saturday to Thursday: closes after the Friday do not count', () => {
    const p = [['2026-12-11', 100], ['2026-12-18', 110], ['2026-12-21', 200], ['2026-12-23', 300]];
    expect(wochenEnde(p)).toBe('2026-12-18');
    expect(woche(p).pct).toBeCloseTo(10, 6);
    expect(woche(p).to).toEqual(['2026-12-18', 110]);
  });
  it('takes the close before a holiday Friday', () => {
    const p = [['2026-12-11', 100], ['2026-12-24', 105]]; // Friday 25 Dec has no close
    expect(woche(p, '2026-12-25').to).toEqual(['2026-12-24', 105]);
  });
  it('gives all rows of the card the same Friday and cuts their closes there', () => {
    const smi = [['2026-12-11', 100], ['2026-12-18', 102], ['2026-12-22', 999]];
    const rows = wochenZeilen({ smi, gold: [['2026-12-11', 50], ['2026-12-18', 51]] });
    expect(gemeinsamesEnde({ smi })).toBe('2026-12-18');
    expect(rows.find((r) => r.id === 'smi').points.at(-1)).toEqual(['2026-12-18', 102]);
    expect(rows.find((r) => r.id === 'smi').w.pct).toBeCloseTo(2, 6);
  });
});

describe('the market sentence: the first rule that fits', () => {
  it('names a move of more than 5 %, the biggest one', () => {
    const silber = [...flach(30).slice(0, -5), ...reihe('2026-12-14', FR, () => 33)]; // +10 %
    const smi = [...flach(100).slice(0, -5), ...reihe('2026-12-14', FR, () => 106)]; // +6 %
    const s = satzDerWoche({ 'y:SI=F': silber, smi }, FR);
    expect(s).toMatchObject({ art: 'stark', id: 'silber', name: 'Silver|kurs' });
    expect(s.pct).toBeCloseTo(10, 6);
  });
  it('then a year high or low of the SMI, the world ETF or gold', () => {
    const g2 = welle(0.01).map(([d, v], i, a) => [d, i === a.length - 1 ? 101.5 : v]); // the wave stays within ±1 %, the last close 101.5 is the top
    expect(jahresRand(g2, FR)).toBe(1);
    expect(satzDerWoche({ gold: g2 }, FR)).toMatchObject({ art: 'jahr', id: 'gold', rand: 1 });
    expect(jahresRand(g2.slice(-100), FR)).toBe(0); // less than a year of closes: no year high
  });
  it('then three weeks or more in a row up or down, the longest run', () => {
    // up a bit every week for four weeks (flat before), inside the range of the year
    const p = reihe('2025-06-02', FR, (i, d) => (d > '2026-11-13' ? 95 + (d > '2026-11-20') + (d > '2026-11-27') + (d > '2026-12-04') + (d > '2026-12-11') : d >= '2026-10-01' ? 95 : 100 + 10 * Math.sin(i / 5)));
    expect(folge(p, FR)).toBe(4);
    expect(FOLGE_AB).toBe(3);
    const s = satzDerWoche({ 'y:PL=F': p }, FR);
    expect(s).toMatchObject({ art: 'folge', id: 'platin', n: 4 });
  });
  it('else a calm week with the biggest move, or a very calm one under 1 %', () => {
    const p = reihe('2025-06-02', FR, (i, d) => (d === FR ? 98.5 : d >= '2026-12-07' ? 100 : 100 + 10 * Math.sin(i / 5)));
    expect(satzDerWoche({ 'y:PA=F': p }, FR)).toMatchObject({ art: 'ruhig', id: 'palladium' });
    const q = reihe('2025-06-02', FR, (i, d) => (d === FR ? 100.4 : d >= '2026-12-07' ? 100 : 100 + 10 * Math.sin(i / 5)));
    expect(satzDerWoche({ 'y:PA=F': q }, FR)).toMatchObject({ art: 'sehrruhig', id: null });
    expect(SEHR_RUHIG).toBe(1);
  });
  it('is nothing without a series that has a week', () => {
    expect(satzDerWoche({}, FR)).toBeNull();
    expect(satzDerWoche({ smi: [[FR, 1]] }, FR)).toBeNull();
    expect(satzDerWoche({ smi: flach() }, null)).toBeNull();
  });
});

describe('the earlier weeks', () => {
  it('are newest first, eight before this one, one sentence each', () => {
    const k = wochenKette({ smi: welle(0.02) }, FR, 8);
    expect(k).toHaveLength(9);
    expect(k[0].ende).toBe(FR);
    expect(k[8].ende).toBe(addDays(FR, -56));
  });
  it('do not name the same run or year high two weeks after another', () => {
    // the SMI climbs a little every week for ten weeks: a run every week, and a year high at the end
    const p = reihe('2025-06-02', FR, (i, d) => (d > '2026-10-09' ? 90 + Math.floor((Date.parse(d) - Date.parse('2026-10-09')) / 6048e5) * 0.5 : 85 + 3 * Math.sin(i / 4)));
    const k = wochenKette({ smi: p }, FR, 6).reverse(); // oldest first
    for (let i = 1; i < k.length; i++) {
      if (k[i].art === 'folge' || k[i].art === 'jahr') expect([k[i - 1].key, k[i - 2]?.key]).not.toContain(k[i].key);
    }
  });
});

describe('the person\'s sentence', () => {
  const gold = reihe('2026-10-01', FR, (i, d) => (d >= '2026-11-02' ? 103 : 100));
  it('names a goal that is reached first', () => {
    const ziele = [{ ziel: { id: 'a', was: 'gold', richtung: 'ueber', wert: 102 }, jetzt: 103 }, { ziel: { id: 'b', was: 'smi', richtung: 'ueber', wert: 101 }, jetzt: 100 }];
    expect(duSatz({ goldChf: gold, referenz: '2026-11-01', ziele, ende: FR })).toMatchObject({ art: 'erreicht', ziel: { id: 'a' } });
  });
  it('then a goal less than 3 % away, the nearest', () => {
    const ziele = [{ ziel: { id: 'a', was: 'gold', richtung: 'ueber', wert: 105 }, jetzt: 103 }, { ziel: { id: 'b', was: 'smi', richtung: 'unter', wert: 99 }, jetzt: 100 }, { ziel: { id: 'c', was: 'smi', richtung: 'ueber', wert: 200 }, jetzt: 100 }];
    const d = duSatz({ goldChf: gold, referenz: '2026-11-01', ziele, ende: FR });
    expect(d).toMatchObject({ art: 'nah', ziel: { id: 'b' } });
    expect(d.pct).toBeCloseTo(1, 6);
    expect(ZIEL_NAH).toBe(3);
  });
  it('else gold against the reference day (a Sunday takes the Friday before)', () => {
    const d = duSatz({ goldChf: gold, referenz: '2026-11-01', ziele: [], ende: FR });
    expect(d.art).toBe('referenz');
    expect(d.pct).toBeCloseTo(3, 6);
  });
  it('is nothing without gold, without a reference day or with a reference day after the week', () => {
    expect(duSatz({ goldChf: [], referenz: '2026-11-01', ende: FR })).toBeNull();
    expect(duSatz({ goldChf: gold, referenz: null, ende: FR })).toBeNull();
    expect(duSatz({ goldChf: gold, referenz: '2026-12-20', ende: FR })).toBeNull();
  });
  it('checks a goal against the close of the Friday', () => {
    const smi = [['2026-12-17', 90], [FR, 95], ['2026-12-21', 80]];
    expect(zielAmFreitag({ was: 'smi' }, { smi }, FR)).toBe(95);
    expect(zielAmFreitag({ was: 'titel', symbol: 'NESN.SW' }, { titel: { 'NESN.SW': [[FR, 88]] } }, FR)).toBe(88);
    expect(zielAmFreitag({ was: 'bestand' }, {}, FR)).toBeNull();
  });
});
