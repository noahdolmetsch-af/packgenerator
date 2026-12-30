// Bereich: Neuland, Träume und Abenteuer
// «Träume und Wünsche» arbeiten (Noah «alle Funde» 29.12.2026): add, change and delete a row where it lives, each with Undo. Fictional data only.
import { describe, it, expect, beforeEach } from 'vitest';
import 'fake-indexeddb/auto';
import { createDb } from '../src/lib/db.js';
import { overview } from '../src/lib/ideen/uebersicht.js';
import { addTo, renameRow, removeRow, canRename } from '../src/lib/ideen/aendern.js';
import { DREAMS_KEY } from '../src/lib/dreams.js';
import { COMPASS_KEY } from '../src/lib/compass.js';
import { LISTS_KEY } from '../src/lib/ownlists.js';

let db;
beforeEach(() => {
  db = createDb(`ideen-aendern-${Math.random().toString(36).slice(2)}`);
});

async function seed() {
  await db.settings.put({ key: DREAMS_KEY, value: { dreams: [{ id: 'a', title: 'test_data_gtp_ Gotthard', kind: 'alps', days: 2, at: '2026-10-01' }] } });
  await db.settings.put({ key: COMPASS_KEY, value: { boxes: [{ key: 'dreams', name: 'Dreams|compass' }, { key: 'ideas', name: 'Ideas|compass' }], entries: [{ id: 'e1', box: 'dreams', text: 'test_data_gtp_ Lofoten' }, { id: 'e2', box: 'ideas', text: 'test_data_gtp_ Nachtfahrt' }] } });
  await db.settings.put({ key: LISTS_KEY, value: [{ id: 'ideas', name: 'My ideas', check: true, items: [{ id: 'i1', text: 'test_data_gtp_ Picknick?', done: null, at: '2026-10-02' }] }] });
  await db.items.put({ id: 'g1', name: 'test_data_gtp_ Lenkertasche', ownership: 'wishlist' });
  await db.frei.put({ id: 'l1', kind: 'longing', text: 'Meer', data: { dest: 'test_data_gtp_ Sardinien' }, at: '2026-10-03' });
}
async function read() {
  const [dr, co, li, items, longings] = await Promise.all([db.settings.get(DREAMS_KEY), db.settings.get(COMPASS_KEY), db.settings.get(LISTS_KEY), db.items.toArray(), db.frei.where('kind').equals('longing').toArray()]);
  return overview({ dreams: dr?.value, compass: co?.value, lists: li?.value, longings, items });
}
const row = (o, word, text) => o[word].rows.find((r) => r.text === text);

describe('Träume und Wünsche: ändern', () => {
  it('jede Zeile sagt, was sie ist und wohin sie führt: der Wunsch zu seinem Teil, die Idee zu ihrer Liste', async () => {
    await seed();
    const o = await read();
    expect(row(o, 'wishes', 'test_data_gtp_ Lenkertasche')).toMatchObject({ kind: 'wish', rid: 'g1', href: '#/gear?item=g1' });
    expect(row(o, 'ideas', 'test_data_gtp_ Picknick?')).toMatchObject({ kind: 'idea', rid: 'i1', href: '#/calendar/list/ideas' });
    expect(row(o, 'dreams', 'test_data_gtp_ Lofoten')).toMatchObject({ kind: 'compass', rid: 'e1' });
    expect(row(o, 'dreams', 'test_data_gtp_ Sardinien')).toMatchObject({ kind: 'longing', rid: 'l1' });
    expect(canRename(row(o, 'wishes', 'test_data_gtp_ Lenkertasche'))).toBe(false);
    expect(canRename(row(o, 'dreams', 'test_data_gtp_ Gotthard'))).toBe(true);
  });

  it('neu: ein Traum, ein Wunsch und eine Idee landen dort, wo sie hingehören, und Rückgängig nimmt sie weg', async () => {
    await seed();
    const d = await addTo('dreams', '  test_data_gtp_ Nordkap  ', { db });
    const w = await addTo('wishes', 'test_data_gtp_ Pumpe', { db });
    const i = await addTo('ideas', 'test_data_gtp_ Sonnenaufgang?', { db });
    let o = await read();
    expect(o.dreams.rows.map((r) => r.text)).toContain('test_data_gtp_ Nordkap');
    expect(row(o, 'wishes', 'test_data_gtp_ Pumpe')).toMatchObject({ kind: 'wish' });
    expect(o.ideas.rows.map((r) => r.text)).toContain('test_data_gtp_ Sonnenaufgang?');
    await d.undo();
    await w.undo();
    await i.undo();
    o = await read();
    expect([o.dreams.n, o.wishes.n, o.ideas.n]).toEqual([3, 1, 2]);
  });

  it('die erste Idee macht die Liste «Meine Ideen», ein leerer Text ändert nichts', async () => {
    const r = await addTo('ideas', 'test_data_gtp_ Erste', { db, t: (s) => s });
    expect((await db.settings.get(LISTS_KEY)).value.map((l) => l.id)).toEqual(['ideas']);
    expect((await read()).ideas.n).toBe(1);
    await r.undo();
    expect((await db.settings.get(LISTS_KEY)).value).toEqual([]);
    expect((await addTo('dreams', '   ', { db })).undo).toBeNull();
  });

  it('umbenennen schreibt am richtigen Ort (Traum, Kompass, Reisewunsch, Idee) und Rückgängig stellt es her', async () => {
    await seed();
    let o = await read();
    const undos = [];
    for (const [word, text] of [['dreams', 'test_data_gtp_ Gotthard'], ['dreams', 'test_data_gtp_ Lofoten'], ['dreams', 'test_data_gtp_ Sardinien'], ['ideas', 'test_data_gtp_ Picknick?']]) {
      undos.push((await renameRow(row(o, word, text), `${text} neu`, { db })).undo);
    }
    o = await read();
    expect(o.dreams.rows.map((r) => r.text)).toEqual(['test_data_gtp_ Gotthard neu', 'test_data_gtp_ Lofoten neu', 'test_data_gtp_ Sardinien neu']);
    expect((await db.frei.get('l1')).data.dest).toBe('test_data_gtp_ Sardinien neu');
    expect(o.ideas.rows.map((r) => r.text)).toContain('test_data_gtp_ Picknick? neu');
    for (const u of undos) await u();
    o = await read();
    expect(o.dreams.rows.map((r) => r.text)).toEqual(['test_data_gtp_ Gotthard', 'test_data_gtp_ Lofoten', 'test_data_gtp_ Sardinien']);
  });

  it('ein Wunsch wird hier nicht umbenannt, derselbe Name ändert nichts', async () => {
    await seed();
    const o = await read();
    expect((await renameRow(row(o, 'wishes', 'test_data_gtp_ Lenkertasche'), 'x', { db })).undo).toBeNull();
    expect((await renameRow(row(o, 'dreams', 'test_data_gtp_ Gotthard'), 'test_data_gtp_ Gotthard', { db })).undo).toBeNull();
  });

  it('löschen nimmt die Zeile dort weg, wo sie liegt, und Rückgängig bringt sie genau zurück', async () => {
    await seed();
    const before = await read();
    const undos = [];
    for (const r of [...before.dreams.rows, ...before.wishes.rows, ...before.ideas.rows]) undos.push((await removeRow(r, { db })).undo);
    const gone = await read();
    expect([gone.dreams.n, gone.wishes.n, gone.ideas.n]).toEqual([0, 0, 0]);
    for (const u of undos.reverse()) await u();
    const back = await read();
    expect(back.dreams.rows.map((r) => r.text)).toEqual(before.dreams.rows.map((r) => r.text));
    expect(back.wishes.rows.map((r) => r.text)).toEqual(before.wishes.rows.map((r) => r.text));
    expect(back.ideas.rows.map((r) => r.text)).toEqual(before.ideas.rows.map((r) => r.text));
  });

  it('ein Wunsch, der auf einer Tour steht, verlässt sie beim Löschen und kommt mit Rückgängig dorthin zurück', async () => {
    await seed();
    await db.trips.put({ id: 't1', title: 'test_data_gtp_ Tour', packed: { g1: true }, extras: ['g1'] });
    const o = await read();
    const { undo } = await removeRow(row(o, 'wishes', 'test_data_gtp_ Lenkertasche'), { db });
    expect(await db.items.get('g1')).toBeUndefined();
    await undo();
    expect((await db.items.get('g1')).name).toBe('test_data_gtp_ Lenkertasche');
    expect((await db.trips.get('t1')).title).toBe('test_data_gtp_ Tour');
  });
});
