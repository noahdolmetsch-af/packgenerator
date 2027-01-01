// Bereich: Touren
// Impeccable Vorlagen-Seite 01.01.2027 (Noah «1a 2a 3a 4a 5a»): the second line of a row (blocksShort), «Aus deinen Touren» by kind of trip
// (tripSources with area) and the step «Take over all n descriptions» with one Undo (applyDescriptions). Fictional data only.
import 'fake-indexeddb/auto';
import { describe, it, expect } from 'vitest';
import { createDb } from '../src/lib/db.js';
import { TEMPLATES_KEY } from '../src/lib/templates.js';
import { undoBulk } from '../src/lib/gear/bulk.js';
import { blocksShort, tripSources } from '../src/lib/tpl/view.js';
import { applyDescriptions } from '../src/lib/tpl/aufraeumen.js';
import { lang } from '../src/lib/i18n.svelte.js';

lang.v = 'en';
const P = 'test_data_gtp_';
const SETS = [{ key: 'u-a', name: `${P}Regen` }, { key: 'u-b', name: `${P}Licht` }, { key: 'u-c', name: `${P}Schlaf` }];
const tpl = (blocks, extras = []) => ({ id: 't', name: `${P}V`, blocks, extras, without: {}, slots: {}, qty: {} });

describe('blocksShort: the quiet second line of a template row', () => {
  it('names at most two blocks and counts the rest', () => {
    expect(blocksShort(tpl(['standard', 'u-a']), SETS)).toBe(`Standard + ${P}Regen`);
    expect(blocksShort(tpl(['standard', 'u-a', 'u-b', 'u-c']), SETS)).toBe(`Standard + ${P}Regen + 2`);
  });
  it('does not repeat the single items (they are in the count of the first line)', () => {
    expect(blocksShort(tpl(['standard'], ['i1', 'i2', 'i3']), SETS)).toBe('Standard');
  });
  it('gives nothing without blocks', () => {
    expect(blocksShort(tpl([], ['i1']), SETS)).toBe('');
    expect(blocksShort({ id: 'old', name: 'x', entries: [{ itemId: 'a' }] }, SETS)).toBe('');
  });
});

describe('tripSources follows the kind of trip', () => {
  const trip = (id, domain, startDate) => ({ id, title: id, domain, startDate, entries: [{ itemId: 'a' }] });
  const trips = [trip('bike1', 'bikepacking', '2026-10-20'), trip('hike1', 'hiking', '2026-10-22'), trip('bike2', undefined, '2026-09-25')];
  // two planned trips (the list keeps two) and one ridden, rated trip of a trip without a kind
  const infos = { bike1: { state: 'plan' }, hike1: { state: 'plan' }, bike2: { state: 'rated' } };
  const ids = (list) => list.map((s) => s.trip.id).sort();
  it('all kinds without an area', () => {
    expect(ids(tripSources(trips, infos, [], '2026-10-01'))).toEqual(['bike1', 'bike2', 'hike1']);
    expect(ids(tripSources(trips, infos, [], '2026-10-01', 'all'))).toEqual(['bike1', 'bike2', 'hike1']);
  });
  it('only the trips of the chosen area (a trip without a kind is a bikepacking trip)', () => {
    expect(ids(tripSources(trips, infos, [], '2026-10-01', 'hiking'))).toEqual(['hike1']);
    expect(ids(tripSources(trips, infos, [], '2026-10-01', 'bikepacking'))).toEqual(['bike1', 'bike2']);
  });
});

describe('applyDescriptions: one step, one Undo', () => {
  const EN = 'Rides with the bags for long days and changeable weather, plus one';
  const list = [
    { id: 'a', name: `${P}A`, note: EN },
    { id: 'b', name: `${P}B`, note: EN },
    { id: 'c', name: `${P}C`, note: 'Meine eigene Beschreibung' },
  ];
  async function dbWith() {
    const db = createDb(`test-desc-${Math.random().toString(36).slice(2)}`);
    await db.settings.put({ key: TEMPLATES_KEY, value: list });
    return db;
  }
  it('changes every English description, leaves the others, and Undo brings all back', async () => {
    const db = await dbWith();
    const out = await applyDescriptions(db, [{ tplId: 'a', text: 'Bikepacking · 2 Tage' }, { tplId: 'b', text: 'Bikepacking · 3 Tage' }, { tplId: 'c', text: 'soll nicht gelten' }]);
    expect(out.n).toBe(2);
    const now = (await db.settings.get(TEMPLATES_KEY)).value;
    expect(now.map((x) => x.note)).toEqual(['Bikepacking · 2 Tage', 'Bikepacking · 3 Tage', 'Meine eigene Beschreibung']);
    await undoBulk(db, out.snap);
    expect((await db.settings.get(TEMPLATES_KEY)).value.map((x) => x.note)).toEqual([EN, EN, 'Meine eigene Beschreibung']);
  });
  it('an empty text or a template that is gone changes nothing', async () => {
    const db = await dbWith();
    expect(await applyDescriptions(db, [{ tplId: 'a', text: '  ' }, { tplId: 'zzz', text: 'x' }])).toEqual({ error: 'gone' });
    expect((await db.settings.get(TEMPLATES_KEY)).value.map((x) => x.note)[0]).toBe(EN);
  });
});
