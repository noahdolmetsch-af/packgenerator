// Bereich: Heute
// «Doppeltes weg» (Noah «1a» 29.12.2026): a wall of before v 26 loses the tiles that only repeat «Heute abhaken» and «Dein Körper heute», once.
import { describe, it, expect } from 'vitest';
import { wallOf, wallRecord, withoutRepeats, REPEATS, TILE } from '../src/lib/home/tiles.js';

const ids = (w) => w.map((x) => x.id);
const T = (...list) => list.map((id) => ({ id, size: 'l' }));

describe('tiles that only repeat others', () => {
  it('goes only while the tile that covers it is on the wall', () => {
    expect(ids(withoutRepeats(T('haken', 'body', 'flow', 'aktiv', 'vitals', 'values', 'du', 'acts')))).toEqual(['haken', 'body', 'acts']);
    expect(ids(withoutRepeats(T('flow', 'aktiv', 'vitals')))).toEqual(['flow', 'aktiv', 'vitals']);
    expect(ids(withoutRepeats(T('balance', 'du')))).toEqual(['balance']);
  });
  it('a wall of v 23 loses them once, a wall of v 26 keeps what the person put back', () => {
    const wall = [...T('haken', 'body', 'acts', 'flow', 'aktiv', 'du', 'values', 'vitals', 'week')];
    expect(ids(wallOf({ v: 23, tiles: wall }))).toEqual(['haken', 'pins', 'body', 'acts', 'week']);
    expect(ids(wallOf({ v: 26, tiles: wall }))).toEqual(ids(wall));
    expect(wallRecord(wall).v).toBe(26);
  });
  it('the tiles stay in the catalog and every covering tile exists', () => {
    for (const [id, cover] of Object.entries(REPEATS)) {
      expect(TILE[id], id).toBeTruthy();
      for (const c of cover) expect(TILE[c], c).toBeTruthy();
    }
  });
  it('the four tiles that were all called «Heute abhaken» have different English names', () => {
    const names = ['haken', 'acts', 'flow', 'aktiv'].map((id) => TILE[id].label);
    expect(new Set(names).size).toBe(4);
  });
});
