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

/** The rows for an exercise that ran `sec` seconds from `startedAt` (pure). */
export const medRecords = (startedAt, sec, now = Date.now()) =>
  sessionRecords({ actId: MED_ACT, startedAt, targetSec: sec, open: false, bowls: [], marks: [], bowl: null, session: { art: GUIDED_ART, tplId: null, place: null } }, sec, now, (ms) => localDay(new Date(ms)));

/** Enter it; returns the id (for Undo) or null. */
export async function enterAsMeditation(startedAt, sec) {
  const rec = medRecords(startedAt, sec);
  if (!rec) return null;
  await saveSession(db, rec);
  return rec.session.id;
}
