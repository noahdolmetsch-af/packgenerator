// Bereich: Auswerten und Analyse
// «Datenvertrag» (P0 aus Noahs Entwurf «Auswerten Soll-Ist», Noah «3b» 16.12.2026): every value of the Analyse has its line in
// `src/lib/auswerten/kennzahlen.js`, a day without data is never 0, one name has one unit, and where two sources could meet the
// line says why nothing counts twice. Fictional data.
import { describe, it, expect, vi } from 'vitest';

vi.mock('../src/lib/i18n.svelte.js', async (orig) => ({ ...(await orig()), t: (s) => String(s).split('|')[0] }));

const { analyseGroups, itemsByKey } = await import('../src/lib/analyse/catalog.js');
const { CONTRACT, contractOf, familyOf, coverageOf, PER_TEXT, MIN } = await import('../src/lib/auswerten/kennzahlen.js');
const { addDays } = await import('../src/lib/health.js');
const DE = (await import('../src/lib/i18n/de/index.js')).default;

const ACTS = [{ id: 'yoga', name: 'Yoga', order: 1 }];
const OWN = [{ key: 'ab:q1', name: 'Rücken', unit: '' }];
const all = () => [...itemsByKey(analyseGroups({ acts: ACTS, ownKeys: OWN, log: [] })).values()];

describe('Datenvertrag: one line for every value', () => {
  it('every value the Analyse knows has its line (except the Garmin values that are not there yet)', () => {
    const missing = all().filter((it) => !it.later && !contractOf(it)).map((it) => it.key);
    expect(missing).toEqual([]);
  });

  it('every line belongs to a value or a family that exists (no old lines)', () => {
    const keys = new Set(all().flatMap((it) => [it.key, familyOf(it.key)]));
    keys.add('ab:'); // own questions: none in a fresh app, one in ACTS above
    expect(Object.keys(CONTRACT).filter((k) => !keys.has(k))).toEqual([]);
  });

  it('every line says what it is, per what, and whether it could count twice, in German too', () => {
    for (const it of all().filter((x) => !x.later)) {
      const c = contractOf(it);
      expect(c.what, it.key).toMatch(/\.$/);
      expect(Object.keys(PER_TEXT), it.key).toContain(c.per);
      expect(c.double, it.key).toBeTruthy();
      for (const s of [c.what, c.double, PER_TEXT[c.per]]) expect(DE[s], `${it.key}: ${s}`).toBeTruthy();
    }
  });

  it('a day without data is nothing, never 0', () => {
    const day = '2026-03-01';
    const zeros = all()
      .filter((it) => it.get)
      .filter((it) => {
        const v = it.get(day);
        return v != null;
      })
      .map((it) => it.key);
    expect(zeros).toEqual([]);
  });

  it('one name has one unit', () => {
    const byName = new Map();
    for (const it of all()) {
      const u = byName.get(it.name);
      if (u != null) expect(it.unit, it.name).toBe(u);
      byName.set(it.name, it.unit);
    }
  });

  it('where Strava and the watch could both count, the line names the rule', () => {
    // sessions and distances (Strava, the watch, ticks) and the two weights: the places where two sources could meet
    const MEET = ['tMove', 'kmAll', 'hmAll', 'load', 'late', 'workouts', 'distKm', 'climbM', 'azm', 'fitZones', 'zones', 'weight', 'fitKg'];
    const meet = all().filter((it) => it.tick || it.key.startsWith('km:') || MEET.includes(it.key));
    expect(meet.length).toBe(MEET.length + 4 + ACTS.length); // 4 sports (KIND_ORDER)
    for (const it of meet) expect(contractOf(it).double, it.key).toMatch(/^No: /);
  });
});

describe('Datenvertrag: days with a value', () => {
  const end = '2026-12-15';
  const days = Array.from({ length: 365 }, (_, i) => addDays(end, i - 364));

  it('counts the days with a value, the newest one and the longest gap', () => {
    const off = new Set(days.slice(100, 109)); // 9 days without, in the middle
    const c = coverageOf(days, (d) => (off.has(d) ? null : 50));
    expect(c).toMatchObject({ n: 356, of: 365, last: end, gaps: 9, status: 'ok' });
    expect(c.longest).toEqual({ from: days[100], to: days[108], len: 9 });
  });

  it('fewer than MIN days: no usual range yet; nothing for more than 14 days: old', () => {
    expect(coverageOf(days, (d) => (days.indexOf(d) >= 365 - (MIN - 1) ? 1 : null)).status).toBe('few');
    expect(coverageOf(days, (d) => (days.indexOf(d) < 300 ? 1 : null)).status).toBe('old');
    expect(coverageOf(days, () => null)).toMatchObject({ n: 0, status: 'none', last: null, longest: null });
  });

  it('a sum (sport, ticks) has no gaps: a day without a session is a day without one', () => {
    const c = coverageOf(days, (d) => (days.indexOf(d) % 3 === 0 || d === end ? 20 : null), { sum: true });
    expect(c.gaps).toBe(0);
    expect(c.longest).toBe(null);
    expect(c.status).toBe('ok');
  });

  it('a value of 0 is a value, NaN is not', () => {
    expect(coverageOf(['2026-12-14', '2026-12-15'], (d) => (d === '2026-12-14' ? 0 : NaN)).n).toBe(1);
  });
});
