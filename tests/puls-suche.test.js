// Bereich: Suche und Finden
// «Pulsverlauf einer Einheit auffindbar» (Noah 01.12.2026, Paket 2b): «Puls» führt als erster Treffer zur Kurve einer Einheit.
import { describe, it, expect } from 'vitest';
import { searchAll } from '../src/lib/search.js';
import { findFeatures, asksPulseCurve, FEATURE, PULSE_CURVE } from '../src/lib/features.js';

const first = (q) => searchAll(q).find((g) => g.kind === 'page')?.rows[0];

describe('Pulsverlauf auffindbar', () => {
  it('the pulse words ask for the curve, a longer word does not', () => {
    expect(asksPulseCurve(['puls'])).toBe(true);
    expect(asksPulseCurve(['pulsverlauf'])).toBe(true);
    expect(asksPulseCurve(['herzfrequenz'])).toBe(true);
    expect(asksPulseCurve(['puls', 'über', 'die', 'zeit'])).toBe(true);
    expect(asksPulseCurve(['ruhepuls'])).toBe(false);
    expect(asksPulseCurve(['puls', 'kette'])).toBe(false);
    expect(asksPulseCurve([])).toBe(false);
  });

  it('the first page hit for each pulse word leads to Training, Aktivitaeten', () => {
    for (const q of ['puls', 'Puls', 'pulsverlauf', 'herzfrequenz', 'puls über die zeit']) {
      expect(first(q)?.href, q).toBe('#/flow/training?view=list');
    }
  });

  it('the function stands first among the functions too, before the body functions', () => {
    expect(findFeatures('puls')[0].featureId).toBe(PULSE_CURVE);
    expect(findFeatures('herzfrequenz')[0].featureId).toBe(PULSE_CURVE);
  });

  it('Ruhepuls does not lead with the curve', () => {
    expect(first('ruhepuls')?.href).not.toBe('#/flow/training?view=list');
    expect(findFeatures('ruhepuls')[0]?.featureId).not.toBe(PULSE_CURVE);
  });

  it('the function leads to the list of activities', () => {
    expect(FEATURE[PULSE_CURVE].href).toBe('#/flow/training?view=list');
  });
});
