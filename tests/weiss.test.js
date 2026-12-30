// Bereich: Auswerten und Analyse
// «Was die App über dich weiss» (Datenfluss Schritt 3): die Zeilen und die zentrale Rückmeldung. Alles erfundene Daten,
// Tage per Kalenderrechnung.
import { describe, it, expect, beforeEach } from 'vitest';
import 'fake-indexeddb/auto';
import { createDb } from '../src/lib/db.js';
import { addDays } from '../src/lib/health.js';
import { GROUPS, usualLines, leverLines, fuerHeuteLines, allLines, newLeverIds, doorLines } from '../src/lib/weiss/weiss.js';
import { leversOf, leverId } from '../src/lib/erkenntnisse.js';
import { journalOf, holdDays, goneLevers, CHECKS } from '../src/lib/weiss/journal.js';
import { readRueck, setRueck, countRueck, rejectedIds } from '../src/lib/weiss/rueckmeldung.js';

const TODAY = '2026-12-05';
// t fills in {vars} and drops the context after «|», like the app's English.
const t = (s, v = {}) => s.replace(/\|[a-z]+$/, '').replace(/\{(\w+)\}/g, (_, k) => String(v[k]));

/** 40 Tage mit Werten (HRV, Ruhepuls, Schlaf in Minuten) als Tabelle wie dayTable sie liefert. */
const table = () => {
  const m = new Map();
  for (let i = 1; i <= 40; i++) m.set(addDays(TODAY, -i), { day: addDays(TODAY, -i), hrv: 40 + (i % 10), rhr: 50 + (i % 5), sleep: 420 + (i % 4) * 10 });
  return m;
};

describe('usualLines', () => {
  it('one line per value with a usual range, each with its source and a stable id', () => {
    const lines = usualLines(table(), TODAY, t);
    expect(lines.map((l) => l.id)).toEqual(['usual.hrv', 'usual.rhr', 'usual.sleep']);
    for (const l of lines) {
      expect(l.group).toBe('usual');
      expect(l.source).toContain('40 days');
    }
    expect(lines[2].text).toContain(' h');
  });
  it('without a table or with too few days there is no line', () => {
    expect(usualLines(null, TODAY, t)).toEqual([]);
    expect(usualLines(new Map([[addDays(TODAY, -1), { hrv: 40 }]]), TODAY, t)).toEqual([]);
  });
});

describe('leverLines', () => {
  it('turns every lever into one line with a source that names the days', () => {
    const lever = { x: 'sleepH', y: 'mood', n: 30, cut: 7, lag: 0, lo: { mean: 5 }, hi: { mean: 7 } };
    const lines = leverLines([lever], t, (n) => String(n));
    expect(lines).toHaveLength(1);
    expect(lines[0].id).toBe('lever.sleepH');
    expect(lines[0].source).toContain('30 days');
  });
  it('no levers, no lines', () => {
    expect(leverLines([], t, String)).toEqual([]);
    expect(leverLines(undefined, t, String)).toEqual([]);
  });
});

describe('fuerHeuteLines', () => {
  it('the setting and the learned notes each give a line; normal and no notes give none', () => {
    expect(fuerHeuteLines('normal', [], TODAY, t)).toEqual([]);
    expect(fuerHeuteLines('careful', [], TODAY, t).map((l) => l.id)).toEqual(['fuerheute.mut']);
    const passt = [1, 2, 3].map((i) => ({ day: addDays(TODAY, -i), reason: 'hard' }));
    const lines = fuerHeuteLines('bold', passt, TODAY, t);
    expect(lines.map((l) => l.id)).toEqual(['fuerheute.mut', 'fuerheute.passt']);
    expect(lines[1].text).toContain('calmer');
  });
});

describe('fuerHeuteLines: Hat gepasst', () => {
  const p = (i, reason) => ({ day: addDays(TODAY, -i), reason });
  it('a line says how often it fitted, only with at least 3 answers and one yes', () => {
    expect(fuerHeuteLines('normal', [p(1, 'ok'), p(2, 'ok')], TODAY, t)).toEqual([]);
    expect(fuerHeuteLines('normal', [p(1, 'hard'), p(2, 'easy'), p(3, 'time')], TODAY, t)).toEqual([]);
    const lines = fuerHeuteLines('normal', [p(1, 'ok'), p(2, 'ok'), p(3, 'hard')], TODAY, t);
    expect(lines.map((l) => l.id)).toEqual(['fuerheute.fit']);
    expect(lines[0].text).toContain('2 of 3');
  });
});

describe('order and groups', () => {
  it('the groups come in the order of the page and every line id is unique', () => {
    expect(GROUPS.map((g) => g.key)).toEqual(['usual', 'levers', 'fuerheute', 'fahrten', 'freude']);
    const all = allLines({ usual: usualLines(table(), TODAY, t), fuerheute: fuerHeuteLines('careful', [], TODAY, t) });
    expect(new Set(all.map((l) => l.id)).size).toBe(all.length);
    expect(all.at(-1).group).toBe('fuerheute');
  });
});

describe('Rueckmeldung', () => {
  let db;
  beforeEach(() => {
    db = createDb(`weiss-${Math.random().toString(36).slice(2)}`);
  });
  it('keeps «yes» and «no» per line, null takes it back', async () => {
    expect(await readRueck(db)).toEqual({});
    await setRueck(db, 'usual.hrv', 'yes', 'T1');
    const after = await setRueck(db, 'usual.rhr', 'no', 'T2');
    expect(after).toEqual({ 'usual.hrv': { a: 'yes', at: 'T1' }, 'usual.rhr': { a: 'no', at: 'T2' } });
    expect(countRueck(after)).toEqual({ yes: 1, no: 1 });
    expect(await setRueck(db, 'usual.rhr', null)).toEqual({ 'usual.hrv': { a: 'yes', at: 'T1' } });
    expect(await readRueck(db)).toEqual({ 'usual.hrv': { a: 'yes', at: 'T1' } });
  });
  it('lives in the device table meta, never in the backed-up settings', async () => {
    await setRueck(db, 'x', 'yes');
    expect(await db.meta.get('rueckmeldungen')).toBeTruthy();
    expect(await db.settings.get('rueckmeldungen')).toBeUndefined();
  });
  it('an answer other than yes or no is not kept', async () => {
    expect(await setRueck(db, 'x', 'maybe')).toEqual({});
  });
});

describe('«Stimmt nicht» wirkt in den Hebeln (Lern-Paket Stufe 1)', () => {
  const row = (x, rho, n = 30) => ({ id: `${x}-mood-0`, x, y: 'mood', lag: 0, n, rho, shown: true, hi: { mean: 8, n: 12 }, lo: { mean: 5, n: 12 } });
  const rows = [row('sleepH', 0.5), row('outdoor', 0.4), row('km', 0.3)];
  it('without a rejected line nothing changes (alt gegen neu)', () => {
    expect(leversOf(rows).map((l) => l.x)).toEqual(['sleepH', 'outdoor', 'km']);
    expect(leversOf(rows, undefined, new Set()).map((l) => l.x)).toEqual(['sleepH', 'outdoor', 'km']);
  });
  it('a rejected lever is left out and the next one moves up, also for «only the strongest»', () => {
    const hidden = new Set([leverId('sleepH')]);
    expect(leversOf(rows, undefined, hidden).map((l) => l.x)).toEqual(['outdoor', 'km']);
    expect(leversOf(rows, 1, hidden).map((l) => l.x)).toEqual(['outdoor']);
  });
  it('the id of a lever is the id of its line on «Was die App weiss»', () => {
    const line = leverLines([{ ...row('steps', 0.4), cut: 8000, gain: 3 }], t, (n) => String(n))[0];
    expect(line.id).toBe(leverId('steps'));
  });
  it('only lines called wrong count, only of the asked kind', () => {
    const items = { 'lever.km': { a: 'no', at: 'T' }, 'lever.med': { a: 'yes', at: 'T' }, 'usual.hrv': { a: 'no', at: 'T' } };
    expect([...rejectedIds(items, 'lever.')]).toEqual(['lever.km']);
    expect([...rejectedIds(items)].sort()).toEqual(['lever.km', 'usual.hrv']);
    expect(rejectedIds().size).toBe(0);
  });
});

// «Tür» auf Auswerten › Stand (Noah «1a» 29.12.2026, Idee 3): neu diese Woche und die Zeilen der Tür
describe('newLeverIds', () => {
  const levers = [{ id: 'sleepH>mood', x: 'sleepH' }, { id: 'med>mood', x: 'med' }];
  it('a lever whose pair is new this week is new, one that was already there is not', () => {
    expect([...newLeverIds(levers, new Set(['med>mood']))]).toEqual(['lever.med']);
  });
  it('while the data is not there nothing is new', () => {
    expect(newLeverIds(levers, null).size).toBe(0);
  });
});

describe('doorLines', () => {
  const mk = (id, group) => ({ id, group, text: id });
  const lines = [mk('usual.hrv', 'usual'), mk('lever.a', 'levers'), mk('lever.b', 'levers'), mk('fahrten.x', 'fahrten'), mk('freude.y', 'freude'), mk('fuerheute.z', 'fuerheute'), mk('lever.c', 'levers')];
  it('leaves out «Your usual», puts the new ones first and stops at five', () => {
    const out = doorLines(lines, new Set(['lever.c']));
    expect(out.map((l) => l.id)).toEqual(['lever.c', 'lever.a', 'lever.b', 'fahrten.x', 'freude.y']);
  });
  it('without lines the door has none', () => {
    expect(doorLines([], new Set())).toEqual([]);
    expect(doorLines([mk('usual.hrv', 'usual')])).toEqual([]);
  });
});

// «Lern-Journal» (Noah «5c» 29.12.2026, Idee 9): wie lange ein Hebel haelt und welche verschwunden sind
describe('journal', () => {
  const mk = (ids) => new Map(ids.map((id) => [id, { id, x: id.replace('lever.', '') }]));
  const journal = (...sets) => CHECKS.map((ago, i) => ({ ago, day: String(ago), levers: mk(sets[i] ?? []) }));
  it('holdDays: how far back it showed at every check, -1 when not now', () => {
    const j = journal(['lever.a', 'lever.b', 'lever.c'], ['lever.a', 'lever.b'], ['lever.a'], ['lever.a', 'lever.b']);
    expect(holdDays(j, 'lever.a')).toBe(90);
    expect(holdDays(j, 'lever.b')).toBe(30); // missing at 60: the chain breaks
    expect(holdDays(j, 'lever.c')).toBe(0);
    expect(holdDays(j, 'lever.z')).toBe(-1);
  });
  it('goneLevers: seen before, not now; the newest check counts; «Stimmt nicht» ones are left out', () => {
    const j = journal(['lever.a'], ['lever.b'], ['lever.b', 'lever.c'], ['lever.d']);
    expect(goneLevers(j).map((g) => [g.id, g.ago])).toEqual([['lever.b', 30], ['lever.c', 60], ['lever.d', 90]]);
    expect(goneLevers(j, new Set(['lever.c'])).map((g) => g.id)).toEqual(['lever.b', 'lever.d']);
  });
  it('journalOf: four checks, newest first, 0/30/60/90 days back', () => {
    const j = journalOf({}, TODAY);
    expect(j.map((c) => c.ago)).toEqual([0, 30, 60, 90]);
    expect(j[1].day).toBe(addDays(TODAY, -30));
    expect(j.every((c) => c.levers.size === 0)).toBe(true);
  });
});
