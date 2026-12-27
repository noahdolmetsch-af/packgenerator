// Bereich: Touren
// «Anstiege» einer Runde von zuhause (Noah 23.12.2026 «c Beides nacheinander», Gravel Schritt b): die Höhen der Linie werden alle 100 m
// geschnitten, die Regel ist die der Tourenvorschläge. Erfundene Linie.
import { describe, it, expect } from 'vitest';
import { profileOfLine, climbsOfRound } from '../src/lib/runde/anstiege.js';

// a line going north, one point every 100 m (0.0009° lat ≈ 100 m): 2 km flat, 3 km at 8 % up (240 m), 1 km flat, then down
function line() {
  const pts = [];
  let ele = 500;
  for (let i = 0; i <= 80; i++) {
    if (i >= 20 && i < 50) ele += 8;
    else if (i >= 60) ele -= 6;
    pts.push([47 + i * 0.0009, 8.5, ele]);
  }
  return pts;
}

describe('Anstiege einer Runde', () => {
  it('schneidet die Linie alle 100 m und kennt die Länge', () => {
    const p = profileOfLine(line());
    expect(p.ele.length).toBeGreaterThan(70);
    expect(p.km).toBeCloseTo((p.ele.length - 1) / 10, 5);
    expect(p.km).toBeGreaterThan(7);
  });
  it('findet den langen Anstieg mit Länge und Steigung', () => {
    const { list, sum } = climbsOfRound({ line: line() });
    expect(list.length).toBe(1);
    expect(sum.n).toBe(1);
    expect(sum.gain).toBeGreaterThan(200);
    expect(sum.longestKm).toBeGreaterThan(2.5);
    expect(sum.steepestMax).toBeGreaterThan(6);
  });
  it('ohne Höhen oder zu kurz gibt es keine Zeile', () => {
    expect(climbsOfRound({ line: line().map((p) => [p[0], p[1]]) }).sum).toBeNull();
    expect(climbsOfRound({ line: [[47, 8.5, 500], [47.001, 8.5, 510]] }).sum).toBeNull();
    expect(climbsOfRound({}).sum).toBeNull();
    expect(profileOfLine()).toBeNull();
  });
  it('eine flache Runde hat keinen Anstieg', () => {
    const flat = line().map((p) => [p[0], p[1], 500]);
    expect(climbsOfRound({ line: flat }).sum).toBeNull();
  });
});
