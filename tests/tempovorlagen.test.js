// Bereich: Training, Woche und Challenge
// «Eigene Tempo-Vorlagen» (Noah «beides» 02.01.2027): kept under a name, renamed, replaced, deleted, fitted to the minutes of a run. Pure functions.
import { describe, it, expect } from 'vitest';
import { vorlagenOf, withVorlage, withRenamed, withReplaced, withoutVorlage, nameFree, partsOfRows, fromEigene, MAX_TEMPLATES } from '../src/lib/flow/tempovorlagen.js';

const PARTS = [{ m: 10, v: 8, lv: 'e' }, { m: 3, v: 14, lv: 'h' }, { m: 2, v: 8, lv: 'e' }];

describe('what counts as a template', () => {
  it('needs a name, an id and two usable sections; a speed outside 1 to 40 drops the section', () => {
    expect(vorlagenOf(null)).toEqual([]);
    expect(vorlagenOf({ list: [{ id: 'a', name: 'X', parts: [{ m: 5, v: 9 }] }] })).toEqual([]);
    expect(vorlagenOf({ list: [{ id: 'a', name: 'X', parts: [{ m: 5, v: 9 }, { m: 5, v: 99 }] }] })).toEqual([]);
    expect(vorlagenOf({ list: [{ id: 'a', name: ' Mein  Lauf ', parts: [{ m: 5, v: '9,5' }, { m: 5, v: 12, lv: 'x' }] }] })).toEqual([
      { id: 'a', name: 'Mein Lauf', parts: [{ m: 5, v: 9.5 }, { m: 5, v: 12 }] },
    ]);
  });
  it('the first of a name stays, case does not count', () => {
    const v = { list: [{ id: 'a', name: 'Lauf', parts: PARTS }, { id: 'b', name: 'lauf', parts: PARTS }] };
    expect(vorlagenOf(v).map((x) => x.id)).toEqual(['a']);
  });
});

describe('keeping, renaming, replacing, deleting', () => {
  it('keeps a template at the end and leaves other fields alone', () => {
    const v = withVorlage({ other: 1 }, { id: 'a', name: 'Meine Intervalle', parts: PARTS });
    expect(v.other).toBe(1);
    expect(vorlagenOf(v)).toEqual([{ id: 'a', name: 'Meine Intervalle', parts: PARTS }]);
  });
  it('a name that exists, an empty name or one section change nothing', () => {
    const v = withVorlage(null, { id: 'a', name: 'A', parts: PARTS });
    expect(vorlagenOf(withVorlage(v, { id: 'b', name: 'a', parts: PARTS }))).toHaveLength(1);
    expect(vorlagenOf(withVorlage(v, { id: 'b', name: ' ', parts: PARTS }))).toHaveLength(1);
    expect(vorlagenOf(withVorlage(v, { id: 'b', name: 'B', parts: [PARTS[0]] }))).toHaveLength(1);
    expect(nameFree(v, 'A')).toBe(false);
    expect(nameFree(v, 'A', 'a')).toBe(true);
  });
  it('holds at most the limit', () => {
    let v = null;
    for (let i = 0; i < MAX_TEMPLATES + 3; i++) v = withVorlage(v, { id: `i${i}`, name: `N${i}`, parts: PARTS });
    expect(vorlagenOf(v)).toHaveLength(MAX_TEMPLATES);
  });
  it('renames, replaces the sections and deletes', () => {
    let v = withVorlage(null, { id: 'a', name: 'A', parts: PARTS });
    v = withVorlage(v, { id: 'b', name: 'B', parts: PARTS });
    v = withRenamed(v, 'a', 'Neu');
    expect(vorlagenOf(v).map((x) => x.name)).toEqual(['Neu', 'B']);
    expect(vorlagenOf(withRenamed(v, 'a', 'B')).map((x) => x.name)).toEqual(['Neu', 'B']);
    v = withReplaced(v, 'b', [{ m: 4, v: 10 }, { m: 4, v: 12 }]);
    expect(vorlagenOf(v)[1].parts).toEqual([{ m: 4, v: 10 }, { m: 4, v: 12 }]);
    expect(vorlagenOf(withReplaced(v, 'b', [{ m: 4, v: 10 }]))[1].parts).toHaveLength(2);
    expect(vorlagenOf(withoutVorlage(v, 'a')).map((x) => x.id)).toEqual(['b']);
  });
});

describe('from the window to a template and back', () => {
  it('the rows of the window become parts only when every row has minutes and a speed', () => {
    expect(partsOfRows([{ m: '10', v: '8', lv: 'e' }, { m: 5, v: '14,5' }])).toEqual([{ m: 10, v: 8, lv: 'e' }, { m: 5, v: 14.5 }]);
    expect(partsOfRows([{ m: 10, v: '8' }, { m: 5, v: '' }])).toBeNull();
    expect(partsOfRows([{ m: 10, v: '8' }])).toBeNull();
  });
  it('fits the minutes to the run: the last section takes the rest or gives back', () => {
    const t = { parts: PARTS };
    expect(fromEigene(t, 15)).toEqual(PARTS);
    expect(fromEigene(t, 20).map((x) => x.m)).toEqual([10, 3, 7]);
    expect(fromEigene(t, 12)).toEqual([{ m: 10, v: 8, lv: 'e' }, { m: 2, v: 14, lv: 'h' }]);
    expect(fromEigene(t, 12).reduce((a, x) => a + x.m, 0)).toBe(12);
    expect(fromEigene(t, 0)).toEqual([]);
    expect(fromEigene(null, 10)).toEqual([]);
  });
});
