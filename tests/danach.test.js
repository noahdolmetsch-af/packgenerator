// Bereich: Auswerten und Analyse
import { describe, it, expect } from 'vitest';
import { danach, BASE_MIN } from '../src/lib/antworten/danach.js';

const row = (qid, day, value, i = 0) => ({ id: `${qid}-${day}-${i}`, qid, day, value, at: `${day}T08:00:00` });
const baseDays = (qid, n, v) => Array.from({ length: n }, (_, i) => row(qid, `2026-09-${String(10 + i).padStart(2, '0')}`, v));

describe('danach: your answers on the day after a trip', () => {
  const start = '2026-10-03';
  const end = '2026-10-04';
  const today = '2026-10-09';
  it('names a lower day after the trip against the usual', () => {
    const rows = [...baseDays('erholung.akku', BASE_MIN + 2, 7), row('erholung.akku', '2026-10-05', 4)];
    const r = danach(rows, start, end, today);
    expect(r).toHaveLength(1);
    expect(r[0]).toMatchObject({ qid: 'erholung.akku', after: 1, value: 4, usual: 7, state: 'lower' });
  });
  it('takes the second day after when the first has no answer', () => {
    const rows = [...baseDays('spass.stimmung', BASE_MIN, 6), row('spass.stimmung', '2026-10-06', 6)];
    const r = danach(rows, start, end, today);
    expect(r[0]).toMatchObject({ after: 2, state: 'same' });
  });
  it('says nothing with too few usual days or without an answer after', () => {
    expect(danach([...baseDays('erholung.akku', BASE_MIN - 1, 7), row('erholung.akku', '2026-10-05', 4)], start, end, today)).toEqual([]);
    expect(danach(baseDays('erholung.akku', BASE_MIN + 2, 7), start, end, today)).toEqual([]);
  });
  it('does not read a day that has not come yet', () => {
    const rows = [...baseDays('erholung.akku', BASE_MIN, 7), row('erholung.akku', '2026-10-05', 9)];
    expect(danach(rows, start, end, '2026-10-04')).toEqual([]);
  });
});
