// «Immer so?» (Probe 5 von «Mutiger bedienen», Noah «1-5a» 19.12.2026, docs/decisions/immerso.md): when you did the same thing three times,
// one row in «Up now» asks once whether it should always be like this. «Ja» makes it the rule (Undo), «Nein» never asks again, «later»
// waits a week; at most one such question a day. The row: lib/immerso/frage.js; the rules: lib/immerso/immerso.js; the writes:
// lib/immerso/apply.js. Behind the switch «Immer so?» (Me › Appearance › To try out).
// Tempo: this file imports nothing but the database; the row loads when Heute is ready, the lists only while the switch is on.
import { liveQuery } from 'dexie';
import { db } from '../../../db.js';
import { IMMER_KEY } from '../../../immerso/zaehlen.js';
import { ROWS_KEY } from '../../rows.js';

// = LEARN_OFF of pack/taschelernen.js, written out so Heute's first file does not load the packing rules (tests/immerso.test.js checks it)
export const BAG_OFF = 'bagLearnOff';
const st = $state({ cfg: null, rows: null, off: [], items: [], trips: [], debriefs: [], bikes: [], ready: false });
let frage = $state.raw(null);
let loading = false;
let started = false;
function load() {
  if (loading) return;
  loading = true;
  import('../../../immerso/frage.js').then((m) => (frage = m)).catch(() => {});
}
function start() {
  if (started) return;
  started = true;
  const watch = (q, set) => liveQuery(q).subscribe({ next: set, error: () => {} });
  watch(() => db.settings.bulkGet([IMMER_KEY, ROWS_KEY, BAG_OFF]), (v) => {
    st.cfg = v?.[0]?.value ?? null;
    st.rows = v?.[1]?.value ?? null;
    st.off = v?.[2]?.value ?? [];
    st.ready = true;
  });
  watch(() => db.items.toArray(), (v) => (st.items = v ?? []));
  watch(() => db.trips.toArray(), (v) => (st.trips = v ?? []));
  watch(() => db.debriefs.toArray(), (v) => (st.debriefs = v ?? []));
  watch(() => db.bikes.toArray(), (v) => (st.bikes = v ?? []));
}

export const rows = (h) => {
  if (!h?.ready) return [];
  load();
  if (!frage || !frage.on()) return [];
  start();
  return st.ready ? frage.questionRows(st, h.today) : [];
};
