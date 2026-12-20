/**
 * «Übungen» on Hören: a finished breathing or meditation exercise entered as a meditation of the kind «Guided», the same rows the timer of the
 * meditation page writes (flowmed.js sessionRecords, flowdb.js saveSession; it ticks the unit «Meditation» of the day like a session).
 * Only on a tap, only when the activity «Meditation» is there.
 */
import { db } from '../db.js';
import { sessionRecords } from '../flowmed.js';
import { saveSession } from '../flowdb.js';
import { GUIDED_ART } from '../medplaylist.js';
import { localDay } from '../localday.js';

export const MED_ACT = 'meditation';

/** Is there a meditation activity to enter it in? */
export const hasMeditation = async () => !!(await db.flowActs.get(MED_ACT).catch(() => null));

/**
 * The rows for an exercise that ran `sec` seconds from `startedAt` (pure). guided: the id of the exercise (uebungen.js); the session keeps it as
 * `guided`, so «Meditation merkt, wann Ruhe guttut» (ruhe/uebung.js exKey, Schritt 3) learns per exercise.
 */
export const medRecords = (startedAt, sec, now = Date.now(), guided = null) => {
  const rec = sessionRecords({ actId: MED_ACT, startedAt, targetSec: sec, open: false, bowls: [], marks: [], bowl: null, session: { art: GUIDED_ART, tplId: null, place: null } }, sec, now, (ms) => localDay(new Date(ms)));
  if (rec && guided) rec.session.guided = String(guided);
  return rec;
};

/** Enter it; returns the id (for Undo) or null. guided: the id of the exercise. */
export async function enterAsMeditation(startedAt, sec, guided = null) {
  const rec = medRecords(startedAt, sec, Date.now(), guided);
  if (!rec) return null;
  await saveSession(db, rec);
  return rec.session.id;
}
