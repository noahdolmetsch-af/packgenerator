/**
 * «Fenster der Woche»: what the card reads, in one go (only read, nothing is written; Noah «1-5a» 01.01.2027). The card opens on Heute after the first paint, so
 * this runs a moment later and not at the start (Tempo). Every part fails on its own: a part that is missing is `null`/[] and the card says less, never more.
 */
import { loadCore } from '../wetter/kern.js';
import { loadActsLite } from '../review/actdata.js';
import { tempoRides } from '../review/werte.js';
import { PACE_KEY, paceOf } from '../pace.js';
import { loadForm } from '../form-data.js';
import { tageEingang } from '../erholung/eingang.js';
import { PLAN_KEY, planOf, restOf, mondayOf } from '../training.js';

const soft = (p, fallback) => p.catch(() => fallback);

/** → { core, trips, rides, pace, sessions, ein } for the week that starts today. `place` is the home place. */
export async function loadFenster(db, place, today) {
  const [core, trips, acts, entries, paceRow, planRow, form] = await Promise.all([
    soft(loadCore(db, place), null),
    soft(db.trips.toArray(), []),
    soft(loadActsLite(db), []),
    soft(db.kmBook.toArray(), []),
    soft(db.settings.get(PACE_KEY), null),
    soft(db.settings.get(PLAN_KEY), null),
    soft(loadForm(today, db), null),
  ]);
  const rides = tempoRides({ acts, entries, paceRides: paceRow?.value?.rides ?? [], trips });
  const sessions = [...planOf(planRow?.value), ...restOf(planRow?.value).map((day) => ({ day, rest: true, mins: 0 }))];
  const monday = mondayOf(today);
  const ein = form ? tageEingang({ table: form.table, ready: form.ready, feltBy: form.feltBy, today, monday, cfg: null }) : null;
  return { core, trips, rides, pace: paceOf(paceRow?.value ?? null), sessions, ein, monday };
}
