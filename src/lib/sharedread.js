/**
 * «Tempo» (Noah «1a-5a» 05.12.2026): one read of a big table for everybody who asks within a moment.
 * At the start of Heute the same tables were read in full over and over (measured on the phone: the ride ledger `kmBook` ten times,
 * the health days five times, the flow log eight times; every copy of a table costs the phone a few hundred ms). Here the first
 * question reads, the others within SHARE_MS get the same rows. Each caller gets its own array (a sort stays its own); the rows
 * themselves are shared, so a reader never changes a row it got (the readers that did were left on their own read).
 *
 * A save into one of these tables (the middleware counts a version per table) or a change from another window (`storagemutated`)
 * ends the sharing at once, so nobody gets rows older than their own question. Inside a liveQuery the cheap `limit(1)` read of one row
 * registers the whole table for changes of rows as well (a `primaryKeys()` read would register only adds and deletes, and a save into a
 * row that is not the first one would not run the query again), so the query still runs again after every change (the rows come from the shared read).
 */
import Dexie from 'dexie';

export const SHARE_MS = 8000;
/** The tables whose whole content is shared. Small tables are not worth it. */
export const SHARED_TABLES = ['kmBook', 'healthDays', 'flowLog', 'trips', 'visits', 'maintenance', 'notes'];

const states = new WeakMap(); // db → { ver: {table: n}, all: {table: {ver, p}} }
const stateOf = (db) => {
  let s = states.get(db);
  if (!s) states.set(db, (s = { ver: {}, all: {} }));
  return s;
};
const bump = (db, name) => {
  const s = stateOf(db);
  s.ver[name] = (s.ver[name] ?? 0) + 1;
};

/** The middleware: counts the saves into the shared tables. Call once on the database before it opens (db.js createDb does). */
export function maintainShared(db) {
  try {
    Dexie.on?.('storagemutated', (parts) => {
      const keys = Object.keys(parts ?? {});
      for (const name of SHARED_TABLES) if (!keys.length || keys.some((k) => !k.startsWith('idb://') || k.includes(`/${name}/`))) bump(db, name);
    });
  } catch {
    /* no Dexie events (a test double): the end of the sharing after SHARE_MS stays */
  }
  db.use({
    stack: 'dbcore',
    name: 'pg-shared-reads',
    create(down) {
      return {
        ...down,
        table(name) {
          const table = down.table(name);
          if (!SHARED_TABLES.includes(name)) return table;
          return {
            ...table,
            async mutate(req) {
              bump(db, name); // a read that began before this save is not handed out again, nor one that begins during it
              try {
                return await table.mutate(req);
              } finally {
                bump(db, name);
              }
            },
          };
        },
      };
    },
  });
}

// A check for the build: with VITE_FREEZE_SHARED=1 the shared rows are frozen, so a reader that changes a row throws (strict mode) instead of
// changing it for the others. The browser walk-through of this build is how the readers were checked.
const frozen = (rows) => (import.meta.env?.VITE_FREEZE_SHARED ? rows.map((r) => Object.freeze(r)) : rows);

/**
 * Every row of `name` (same as `db[name].toArray()`), read once for everybody who asks within a moment. A table that is not shared,
 * or a call inside a writing transaction (it sees its own unsaved rows), reads on its own as before.
 */
export async function readAll(db, name) {
  const T = db.table(name);
  if (!SHARED_TABLES.includes(name) || (Dexie.currentTransaction && Dexie.currentTransaction.mode !== 'readonly')) return T.toArray();
  // asked at the same time as the read, not before it (two requests one after the other cost the phone a round trip more)
  const registered = T.limit(1).toArray();
  const s = stateOf(db);
  let e = s.all[name];
  if (!e || e.ver !== (s.ver[name] ?? 0)) {
    const mine = { ver: s.ver[name] ?? 0, p: Promise.resolve(T.toArray()).then(frozen) };
    e = s.all[name] = mine;
    mine.p.catch(() => {
      if (s.all[name] === mine) delete s.all[name];
    });
    setTimeout(() => {
      if (s.all[name] === mine) delete s.all[name];
    }, SHARE_MS);
  }
  // Dexie.Promise: a liveQuery loses track of the tables it reads when it awaits a promise that began outside of it
  const [rows] = await Dexie.Promise.all([Dexie.Promise.resolve(e.p), registered]);
  return rows.slice();
}

/** For tests: forget what is known about a database. */
export function resetShared(db) {
  states.delete(db);
}
