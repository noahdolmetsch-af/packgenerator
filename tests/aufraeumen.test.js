// Bereich: Touren
// «Aufräumen» bei den Vorlagen (Noah «1-5a» 19.12.2026): the general rules find what to tidy, every step keeps the
// items and is undone with its snapshot. Fictional data only.
import 'fake-indexeddb/auto';
import { describe, it, expect } from 'vitest';
import { createDb } from '../src/lib/db.js';
import { SETS_KEY } from '../src/lib/sets.js';
import { TEMPLATES_KEY, templateEntries } from '../src/lib/templates.js';
import { undoBulk } from '../src/lib/gear/bulk.js';
import { humanize, isTempRange, looksLikeTest, isSlugName, isTechName, looksEnglish, cleanupFindings, applyFinding } from '../src/lib/tpl/aufraeumen.js';
import { lang } from '../src/lib/i18n.svelte.js';

lang.v = 'en';
const P = 'test_data_gtp_';
const item = (id, sets = []) => ({ id, name: `${P}${id}`, ownership: 'owned', sets });
const linked = (id, name, blocks, extra = {}) => ({ id, name, blocks, extras: [], without: {}, slots: {}, qty: {}, ...extra });

const ITEMS = [
  item('a1', ['u-front', 'u-all']), item('a2', ['u-front', 'u-all']),
  item('b1', ['u-back', 'u-all']), item('b2', ['u-back', 'u-all']),
  item('c1', ['u-kit-handschuhe']), item('c2', ['u-kit-handschuhe']),
  item('d1', ['u-kit-10-20-c-mild']),
  item('e1', ['u-probe']), item('e2', ['u-kit-long']),
];
const SETS = [
  { key: 'u-front', name: `${P}Vorne` }, { key: 'u-back', name: `${P}Hinten` }, { key: 'u-all', name: `${P}Alles` },
  { key: 'u-probe', name: 'Test-Baustein' }, { key: 'u-kit-long', name: 'KITEveryRideOhneLeerzeichen' }, { key: 'w-cold', name: `${P}Kalt`, preset: true },
];
const TPLS = [
  linked('t-all', `${P}Grosse Tour`, ['u-all']),
  linked('t-same', `${P}Grosse Tour fast gleich`, ['u-front', 'u-back']),
  linked('t-test', 'Testvorlage', ['u-front'], { archivedAt: '2026-12-01T10:00:00Z' }),
  linked('t-slug', 'kleine-feine-runde', ['u-front'], { domain: 'daily' }),
  linked('t-en', `${P}Englisch`, ['u-back'], { note: 'Light setup for short rides with the bags', days: 2 }),
];
const TRIPS = [{ id: 'tr1', title: `${P}Tour`, templateId: 't-same', entries: [] }];

let n = 0;
async function dbWith() {
  const db = createDb(`aufraeumen-${++n}`);
  await db.items.bulkPut(structuredClone(ITEMS));
  await db.trips.bulkPut(structuredClone(TRIPS));
  await db.settings.bulkPut([{ key: SETS_KEY, value: structuredClone(SETS) }, { key: TEMPLATES_KEY, value: structuredClone(TPLS) }]);
  return db;
}
const findings = () => cleanupFindings({ items: ITEMS, setsValue: SETS, templates: TPLS, trips: TRIPS });
const byKind = (kind) => findings().filter((f) => f.kind === kind);

describe('the words', () => {
  it('reads a technical key and knows tests, slugs and English', () => {
    expect(humanize('u-kit-10-20-c-mildes-kit')).toBe('10–20 °C mildes kit');
    expect(humanize('u-kit-handschuhe')).toBe('Handschuhe');
    expect(isTempRange('u-kit-10-20-c-mild')).toBe(true);
    expect(isTempRange('u-kit-handschuhe')).toBe(false);
    expect(looksLikeTest('Test-Baustein')).toBe(true);
    expect(looksLikeTest('Leichte Runde')).toBe(false);
    expect(looksLikeTest('favorites-tested-bikepacking-gear')).toBe(false);
    expect(looksLikeTest('DailyTest')).toBe(true);
    expect(looksLikeTest('WinterRideWithRain/Snow')).toBe(false);
    expect(isTechName('WinterRideWithRain/Snow')).toBe(true);
    expect(humanize('WinterRideWithRain/Snow')).toBe('Winter Ride With Rain/Snow');
    expect(looksLikeTest('test_data_gtp_Bikepacking Wochenende')).toBe(false);
    expect(isSlugName('kleine-feine-runde')).toBe(true);
    expect(isSlugName('Kleine Runde')).toBe(false);
    expect(looksEnglish('Light setup for short rides with the bags')).toBe(true);
    expect(looksEnglish('Leicht und kurz mit den Taschen für einen Tag')).toBe(false);
  });
});

describe('what the app finds', () => {
  it('names loose blocks, leaves out a single-item temperature kit and a test block', () => {
    expect(byKind('name').map((f) => f.key)).toEqual(['u-kit-handschuhe']);
    expect(byKind('drop').map((f) => [f.key, f.why])).toEqual([['u-kit-10-20-c-mild', 'temp'], ['u-probe', 'test'], ['u-kit-long', 'test']]);
  });
  it('keeps a temperature kit to name when there are no weather blocks', () => {
    const f = cleanupFindings({ items: ITEMS, setsValue: SETS.filter((s) => !s.preset), templates: [], trips: [] });
    expect(f.find((x) => x.key === 'u-kit-10-20-c-mild')?.kind).toBe('name');
  });
  it('splits a block that is the sum of others', () => {
    const [s] = byKind('split');
    expect(s.key).toBe('u-all');
    expect(s.parts.map((p) => p.key).sort()).toEqual(['u-back', 'u-front']);
    expect(s.tpls).toEqual(['t-all']);
  });
  it('puts together two templates with the same items and keeps the one with trips', () => {
    const [m] = byKind('merge');
    expect([m.keepId, m.dropId]).toEqual(['t-same', 't-all']);
    expect(m.name).toBe(`${P}Grosse Tour`);
  });
  it('deletes a test template also when archived, renames a slug, describes in German', () => {
    expect(byKind('tpldel').map((f) => f.tplId)).toEqual(['t-test']);
    expect(byKind('tplname')[0]).toMatchObject({ tplId: 't-slug', suggested: 'Kleine feine runde' });
    const [d] = byKind('tpldesc');
    expect(d.tplId).toBe('t-en');
    expect(d.suggested).toMatch(/^Bikepacking · 2 days/);
    expect(d.suggested).toContain('2 items');
  });
  it('finds nothing in a tidy set', () => {
    const items = [item('x1', ['u-front']), item('x2', ['u-back'])];
    const setsValue = SETS.slice(0, 2);
    expect(cleanupFindings({ items, setsValue, templates: [linked('t1', `${P}Eins`, ['u-front'])], trips: [] })).toEqual([]);
  });
});

describe('every step keeps the items and is undone', () => {
  it('split: the template keeps exactly its items, undo brings the block back', async () => {
    const db = await dbWith();
    const before = templateEntries(TPLS[0], ITEMS, SETS).map((e) => e.itemId).sort();
    const { snap } = await applyFinding(db, byKind('split')[0]);
    const items = await db.items.toArray();
    const sets = (await db.settings.get(SETS_KEY)).value;
    const tpl = (await db.settings.get(TEMPLATES_KEY)).value.find((x) => x.id === 't-all');
    expect(items).toHaveLength(ITEMS.length);
    expect(items.some((i) => i.sets.includes('u-all'))).toBe(false);
    expect(sets.some((s) => s.key === 'u-all')).toBe(false);
    expect(tpl.blocks.sort()).toEqual(['u-back', 'u-front']);
    expect(templateEntries(tpl, items, sets).map((e) => e.itemId).sort()).toEqual(before);
    await undoBulk(db, snap);
    expect((await db.items.get('a1')).sets).toContain('u-all');
    expect((await db.settings.get(TEMPLATES_KEY)).value.find((x) => x.id === 't-all').blocks).toEqual(['u-all']);
  });
  it('name: gives a name, refuses a taken one', async () => {
    const db = await dbWith();
    const f = byKind('name')[0];
    expect(await applyFinding(db, f, { name: `${P}vorne` })).toEqual({ error: 'taken' });
    expect(await applyFinding(db, f, { name: ' ' })).toEqual({ error: 'empty' });
    const { snap } = await applyFinding(db, f, { name: `${P}Handschuhe` });
    expect((await db.settings.get(SETS_KEY)).value.find((s) => s.key === f.key)?.name).toBe(`${P}Handschuhe`);
    await undoBulk(db, snap);
    expect((await db.settings.get(SETS_KEY)).value.some((s) => s.key === f.key)).toBe(false);
  });
  it('merge: one template stays, trips follow it, undo brings both back', async () => {
    const db = await dbWith();
    const f = byKind('merge')[0];
    const { snap } = await applyFinding(db, f, { name: `${P}Grosse Tour` });
    const list = (await db.settings.get(TEMPLATES_KEY)).value;
    expect(list.some((x) => x.id === f.dropId)).toBe(false);
    expect(list.find((x) => x.id === f.keepId).name).toBe(`${P}Grosse Tour`);
    expect((await db.trips.get('tr1')).templateId).toBe(f.keepId);
    await undoBulk(db, snap);
    expect((await db.settings.get(TEMPLATES_KEY)).value).toHaveLength(TPLS.length);
  });
  it('tpldel, tplname and tpldesc change only that template', async () => {
    const db = await dbWith();
    await applyFinding(db, byKind('tpldel')[0]);
    await applyFinding(db, byKind('tplname')[0], { name: 'Kleine feine Runde' });
    await applyFinding(db, byKind('tpldesc')[0], { name: '2 Tage · 2 Teile' });
    const list = (await db.settings.get(TEMPLATES_KEY)).value;
    expect(list.map((x) => x.id)).toEqual(['t-all', 't-same', 't-slug', 't-en']);
    expect(list.find((x) => x.id === 't-slug').name).toBe('Kleine feine Runde');
    expect(list.find((x) => x.id === 't-en').note).toBe('2 Tage · 2 Teile');
    expect(await db.items.count()).toBe(ITEMS.length);
    expect(await applyFinding(db, byKind('tpldel')[0])).toEqual({ error: 'gone' });
  });
});
