// Bereich: Velos und Pflege
import { describe, it, expect } from 'vitest';
import { artOf, zustandOf } from '../src/lib/bikes/veloart.js';

describe('Velo-Karte: artOf', () => {
  it('reads road, gravel, hardtail and full suspension from the kind and the type', () => {
    expect(artOf({ id: 'a', kind: 'road' })).toBe('road');
    expect(artOf({ id: 'a', type: 'Rennrad Carbon' })).toBe('road');
    expect(artOf({ id: 'a', kind: 'gravel' })).toBe('gravel');
    expect(artOf({ id: 'a', type: 'Mountain bike hardtail' })).toBe('hardtail');
    expect(artOf({ id: 'a', type: 'Fully Trail 140', kind: 'mtb' })).toBe('full');
    expect(artOf({ id: 'bike-full-1', kind: 'mtb' })).toBe('full');
  });
  it('has a drawing for a bike that says nothing', () => {
    expect(artOf({ id: 'x' })).toBe('gravel');
    expect(artOf(null)).toBe('gravel');
  });
});

describe('Velo-Karte: zustandOf', () => {
  it('gives null when nothing is recorded: no green chip for a bike nobody has looked at', () => {
    expect(zustandOf({ status: 'nodata', rows: [], soon: [] })).toBeNull();
    expect(zustandOf(null)).toBeNull();
  });
  it('is ok when nothing is due', () => {
    expect(zustandOf({ status: 'ok', rows: [], soon: [] })).toEqual({ chain: 'ok', tyres: 'ok', brakes: 'ok' });
  });
  it('marks what is due now and what comes due before the trip, per group', () => {
    const care = {
      status: 'due',
      rows: [{ part: 'tyres' }, { part: 'padsF' }, { part: null }],
      soon: [{ part: 'chain' }, { part: 'tyres' }],
    };
    expect(zustandOf(care)).toEqual({ chain: 'soon', tyres: 'due', brakes: 'due' });
  });
  it('does not turn a service of the whole bike into a chip', () => {
    expect(zustandOf({ status: 'due', rows: [{ part: null, kind: 'service' }], soon: [] })).toEqual({ chain: 'ok', tyres: 'ok', brakes: 'ok' });
  });
});
