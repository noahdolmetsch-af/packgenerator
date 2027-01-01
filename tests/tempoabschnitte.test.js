// Bereich: Auswerten und Analyse
// «Vorlagen» und «Vorschlag aus dem Puls» für Laufband-Abschnitte (Noah 01.01.2027): fictional pulse curves only.
import { describe, it, expect } from 'vitest';
import { VORLAGEN, fromVorlage, fromPuls } from '../src/lib/flow/tempoabschnitte.js';
import { SEG_MAX } from '../src/lib/flow/healthfeel.js';

const sum = (rows) => rows.reduce((a, x) => a + x.m, 0);

describe('Vorlagen', () => {
  it('every template sums to the minutes that count, for short and long runs', () => {
    for (const v of VORLAGEN) {
      for (const total of [6, 20, 35, 58, 97, 180]) {
        const rows = fromVorlage(v.key, total);
        expect(sum(rows), `${v.key} ${total}`).toBe(total);
        expect(rows.length).toBeLessThanOrEqual(SEG_MAX);
        expect(rows.every((r) => r.m > 0 && ['e', 'm', 'h'].includes(r.lv))).toBe(true);
      }
    }
  });
  it('Zone 2 is one easy section', () => {
    expect(fromVorlage('zone2', 58)).toEqual([{ m: 58, lv: 'e' }]);
  });
  it('short intervals: a warm-up, 2 hard + 2 easy again and again, an easy end', () => {
    const rows = fromVorlage('short', 58);
    expect(rows[0]).toEqual({ m: 10, lv: 'e' });
    expect(rows[1]).toEqual({ m: 2, lv: 'h' });
    expect(rows[2]).toEqual({ m: 2, lv: 'e' });
    expect(rows.at(-1).lv).toBe('e');
    expect(rows.filter((r) => r.lv === 'h').length).toBe(Math.floor((58 - 20) / 4));
  });
  it('over-under uses steady and hard', () => {
    const lv = new Set(fromVorlage('overunder', 58).map((r) => r.lv));
    expect(lv.has('m') && lv.has('h')).toBe(true);
  });
  it('an unknown template or no minutes gives nothing', () => {
    expect(fromVorlage('nope', 58)).toEqual([]);
    expect(fromVorlage('zone2', 0)).toEqual([]);
  });
});

/** A pulse curve from sections [minutes, bpm] with a ramp of one minute at every change. */
function curveOf(parts) {
  const out = [];
  let m = 0;
  let prev = parts[0][1] - 20;
  for (const [len, bpm] of parts) {
    for (let i = 0; i < len; i++) {
      out.push([m, i === 0 ? Math.round((prev + bpm) / 2) : bpm]);
      m++;
    }
    prev = bpm;
  }
  return out;
}

describe('Vorschlag aus dem Puls', () => {
  it('reads easy, hard and easy again from a curve, each section a minute earlier than the pulse shows', () => {
    const c = curveOf([[10, 122], [2, 165], [2, 125], [2, 165], [2, 125], [10, 120]]);
    const rows = fromPuls(c, 28);
    expect(sum(rows)).toBe(28);
    expect(rows.map((r) => r.lv)).toEqual(['e', 'h', 'e', 'h', 'e']);
    expect(rows[0].m).toBe(10); // the first hard stretch really begins at minute 10: the pulse shows it a minute late (11)
  });
  it('one level only gives nothing (the whole run is one section)', () => {
    const c = curveOf([[30, 128]]);
    expect(fromPuls(c, 30)).toBe(null);
  });
  it('a steady-state run with one jumpy minute stays one section', () => {
    const c = curveOf([[20, 128]]);
    c[10][1] = 160;
    expect(fromPuls(c, 20)).toBe(null);
  });
  it('a curve with less than 25 beats between calm and high gives nothing (over-under is too close for the pulse)', () => {
    const c = curveOf([[10, 140], [4, 150], [4, 140], [4, 150], [4, 140], [10, 140]]);
    expect(fromPuls(c, 36)).toBe(null);
  });
  it('too thin a curve or too short a run give nothing', () => {
    expect(fromPuls([[0, 120], [10, 130]], 30)).toBe(null);
    expect(fromPuls(curveOf([[4, 120]]), 4)).toBe(null);
    expect(fromPuls(null, 20)).toBe(null);
  });
  it('never more sections than the editor allows', () => {
    const parts = Array.from({ length: 60 }, (_, i) => [2, i % 2 ? 165 : 120]);
    const c = curveOf(parts);
    const rows = fromPuls(c, 120);
    expect(rows.length).toBeLessThanOrEqual(SEG_MAX);
    expect(sum(rows)).toBe(120);
  });
});
