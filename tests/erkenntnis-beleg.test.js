// Bereich: Auswerten und Analyse
// «Erkenntniskarten» (P1 aus Noahs Entwurf «Auswerten Soll-Ist», Noah «3b» 16.12.2026): one scale for «how sure» and one proof line for every
// finding of Auswerten (Deine Fragen, the week sentence, the Verlauf patterns, Zusammenhänge). Fictional numbers.
import { describe, it, expect } from 'vitest';
import { levelOf, SIDE, NIGHTS, WEEKS, RANGE, questionBeleg, patternOf, weekBeleg, pairBeleg } from '../src/lib/erkenntnisse/beleg.js';
import { QUESTIONS } from '../src/lib/fragen/fragen.js';
import DE from '../src/lib/i18n/de/erkenntniskarten.js';

describe('Erkenntniskarten: how sure', () => {
  it('under min too little, from sure clear, a tendency in between', () => {
    expect(levelOf(4, SIDE)).toBe('few');
    expect(levelOf(5, SIDE)).toBe('trend');
    expect(levelOf(30, SIDE)).toBe('sure');
    expect(levelOf(NaN, SIDE)).toBe('few');
    expect(levelOf(14, NIGHTS)).toBe('few');
    expect(levelOf(45, NIGHTS)).toBe('sure');
    expect(levelOf(25, WEEKS)).toBe('trend');
    expect(levelOf(200, RANGE)).toBe('sure');
  });
});

describe('Erkenntniskarten: the proof of every question', () => {
  it('every question that compares has a proof with a German sentence; the bike care has none', () => {
    const A = { koerper: { state: 'ok', n: 329 }, tempo: { state: 'ok', nNow: 18, nPrev: 21 }, tour: { state: 'ok', days: 7, afterDays: 4 }, zusammen: { state: 'ok', nAfter: 40, nOther: 70 }, velo: { state: 'ok' }, jahr: { state: 'ok', nNow: 120, nPrev: 4 } };
    const out = Object.fromEntries(QUESTIONS.map((q) => [q.key, questionBeleg(q.key, A[q.key])]));
    expect(out.velo).toBe(null);
    expect(out.koerper).toMatchObject({ level: 'sure', vars: { n: 329 } });
    expect(out.tempo).toMatchObject({ level: 'trend', vars: { a: 18, b: 21 } });
    expect(out.zusammen.level).toBe('sure');
    expect(out.jahr.level).toBe('few'); // the smaller side counts
    expect(out.tour.level).toBe('trend'); // one tour is never clear
    for (const [k, b] of Object.entries(out)) if (b) expect(DE[b.key], k).toBeTruthy();
  });

  it('a tour without days after it is too little', () => {
    expect(questionBeleg('tour', { state: 'few', why: 'recent' }).level).toBe('few');
  });
});

describe('Erkenntniskarten: Verlauf, week and Zusammenhänge', () => {
  it('a pattern names the highest and the lowest group with enough nights, sure by the smaller one', () => {
    const rows = [{ k: 'a', ok: true, hrv: 66, n: 120 }, { k: 'b', ok: true, hrv: 58, n: 22 }, { k: 'c', ok: false, hrv: 40, n: 3 }];
    const p = patternOf(rows);
    expect(p.hi.k).toBe('a');
    expect(p.lo.k).toBe('b'); // the group without enough nights is left out
    expect(p.level).toBe('trend');
    expect(patternOf(rows.slice(0, 1))).toBe(null);
    expect(patternOf([{ ok: true, hrv: 60, n: 50 }, { ok: true, hrv: 60, n: 50 }])).toBe(null);
  });

  it('the week sentence counts the earlier weeks; no band, no proof', () => {
    expect(weekBeleg({ weeks: 30 })).toMatchObject({ level: 'sure', vars: { n: 30 } });
    expect(weekBeleg({ weeks: 10 }).level).toBe('trend');
    expect(weekBeleg(null)).toBe(null);
  });

  it('a pair names its two groups', () => {
    expect(pairBeleg({ hi: { n: 12 }, lo: { n: 18 }, cut: 7 })).toMatchObject({ vars: { hi: 12, lo: 18, cut: 7 } });
    expect(pairBeleg({ hi: null, lo: { n: 3 } })).toBe(null);
  });

  it('every sentence has its German', () => {
    for (const k of ['against {n} earlier weeks, the same days|beleg', '{hi} days with «{x}», {lo} days without|beleg', '{n} days|beleg', 'Highest HRV: {hi} ({a}), lowest: {lo} ({b}).|beleg', '{a} against {b} nights, all nights you have|beleg']) expect(DE[k], k).toBeTruthy();
  });
});
