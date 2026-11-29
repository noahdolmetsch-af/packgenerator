/**
 * «Dein Traum passt» on Heute (Abenteuer, Noah 29.11.2026): Heute never works the days out itself (Tempo). The days are worked out on
 * «Abenteuer › Als Nächstes», or once at rest when Heute opens and the kept answer is old; the small answer is kept in db.meta
 * (never exported): { at, day, items: [{ id, title, day }] } = the dreams that fit one of the next days. Pure parts here.
 * Tested in tests/abenteuer-snapshot.test.js.
 */
import { DREAMS_KEY, storeOf } from '../dreams.js';
import { traumPasst, activeParts } from './passt.js';

export const SNAP_KEY = 'abenteuer.passt';
export const SKIP_KEY = 'abenteuer.passt.skip';
/** A kept answer is used for this many hours. */
export const MAX_AGE_H = 3;

const fin = (v) => typeof v === 'number' && Number.isFinite(v);

/** The kept answer, or null when it is missing or broken. */
export function snapOf(v) {
  if (!v || !fin(v.at) || typeof v.day !== 'string' || !Array.isArray(v.items)) return null;
  return { at: v.at, day: v.day, sig: typeof v.sig === 'string' ? v.sig : '', items: v.items.filter((x) => x?.id && x.title && x.day) };
}

/** A short mark of the triggers (dream ids and their switches): a new or changed trigger makes the kept answer old at once. */
export const sigOf = (dreams = []) => JSON.stringify(dreams.map((d) => [d.id, d.ausloeser]));

/** The answer to keep: the dreams that fit, with their earliest fitting day. */
export function makeSnap(dreams, lagen, now) {
  return { at: now, day: lagen[0]?.day ?? '', sig: sigOf(dreams.filter((d) => activeParts(d.ausloeser).length)), items: traumPasst(dreams, lagen).map((x) => ({ id: x.dream.id, title: x.dream.title, day: x.day })) };
}

/** Is a new answer due? The kept one is from another day, older than MAX_AGE_H, or made for other triggers (`sig`, when given). */
export const stale = (snap, now, today, sig = null) => !snap || snap.day !== today || now - snap.at > MAX_AGE_H * 36e5 || (sig != null && snap.sig !== sig);

/** The open dreams that have a trigger. */
export const withTrigger = (dreamsValue) => storeOf(dreamsValue).dreams.filter((d) => !d.tripId && activeParts(d.ausloeser).length);

/** What Heute shows: the dreams that fit today or tomorrow → [{ id, title, day, today }], none after «Not today». */
export function lineOf(snap, today, tomorrow, skip = null) {
  if (!snap || snap.day !== today || skip === today) return [];
  return snap.items.filter((x) => x.day === today || x.day === tomorrow).map((x) => ({ ...x, today: x.day === today }));
}

/**
 * Works the days out and keeps the answer. Only when a dream has a trigger (else an empty answer is kept, so Heute asks no more today).
 * `load` gives { lagen } (laden.js ladeLagen); it is passed in so Heute can import it only when needed.
 */
export async function refreshSnap(db, load, now = Date.now()) {
  const dreams = withTrigger((await db.settings.get(DREAMS_KEY))?.value);
  let snap;
  if (!dreams.length) {
    const { localDay } = await import('../localday.js');
    snap = { at: now, day: localDay(new Date(now)), sig: sigOf([]), items: [] };
  } else {
    const { lagen } = await load(db, { now });
    snap = makeSnap(dreams, lagen, now);
  }
  await db.meta.put({ key: SNAP_KEY, value: snap });
  return snap;
}
