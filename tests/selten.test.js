// Bereich: Ich, Daten und Sicherung
// «Vereinfachen» 9: the counter of «Selten gebraucht» (pure part); fictional data.
import { describe, it, expect } from 'vitest';
import { nutzungOf, idsOfHash, noteVisit, rareList, pagePath, daysBetween, DAYS, MIN_DAYS } from '../src/lib/selten/nutzung.js';

const F = [
  { id: 'f.a', href: '#/me/tools' },
  { id: 'f.b', href: '#/me/tools/gears' },
  { id: 'f.c', href: '#/me/mini' },
  { id: 'f.d', href: '#/me/mini' },
  { id: 'f.home', href: '#/' },
  { id: 'f.ph', href: '#/notes?open=:note' },
  { id: 'f.bike', href: '#/bikes/{bike}' },
];

describe('Selten gebraucht: Zähler', () => {
  it('Adresse gehört zur längsten passenden Seite; Startseite und Platzhalter zählen nicht', () => {
    expect(idsOfHash('#/me/tools', F)).toEqual(['f.a']);
    expect(idsOfHash('#/me/tools/gears?x=1', F)).toEqual(['f.b']);
    expect(idsOfHash('#/me/tools/unknown', F)).toEqual(['f.a']);
    expect(idsOfHash('#/me/mini', F)).toEqual(['f.c', 'f.d']);
    expect(idsOfHash('#/', F)).toEqual([]);
    expect(pagePath(F[5])).toBeNull();
    expect(pagePath(F[6])).toBeNull();
  });
  it('ein Besuch schreibt nur den Tag und nur wenn er neu ist', () => {
    const rec = nutzungOf(null, '2026-12-01');
    const a = noteVisit(rec, '#/me/tools/gears', '2026-12-02', F);
    expect(a.seen).toEqual({ 'f.b': '2026-12-02' });
    expect(noteVisit(a, '#/me/tools/gears', '2026-12-02', F)).toBe(a);
    expect(noteVisit({ ...rec, on: false }, '#/me/tools', '2026-12-02', F).seen).toEqual({});
  });
  it('vor 30 Tagen Zählen keine Liste, danach nur was 90 Tage nicht geöffnet wurde', () => {
    const rec = { on: true, since: '2026-12-01', seen: { 'f.a': '2026-12-20' } };
    expect(rareList({ rec, today: '2026-12-20', features: F }).ready).toBe(false);
    expect(rareList({ rec, today: '2026-12-20', features: F }).from).toBe('2026-12-31');
    const ready = rareList({ rec: { ...rec, since: '2026-09-01' }, today: '2026-12-20', features: F });
    expect(ready.ready).toBe(true);
    expect(ready.items.map((x) => x.feature.id)).toEqual(['f.b', 'f.c']);
    expect(ready.items.find((x) => x.feature.id === 'f.c').ids).toEqual(['f.c', 'f.d']);
    const old = rareList({ rec: { on: true, since: '2026-01-01', seen: { 'f.a': '2026-06-01' } }, today: '2026-12-20', features: F });
    expect(old.items.find((x) => x.feature.id === 'f.a').days).toBe(daysBetween('2026-06-01', '2026-12-20'));
    expect(DAYS).toBe(90);
    expect(MIN_DAYS).toBe(30);
  });
  it('«Nicht für mich» und Zähler aus nehmen Einträge aus der Liste', () => {
    const rec = { on: true, since: '2026-01-01', seen: {} };
    expect(rareList({ rec, today: '2026-12-20', features: F, notForMe: { 'f.a': {} } }).items.map((x) => x.feature.id)).not.toContain('f.a');
    // a page with two functions stays until both are marked
    const half = rareList({ rec, today: '2026-12-20', features: F, notForMe: { 'f.c': {} } }).items.map((x) => x.feature.id);
    expect(half).toContain('f.c');
    expect(rareList({ rec, today: '2026-12-20', features: F, notForMe: { 'f.c': {}, 'f.d': {} } }).items.map((x) => x.feature.id)).not.toContain('f.c');
    expect(rareList({ rec: { ...rec, on: false }, today: '2026-12-20', features: F }).items).toEqual([]);
  });
  it('kaputte Daten werden sicher gelesen', () => {
    expect(nutzungOf('x', '2026-12-01')).toEqual({ on: true, since: '2026-12-01', seen: {} });
    expect(nutzungOf({ on: false, since: 'bad', seen: { a: 'bad', b: '2026-01-01' } }, '2026-12-01')).toEqual({ on: false, since: '2026-12-01', seen: { b: '2026-01-01' } });
  });
});
