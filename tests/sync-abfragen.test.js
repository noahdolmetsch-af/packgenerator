// Bereich: Ich, Daten und Sicherung
// Noah 20.12.2026 «ich habe in den Einstellungen viele angewählt, aber sie erscheinen zu wenig»: in every backup since 22.11. the list of
// «Deine Abfragen» stood on the standard (twice made new, 22.11. and 18.12.). A list that was just made new on one device (only `since`)
// must not replace the one the person changed on the other. Fictional data only.
import { describe, it, expect } from 'vitest';
import { mergeAbfragen, mergeBoth } from '../src/lib/sync/merge.js';

const fresh = { key: 'abfragen', value: { since: '2026-12-18T20:39', q: {}, own: [] } };
const real = {
  key: 'abfragen',
  value: { since: '2026-11-03T00:09', q: { 'erholung.raeuber': { on: true, since: '2026-11-05T07:12' }, 'erholung.akku': { every: { kind: 'times', times: ['08:00', '20:00'] } } }, own: [{ id: 'own-1', text: 'test_data_gtp_ Frage' }], rounds: { on: true, morning: '06:30', evening: '21:00' } },
};

describe('mergeAbfragen', () => {
  it('a list made new gives way to the changed list, whichever is newer', () => {
    const m = mergeAbfragen(fresh, real).value;
    expect(m.q).toEqual(real.value.q);
    expect(m.own.map((x) => x.id)).toEqual(['own-1']);
    expect(m.rounds).toEqual(real.value.rounds);
    expect(m.since).toBe('2026-11-03T00:09');
  });
  it('per question the newer wins, questions of only one side stay', () => {
    const newer = { key: 'abfragen', value: { since: '2026-11-03T00:09', q: { 'erholung.raeuber': { on: false } }, own: [] } };
    const m = mergeAbfragen(newer, real).value;
    expect(m.q['erholung.raeuber']).toEqual({ on: false });
    expect(m.q['erholung.akku']).toEqual(real.value.q['erholung.akku']);
  });
  it('mergeBoth uses the rule for the setting and merging twice changes nothing', () => {
    const merged = mergeBoth('settings', 'abfragen', fresh, real, { mineAt: '2026-12-18T20:39:00.000Z', theirsAt: '2026-11-22T00:00:00.000Z' });
    expect(merged.value.q).toEqual(real.value.q);
    expect(mergeBoth('settings', 'abfragen', merged, real, { mineAt: '2026-12-19T00:00:00.000Z', theirsAt: '2026-11-22T00:00:00.000Z' })).toBeNull();
  });
});
