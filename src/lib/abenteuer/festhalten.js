/**
 * «Abenteuer festhalten»: the adventures you kept, with name, day, photo, a note and «would you do it again?».
 * Setting 'abenteuer' = { items: [{ id, name, day, km, rideId, photo, note, again, at }] }, in every backup.
 * The ride is only read (db.rides); nothing about it is changed. Pure parts here, the writes take the Dexie db.
 * Tested in tests/abenteuer-festhalten.test.js.
 */
export const ABENTEUER_KEY = 'abenteuer';
export const AGAIN = ['yes', 'other', 'no'];
/** A ride counts as a «last ride» to keep from this km on, and only for this many days back. */
export const MIN_KM = 15;
export const BACK_DAYS = 14;

const uid = () => `ab-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

export function storeOf(value) {
  const items = Array.isArray(value?.items) ? value.items.filter((x) => x?.id) : [];
  return { items };
}

/** The kept adventures, newest first. */
export const listOf = (value) => [...storeOf(value).items].sort((a, b) => String(b.day).localeCompare(String(a.day)) || String(b.at ?? '').localeCompare(String(a.at ?? '')));

/** A new item; null without a name. */
export function newItem({ name, day, km = null, rideId = null, photo = null, note = '', again = null }, { id = uid(), now = new Date().toISOString() } = {}) {
  const n = String(name ?? '').trim();
  if (!n || !day) return null;
  return { id, name: n, day, km: Number.isFinite(Number(km)) && km != null ? Number(km) : null, rideId, photo, note: String(note ?? '').trim(), again: AGAIN.includes(again) ? again : null, at: now };
}

/** Calendar-day arithmetic: the day n days before `day` (YYYY-MM-DD). */
export function daysBefore(day, n) {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() - n);
  return d.toISOString().slice(0, 10);
}

/**
 * The last rides to offer for «Festhalten»: the longest rides of the last days that are not kept yet, at most n, newest first.
 * rides: db.rides rows ({ id, date, km, name }). Rides that are not outdoors rides (no km) are left out.
 */
export function lastRides(rides = [], value, today, { n = 3 } = {}) {
  const kept = new Set(storeOf(value).items.map((x) => x.rideId).filter(Boolean));
  const from = daysBefore(today, BACK_DAYS);
  return rides
    .filter((r) => r?.id && r.date && r.date >= from && r.date <= today && Number(r.km) >= MIN_KM && !kept.has(r.id))
    .sort((a, b) => b.date.localeCompare(a.date) || Number(b.km) - Number(a.km))
    .slice(0, n);
}

async function write(db, fn) {
  const before = storeOf((await db.settings.get(ABENTEUER_KEY))?.value);
  const after = { items: fn(before.items) };
  await db.settings.put({ key: ABENTEUER_KEY, value: after });
  return { before, after };
}

/** Keeps an adventure; { item, undo } or null without a name or day. */
export async function addItem(db, fields, opts) {
  const item = newItem(fields, opts);
  if (!item) return null;
  const { before } = await write(db, (l) => [...l, item]);
  return { item, undo: () => db.settings.put({ key: ABENTEUER_KEY, value: before }) };
}

/** Changes an adventure (name, note, again, photo). */
export async function updateItem(db, id, changes) {
  const { before } = await write(db, (l) => l.map((x) => (x.id !== id ? x : { ...x, ...changes, name: String(changes.name ?? x.name).trim() || x.name })));
  return { undo: () => db.settings.put({ key: ABENTEUER_KEY, value: before }) };
}

/** Removes an adventure; the ride, photo files and Neuland stay as they are. */
export async function removeItem(db, id) {
  const { before } = await write(db, (l) => l.filter((x) => x.id !== id));
  return { undo: () => db.settings.put({ key: ABENTEUER_KEY, value: before }) };
}
