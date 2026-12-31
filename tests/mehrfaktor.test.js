// Bereich: Auswerten und Analyse
// «Mehrfaktor mit Verzögerung» (Noah «5c» 29.12.2026, docs/decisions/mehrfaktor.md): erfundene Reihen, Kalendertage, feste Zufallsfolge.
import { describe, it, expect } from 'vitest';
import { look, insights, lastDays, PAIRS, COMBOS, comboSeries, addDays, leversOf, GUARD_DAYS } from '../src/lib/erkenntnisse.js';
import { sentenceOf, leverLine, lagAfter } from '../src/lib/erkenntnisse/words.js';

const TODAY = '2026-12-29';
const days = lastDays(TODAY, 90);
/** Eine feste Folge von Zahlen 0..1 (jeder Lauf gleich). */
const rnd = (seed) => {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
};
const by = (list, f) => Object.fromEntries(list.map((d, i) => [d, f(d, i)]));
const t = (s, o) => String(s).replace(/\{(\w+)\}/g, (_, k) => o?.[k] ?? '{' + k + '}');
const fmt = (n) => String(n);

describe('Mehrfaktor: zwei Dinge zusammen als ein Tageswert', () => {
  it('1 wenn beide Teile stimmen, 0 wenn einer nicht, nichts wenn einer fehlt', () => {
    const s = comboSeries({
      sleepH: { a: 7.5, b: 7.5, c: 6, d: 8 },
      outdoor: { a: 90, b: 20, c: 90 },
    });
    expect(s['combo:rest']).toEqual({ a: 1, b: 0, c: 0 });
    const h = comboSeries({ strain: { a: 4, b: 5, c: 2 }, sleepH: { a: 5.5, b: 6, c: 5 } });
    // streng = 4 oder mehr, kurze Nacht = unter 6 Stunden: genau 6 Stunden ist keine kurze Nacht
    expect(h['combo:hard']).toEqual({ a: 1, b: 0, c: 0 });
    expect(Object.keys(COMBOS)).toEqual(['combo:rest', 'combo:hard']);
  });
});

describe('Mehrfaktor: Verzögerung um zwei und drei Tage', () => {
  const r = rnd(7);
  const km = by(days, () => (r() < 0.5 ? 0 : 30));
  // die Note steigt zwei Tage nach einer Fahrt, sonst nur kleines Rauschen
  const recov = {};
  for (const d of days) recov[addDays(d, 2)] = (km[d] ? 70 : 52) + (r() - 0.5) * 6;
  const series = { km, recov };

  it('ein echter Effekt nach zwei Tagen zeigt sich, am Tag danach und nach drei Tagen nicht', () => {
    const rows = insights(series, TODAY);
    const two = rows.find((x) => x.id === 'km-recov2');
    expect(two).toMatchObject({ lag: 2, shown: true });
    expect(two.hi.mean).toBeGreaterThan(two.lo.mean + 10);
    expect(rows.find((x) => x.id === 'km-recov').shown).toBe(false);
    expect(rows.find((x) => x.id === 'km-recov3').shown).toBe(false);
  });

  it('Worte: «Zwei Tage nach …», «drei Tage nach …» und die Zeile des Hebels', () => {
    const row = insights(series, TODAY).find((x) => x.id === 'km-recov2');
    const own = () => '';
    expect(sentenceOf(t, fmt, own, row)).toMatch(/^Two days after /);
    expect(sentenceOf(t, fmt, own, { ...row, lag: 3 })).toMatch(/^Three days after /);
    expect(sentenceOf(t, fmt, own, { ...row, lag: 1 })).toMatch(/^The day after /);
    expect(leverLine(t, fmt, own, row)).toContain('two days later');
    expect([1, 2, 3].map((n) => lagAfter(t, n))).toEqual(['the day after', 'two days after', 'three days after']);
    expect(leversOf(insights(series, TODAY)).some((l) => l.id === 'km-recov2')).toBe(true);
  });
});

describe('Mehrfaktor: die Grenze gegen Zufallstreffer', () => {
  it('reines Rauschen: über 40 Läufe zeigt keines der neuen Paare etwas', () => {
    const guardIds = PAIRS.filter((p) => p.guard).map((p) => p.id);
    expect(guardIds.length).toBeGreaterThanOrEqual(10);
    let shown = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const r = rnd(seed * 97);
      const base = {
        km: by(days, () => (r() < 0.5 ? 0 : 30)),
        azm: by(days, () => Math.round(r() * 250)),
        strain: by(days, () => 1 + Math.floor(r() * 5)),
        sleepH: by(days, () => 5 + r() * 3.5),
        outdoor: by(days, () => Math.round(r() * 120)),
        mood: by(days, () => 3 + Math.floor(r() * 7)),
        battery: by(days, () => 3 + Math.floor(r() * 7)),
        recov: by(days, () => 40 + r() * 40),
      };
      const rows = insights({ ...base, ...comboSeries(base) }, TODAY);
      shown += rows.filter((x) => guardIds.includes(x.id) && x.shown).length;
    }
    expect(shown).toBe(0);
  });

  it('ein Zusammenhang nur in einer Hälfte des Zeitraums wird ohne Prüfung gezeigt, mit Prüfung nicht', () => {
    const r = rnd(11);
    const km = by(days, () => (r() < 0.5 ? 0 : 30));
    // erste Hälfte: klarer Effekt; zweite Hälfte: kein Zusammenhang
    const recov = {};
    days.forEach((d, i) => { recov[addDays(d, 2)] = i < 45 ? (km[d] ? 75 : 45) : 55 + (r() - 0.5) * 20; });
    const pair = PAIRS.find((p) => p.id === 'km-recov2');
    const loose = look({ ...pair, guard: false }, { km, recov }, days);
    const strict = look(pair, { km, recov }, days);
    expect(loose.shown).toBe(true);
    expect(strict.shown).toBe(false);
  });

  it('weniger als 30 Tage: nie gezeigt, auch bei klarem Muster', () => {
    const r = rnd(5);
    const short = days.slice(-(GUARD_DAYS - 3));
    const km = by(short, () => (r() < 0.5 ? 0 : 30));
    const recov = {};
    for (const d of short) recov[addDays(d, 2)] = km[d] ? 75 : 45;
    const pair = PAIRS.find((p) => p.id === 'km-recov2');
    expect(look({ ...pair, guard: false }, { km, recov }, short).shown).toBe(true);
    expect(look(pair, { km, recov }, short).shown).toBe(false);
  });

  it('beide Dinge zusammen zählen nur, wenn sie besser sind als jedes allein und als keines', () => {
    const r = rnd(23);
    const sleepH = by(days, () => 5 + r() * 3.5);
    const outdoor = by(days, () => Math.round(r() * 120));
    const base = { sleepH, outdoor };
    const combo = comboSeries(base);
    // A: nur beides zusammen hebt die Stimmung
    const moodBoth = by(days, (d) => (combo['combo:rest'][d] ? 8 : 5));
    const a = insights({ ...base, ...combo, mood: moodBoth }, TODAY).find((x) => x.id === 'rest-mood');
    expect(a.shown).toBe(true);
    expect(a.hi.mean).toBeGreaterThan(a.lo.mean);
    // B: schon die Nacht allein hebt sie: «beides» ist nicht besser als «nur Nacht», also nichts gezeigt
    const moodSleep = by(days, (d) => (sleepH[d] >= 7 ? 8 : 5));
    const b = insights({ ...base, ...combo, mood: moodSleep }, TODAY).find((x) => x.id === 'rest-mood');
    expect(b.shown).toBe(false);
  });
});
