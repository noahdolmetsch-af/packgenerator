// Bereich: Training, Woche und Challenge
// Pulsdiagramm (Noah 08.12.2026 «1a 2a 3a 4b»): the pure parts, the highest point, the recovery after the end and the stretches of one zone. Fictional values.
import { describe, it, expect } from 'vitest';
import { untilEnd, peakOf, recoveryOf, zoneRuns, valueAt } from '../src/lib/flow/pulsdiagramm.js';

const B = [114, 133, 152, 171];
const curve = [[0.5, 100], [3, 130], [6, 150], [9, 166], [10, 172], [11.5, 168], [12, 162], [13, 142], [14, 129], [15, 120]];

describe('the highest point and the end of the workout', () => {
  it('the workout is cut at the end, the highest point is the highest of the workout', () => {
    expect(untilEnd(curve, 12).at(-1)).toEqual([12, 162]);
    expect(untilEnd(curve, null)).toHaveLength(curve.length);
    expect(peakOf(curve, 12)).toEqual([10, 172]);
    expect(peakOf([[1, 100], [2, 100]])).toEqual([1, 100]);
    expect(peakOf([])).toBeNull();
    expect(peakOf(null)).toBeNull();
  });
  it('a high value after the end is no highest point', () => {
    expect(peakOf([[1, 100], [2, 120], [3, 190]], 2)).toEqual([2, 120]);
  });
});

describe('the recovery', () => {
  it('pulse at the end and the drop after 1 and 2 minutes', () => {
    expect(recoveryOf(curve, 12)).toEqual({ e: 162, rows: [{ k: 1, b: 142, d: -20 }, { k: 2, b: 129, d: -33 }] });
  });
  it('only what the curve reaches; nothing without minutes after the end', () => {
    expect(recoveryOf(curve.slice(0, 7), 12)).toBeNull();
    expect(recoveryOf(curve.slice(0, 8), 12)).toEqual({ e: 162, rows: [{ k: 1, b: 142, d: -20 }] });
    expect(recoveryOf(curve, null)).toBeNull();
    expect(recoveryOf([], 12)).toBeNull();
    expect(recoveryOf([[13, 140], [14, 130]], 12)).toBeNull();
  });
  it('a point too far from the moment does not stand in for it', () => {
    expect(recoveryOf([[10, 160], [12, 150], [15, 120]], 12)).toBeNull();
  });
});

describe('one zone and the value of another curve', () => {
  it('the stretches in a zone, consecutive points together, the recovery left out', () => {
    expect(zoneRuns(curve, B, 5, 12)).toEqual([[[10, 172]]]);
    expect(zoneRuns(curve, B, 4, 12)).toEqual([[[9, 166]], [[11.5, 168], [12, 162]]]);
    expect(zoneRuns(curve, B, 3, null)).toEqual([[[6, 150]], [[13, 142]]]);
    expect(zoneRuns(curve, B, 2, 12)).toEqual([[[3, 130]]]);
    expect(zoneRuns(curve, B, 1, 12)).toEqual([[[0.5, 100]]]);
    expect(zoneRuns([], B, 3)).toEqual([]);
  });
  it('the value of a curve at a minute, within a tolerance', () => {
    expect(valueAt(curve, 9.4, 1)).toBe(166);
    expect(valueAt(curve, 30, 1)).toBeNull();
    expect(valueAt([], 5)).toBeNull();
    expect(valueAt(null, 5)).toBeNull();
  });
});
