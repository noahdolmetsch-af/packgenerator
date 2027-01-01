// Bereich: Erinnerungen und Push
// «Zwei Knöpfe in der Abend-Mitteilung» (Noah «C» 29.12.2026, Frage 2c, docs/decisions/abend-knoepfe.md): der Service-Worker-Teil läuft hier in einer
// nachgebauten Umgebung (erfundene Mitteilung, fake-indexeddb), ohne Browser.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { IDBFactory } from 'fake-indexeddb';
import { rowsOfInbox } from '../src/lib/push/inbox.js';

const SRC = readFileSync(new URL('../public/push-sw.js', import.meta.url), 'utf8');

function worker(lang = 'de-CH') {
  const handlers = {};
  const shown = [];
  const idb = new IDBFactory();
  const self = {
    registration: { scope: 'https://x.test/packgenerator/', showNotification: (title, o) => (shown.push({ title, ...o }), Promise.resolve()) },
    navigator: { language: lang },
    clients: { matchAll: async () => [], openWindow: async () => null },
    addEventListener: (k, fn) => (handlers[k] = fn),
  };
  vm.runInNewContext(SRC, { self, indexedDB: idb, Date, JSON, Promise, String, Number });
  const fire = async (k, ev) => {
    let p = null;
    await handlers[k]({ ...ev, waitUntil: (x) => (p = x) });
    await p;
  };
  const inbox = () =>
    new Promise((ok) => {
      const r = idb.open('pg-inbox', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('answers', { keyPath: 'id' });
      r.onsuccess = () => {
        const q = r.result.transaction('answers').objectStore('answers').getAll();
        q.onsuccess = () => ok(q.result);
      };
    });
  return { shown, fire, inbox };
}
const push = (msg) => ({ data: { json: () => msg } });

describe('Abend-Mitteilung mit zwei Knöpfen', () => {
  it('die Abend-Mitteilung allein trägt «Guter Tag» und «Schwerer Tag», andere Mitteilungen nicht', async () => {
    const w = worker();
    await w.fire('push', push({ title: 'Wie geht es dir?', body: 'x', url: '#/', tag: 'moment:2026-12-29' }));
    expect(w.shown[0].actions).toEqual([
      { action: 'stimmung-gut', title: 'Guter Tag' },
      { action: 'stimmung-schwer', title: 'Schwerer Tag' },
    ]);
    await w.fire('push', push({ title: 'Mittag', body: 'x', url: '#/', tag: 'qmidday:2026-12-29' }));
    await w.fire('push', push({ title: 'Mehrere', body: 'x', url: '#/', tag: 'taeglich:2026-12-29:20:30' }));
    expect(w.shown[1].actions).toBeUndefined();
    expect(w.shown[2].actions).toBeUndefined();
    // the morning message keeps its two buttons
    await w.fire('push', push({ title: 'Morgen', body: 'x', url: '#/check/morning', tag: 'qmorning:2026-12-29' }));
    expect(w.shown[3].actions.map((a) => a.action)).toEqual(['akku-gut', 'akku-muede']);
  });

  it('die Knöpfe sind englisch auf einem englischen Telefon', async () => {
    const w = worker('en-US');
    await w.fire('push', push({ title: 'x', body: 'x', url: '#/', tag: 'moment:2026-12-29' }));
    expect(w.shown[0].actions.map((a) => a.title)).toEqual(['Good day', 'Hard day']);
  });

  it('ein Tipp legt die Stimmung (8 oder 3) in den Eingang, ohne die App zu öffnen, und die App macht daraus die Antwort des Tages', async () => {
    const w = worker();
    await w.fire('notificationclick', { action: 'stimmung-gut', notification: { close() {}, data: { url: '#/' } } });
    const items = await w.inbox();
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({ qid: 'spass.stimmung', value: 8 });
    expect(items[0].id).toBe(`stimmung-${items[0].at.slice(0, 10)}`);
    const rows = rowsOfInbox(items);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ qid: 'spass.stimmung', value: 8 });
    const w2 = worker();
    await w2.fire('notificationclick', { action: 'stimmung-schwer', notification: { close() {}, data: { url: '#/' } } });
    expect((await w2.inbox())[0]).toMatchObject({ qid: 'spass.stimmung', value: 3 });
  });

  it('der Morgen-Knopf speichert weiter den Akku', async () => {
    const w = worker();
    await w.fire('notificationclick', { action: 'akku-muede', notification: { close() {}, data: { url: '#/check/morning' } } });
    expect((await w.inbox())[0]).toMatchObject({ qid: 'erholung.akku', value: 3 });
  });
});
