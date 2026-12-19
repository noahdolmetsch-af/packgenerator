// Bereich: Touren
// Skitour-Weg Frage 3a (Noah 19.12.2026 «1-5a»): a ski tour walks four ski steps in the Tour-Pfad (route and day, Tour planen,
// backpack check, start check), each on its ski page; «Weiter mit …» and «Meine Tour» read the same rule. Fictional data only.
import './setup/de.js';
import { describe, it, expect, afterEach } from 'vitest';
import { tourStand } from '../src/lib/tourpfad/stand.js';
import { rowWords } from '../src/lib/tourpfad/saetze.js';
import { tourNext } from '../src/lib/tourpfad/naechstes.js';
import { addDays } from '../src/lib/phase.js';
import { lang } from '../src/lib/i18n.svelte.js';

afterEach(() => (lang.v = 'en'));
const D0 = '2026-12-19';
const ID = 'test_data_gtp_ski1';
const es = (n, p = 0) => Array.from({ length: n }, (_, i) => ({ itemId: `i${i}`, packed: i < p }));
const ski = (extra = {}) => ({ id: ID, title: 'test_data_gtp_ Chli Gumen', domain: 'ski', startDate: addDays(D0, 7), days: 1, entries: es(26), ready: [], status: 'planned', ski: { peak: 'test_data_gtp_ Chli Gumen' }, ...extra });
const keys = (s) => s.phases.flatMap((p) => p.rows.map((r) => r.key));
const row = (s, k) => s.phases.flatMap((p) => p.rows).find((r) => r.key === k);

describe('a ski tour in four steps', () => {
  it('has the four ski steps, then arrive and the debrief; no weather, travel, food or body rows', () => {
    const s = tourStand(ski(), { today: D0 });
    expect(keys(s)).toEqual(['ski-tag', 'ski-plan', 'ski-check', 'ski-start', 'ankommen', 'rueckblick']);
    expect(row(s, 'ski-plan').href).toBe(`#/ski/plan/${ID}`);
    expect(row(s, 'ski-check').href).toBe(`#/ski/check/${ID}`);
    expect(row(s, 'ski-start').href).toBe(`#/ski/start/${ID}`);
    expect(row(s, 'rueckblick').href).toBe(`#/ski/after/${ID}`);
  });
  it('a week before: route and day done, Tour planen is next; the start check waits for the tour day', () => {
    const s = tourStand(ski(), { today: D0 });
    expect(s.phase).toBe('planen');
    expect(row(s, 'ski-tag').state).toBe('done');
    expect(row(s, 'ski-start').state).toBe('later');
    expect(s.next.key).toBe('ski-plan');
    expect(tourNext(ski(), { today: D0 })).toMatchObject({ key: 'ski-plan', href: `#/ski/plan/${ID}`, onPage: false });
  });
  it('times planned make Tour planen begun, the bulletin makes it done', () => {
    expect(row(tourStand(ski({ ski: { plan: { leaveAt: '06:10' } } }), { today: D0 }), 'ski-plan').state).toBe('part');
    expect(row(tourStand(ski({ ski: { plan: { level: 2 } } }), { today: D0 }), 'ski-plan').state).toBe('done');
  });
  it('two days before the packing comes next, in the backpack check', () => {
    const t = ski({ startDate: addDays(D0, 2), ski: { plan: { level: 2 } } });
    const s = tourStand(t, { today: D0 });
    expect(s.phase).toBe('vorbereiten');
    expect(s.next.key).toBe('ski-check');
    expect(rowWords(s.next).title).toBe('Pack the backpack');
  });
  it('on the tour day the start check opens and counts the five checks', () => {
    const ready = [{ id: 'lvs', done: true }, { id: 'battery', done: true }];
    const s = tourStand(ski({ startDate: D0, entries: es(4, 4), packedAt: `${D0}T05:00:00Z`, ready }), { today: D0 });
    expect(row(s, 'ski-start').state).toBe('part');
    expect(rowWords(row(s, 'ski-start')).line).toBe('2 of 5 done');
  });
  it('the words in German', () => {
    lang.v = 'de';
    const s = tourStand(ski(), { today: D0 });
    expect(rowWords(row(s, 'ski-tag')).title).toBe('Route und Tag');
    expect(rowWords(row(s, 'ski-start')).line).toBe('Am Parkplatz, am Tourtag');
    expect(tourNext(ski(), { today: D0 }).button).toBe('Weiter mit Tour planen');
  });
});
