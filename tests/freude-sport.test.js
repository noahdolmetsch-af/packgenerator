// Bereich: Training, Woche und Challenge
// «Und die Freude?» nach jedem Training (Noah «1-5a» 19.12.2026, docs/decisions/freude-wie-wars.md).
import { describe, it, expect } from 'vitest';
import { JOY_FACES, MIN_ANSWERS, joyWhole, joyPatch, joyBySport, joyCount, joyLines } from '../src/lib/flow/freude-sport.js';
import { mapOf, withAnswer, withJoy, joyOfEx, joysOfWatch, exKey, healthAllToAsk } from '../src/lib/flow/healthfeel.js';
import { KEEP } from '../src/lib/training.js';
import { FETCHED } from '../src/lib/sync/engine.js';

const t = (s, v = {}) => s.split('|')[0].replace(/\{(\w+)\}/g, (_, k) => String(v[k]));
const many = (sport, joy, n) => Array.from({ length: n }, () => ({ sport, joy }));

describe('freude-sport', () => {
  it('three faces, 1 to 3', () => {
    expect(JOY_FACES.map((f) => f.n)).toEqual([1, 2, 3]);
    expect(joyWhole(2)).toBe(2);
    expect(joyWhole(0)).toBe(null);
    expect(joyWhole(4)).toBe(null);
    expect(joyWhole('3')).toBe(null);
  });

  it('joyPatch keeps a face, the same face again takes it back', () => {
    expect(joyPatch({}, 3)).toEqual({ joy: 3 });
    expect(joyPatch({ joy: 3 }, 3)).toEqual({ joy: null });
    expect(joyPatch({ joy: 1 }, 2)).toEqual({ joy: 2 });
    expect(joyPatch({}, 7)).toEqual({});
  });

  it('joyBySport: only sports with enough answers, highest mean first', () => {
    const items = [...many('Velo draussen', 3, 5), ...many('Gym', 2, 6), ...many('Tennis', 3, 4), { sport: '', joy: 3 }, { sport: 'Gym', joy: 9 }];
    const list = joyBySport(items);
    expect(list.map((x) => x.sport)).toEqual(['Velo draussen', 'Gym']);
    expect(list[0]).toEqual({ sport: 'Velo draussen', n: 5, mean: 3 });
    expect(joyCount(items)).toEqual({ answers: 15, sports: 2 });
  });

  it('joyLines: nothing with fewer than two sports, else one line naming the top sports', () => {
    expect(joyLines(many('Velo draussen', 3, MIN_ANSWERS), t)).toEqual([]);
    const lines = joyLines([...many('Velo draussen', 3, 5), ...many('Gym', 2, 5)], t);
    expect(lines).toHaveLength(1);
    expect(lines[0].group).toBe('freude');
    expect(lines[0].text).toBe('Most fun for you: Velo draussen (3 of 3), Gym (2 of 3).');
    expect(lines[0].source).toContain('10');
  });
});

describe('healthfeel keeps «And the fun?» next to the word', () => {
  const e = { start: '10:00', type: 'TENNIS', min: 60 };
  const key = exKey('2026-12-18', e);

  it('withJoy adds, replaces and takes back a face; the word stays', () => {
    let v = withAnswer(null, key, 'good');
    v = withJoy(v, key, 3);
    expect(mapOf(v)[key]).toEqual({ w: 'good', joy: 3 });
    expect(joyOfEx(v, '2026-12-18', e)).toBe(3);
    v = withJoy(v, key, 3);
    expect(mapOf(v)[key]).toEqual({ w: 'good' });
    expect(withJoy(v, key, 5)).toEqual({ v: 1, map: mapOf(v) });
  });

  it('a new word keeps the face, and a face alone is a valid entry', () => {
    let v = withJoy(null, key, 2);
    expect(mapOf(v)[key]).toEqual({ joy: 2 });
    v = withAnswer(v, key, 'hard');
    expect(mapOf(v)[key]).toEqual({ joy: 2, w: 'hard' });
    v = withAnswer(v, key, 'hard'); // the same word again takes only the word back
    expect(mapOf(v)[key]).toEqual({ joy: 2 });
  });

  it('a face alone does not stop the question «How was it?»', () => {
    const rows = [{ date: '2026-12-18', exercises: [e] }];
    const v = withJoy(null, key, 2);
    expect(healthAllToAsk(rows, [], v, '2026-12-19', (d, n) => (n === -3 ? '2026-12-16' : d)).map((x) => x.key)).toEqual([key]);
  });

  it('joysOfWatch lists every face with day, start and type', () => {
    const v = withJoy(withAnswer(null, key, 'light'), key, 1);
    expect(joysOfWatch(v)).toEqual([{ date: '2026-12-18', start: '10:00', type: 'TENNIS', joy: 1 }]);
    expect(joysOfWatch(null)).toEqual([]);
  });
});

describe('the face on a Strava activity stays', () => {
  it('when Strava sends the activity again and when two devices meet', () => {
    expect(KEEP).toContain('joy');
    expect(FETCHED.activities.own).toContain('joy');
  });
});
