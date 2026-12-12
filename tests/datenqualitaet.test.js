// Bereich: Ich, Daten und Sicherung
// «Datenqualität» (Noah «D3» 10.12.2026): what the numbers cannot count well yet, each with the place to fix it. Fictional data only.
import { describe, it, expect } from 'vitest';
import { qualityOf, FITBIT_DAYS } from '../src/lib/daten/qualitaet.js';
import { shiftDay } from '../src/lib/training.js';

const TODAY = '2026-12-09';
const acts = [{ id: 'spin', name: 'Indoor-Velo', ring: 'move', goals: [] }, { id: 'tennis', name: 'Tennis', ring: 'move', goals: [] }];
const spin = (start, end, min) => ({ type: 'SPINNING', name: 'Spinning', start, end, min });

describe('data quality', () => {
  it('says all clean when nothing waits', () => {
    expect(qualityOf({ flowActs: acts, log: [{ id: 'a', actId: 'spin', day: TODAY, n: 1, min: 30 }] }, TODAY).lines).toEqual([]);
  });

  it('counts the ticks of a deleted sport and leads to the sports', () => {
    const log = [{ id: 'o1', actId: 'gone1', day: '2026-11-28', n: 1 }, { id: 'o2', actId: 'gone1', day: '2026-11-30', n: 1 }, { id: 'o3', actId: 'gone2', day: '2026-10-17', n: 1 }];
    const q = qualityOf({ flowActs: acts, log, gone: [{ id: 'gone1' }] }, TODAY);
    expect(q.lines).toEqual([{ key: 'orphan', n: 3, sports: 2, named: 1, href: '#/flow/sports' }]);
  });

  it('counts a session where the watch measured far longer than the tick (the tick counts)', () => {
    const health = [{ date: '2026-11-16', exercises: [spin('17:00', '21:12', 252)] }];
    const log = [{ id: 't1', actId: 'spin', day: '2026-11-16', n: 1, min: 60 }];
    const q = qualityOf({ flowActs: acts, log, health }, TODAY);
    expect(q.lines.find((l) => l.key === 'unclear')).toMatchObject({ n: 1, href: '#/auswerten/woche?w=2026-11-16' });
  });

  it('counts the days without a value of the watch, only once it sent something', () => {
    expect(qualityOf({ flowActs: acts, log: [] }, TODAY).lines).toEqual([]);
    const health = [];
    for (let i = 1; i <= FITBIT_DAYS; i++) if (i % 4) health.push({ date: shiftDay(TODAY, -i), restingHr: 50 });
    const q = qualityOf({ flowActs: acts, log: [], health }, TODAY);
    expect(q.lines).toEqual([{ key: 'fitbit', n: 7, href: '#/me/fitbit' }]);
  });
});
