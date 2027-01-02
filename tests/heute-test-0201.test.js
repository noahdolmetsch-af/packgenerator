// Bereich: Heute
// Heute-Test 02.01.2027 (Noah «1a 2a 3a 4a»): eine Zahl je Runde, das Beispiel-Band für Leute mit eigenen Touren, eigene Symbole im Raster. Erfundene Daten.
import { describe, it, expect } from 'vitest';
import { exampleBand, OWN_TOURS_QUIET } from '../src/lib/firststart/band.js';
import { uniqueSymbols, SYMBOLS } from '../src/lib/flow/symbole.js';
import { ACT_ICONS } from '../src/lib/flow/ActIcon.svelte';
import { roundLine } from '../src/lib/home/runde-zeile.js';
import { openRoundItems } from '../src/lib/home/runde-fragen.js';

describe('Beispiel-Band', () => {
  const left = { trips: [{ id: 'ex-trip', title: 'Jura-Runde (Beispiel)', startDate: '2027-01-10' }] };
  it('steht mit Beispielen und wenigen eigenen Touren, schweigt ab drei eigenen', () => {
    expect(exampleBand(left, '2027-01-02', 0)?.trip?.title).toBe('Jura-Runde (Beispiel)');
    expect(exampleBand(left, '2027-01-02', OWN_TOURS_QUIET - 1)).not.toBeNull();
    expect(exampleBand(left, '2027-01-02', OWN_TOURS_QUIET)).toBeNull();
    expect(exampleBand(left, '2027-01-02', 66)).toBeNull();
  });
  it('ohne Beispiele kein Band', () => expect(exampleBand({}, '2027-01-02', 0)).toBeNull());
});

describe('Symbole im Raster', () => {
  const st = (id, name, icon) => ({ act: { id, name, icon } });
  const names = (s) => s.act.name;
  it('jedes Symbol kennt die App (auch die zwei neuen)', () => expect(SYMBOLS.sort()).toEqual(Object.keys(ACT_ICONS).sort()));
  it('wer zum Symbol passt, behält es; der andere bekommt ein freies, das zum Namen passt', () => {
    const m = uniqueSymbols([st('a', 'Gym', 'pushup'), st('b', 'Liegestütze', 'pushup'), st('c', 'Skitour', 'run'), st('d', 'Laufen', 'run')], names);
    expect(m.get('b')).toBe('pushup');
    expect(m.get('d')).toBe('run');
    expect(m.get('a')).toBe('gym');
    expect(m.get('c')).toBe('ski');
  });
  it('ein Symbol, das es nicht gibt, wird ersetzt statt zum Herz', () => {
    const m = uniqueSymbols([st('a', 'Ski Piste', 'heart'), st('b', 'Kaltwasser', 'waves')], names);
    expect(m.get('b')).toBe('swim');
    expect(new Set(m.values()).size).toBe(2);
  });
  it('die ganze Liste hat nie zwei gleiche, solange Symbole frei sind', () => {
    const list = [['Gym', 'pushup'], ['Liegestütze', 'pushup'], ['Rennen indoor', 'stretch'], ['Stretching', 'stretch'], ['Skitour', 'run'], ['Laufen', 'run'], ['Spaziergang', 'walk'], ['Freunde', 'walk'], ['Ski Piste', 'heart'], ['Kaltwasser', 'waves'], ['Velo', 'bike'], ['Yoga', 'yoga']].map(([n, i], k) => st(`x${k}`, n, i));
    const m = uniqueSymbols(list, names);
    expect(m.size).toBe(list.length);
    expect(new Set(m.values()).size).toBe(list.length);
  });
  it('ein eindeutiges Symbol bleibt, wie es ist', () => expect(uniqueSymbols([st('a', 'Velo', 'bike'), st('b', 'Yoga', 'yoga')], names).get('a')).toBe('bike'));
});

describe('Runde: eine Zahl', () => {
  const today = '2027-01-02';
  const base = { today, cfg: { since: '2026-12-01T00:00', q: {}, own: [] }, answers: [], checks: [], snooze: {} };
  it('die Zeile oben und die Karte zählen dieselben offenen Fragen', () => {
    const line = roundLine({ ...base, now: `${today}T07:30` });
    expect(line.n).toBe(openRoundItems({ ...base, part: 'morning' }).length);
    const ev = roundLine({ ...base, now: `${today}T19:00` });
    expect(ev.n).toBe(openRoundItems({ ...base, part: 'evening' }).length);
  });
});
