/**
 * «Ruhige Karten» in the first days (Noah «1-5a» 01.01.2027, 4a; docs/decisions/erster-start-ruhige-karten.md).
 * Three calm cards, each with «Not now» (rests 30 days), never more than ONE at a time, on Heute:
 *   backup    from day 3 after the first start, while no backup was ever saved
 *   reminder  a planned tour of your own is coming and the evening-before message is off
 *   strava    a ride of your own is in the app and Strava is not connected
 *   learned   «What the app noticed about you» (Paket 3, gelernt.js): from 3 finished trips of your own, after 14 days or 10 trips; once
 * Pure: the block reads the data and hands it in; this file only decides. Tested in tests/erste-karten.test.js.
 */
import { LEARN_MIN_TRIPS, LEARN_FROM_DAY, LEARN_FROM_TRIPS, LEARN_REST_DAYS } from './gelernt.js';
export const KARTEN_KEY = 'firstCards'; // setting { backup?: 'YYYY-MM-DD', reminder?: …, strava?: … }: the day until the card rests
export const REST_DAYS = 30;
export const BACKUP_FROM_DAY = 3; // the card «Save a first backup»
export const RED_FROM_DAY = 14; // the red line «Time for a backup» for a new person (as the usual 14 days, own value backupDays)
export const ORDER = ['backup', 'reminder', 'strava', 'learned']; // which card stands first when several would (data first)

const DAY_MS = 864e5;
const isoDay = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
/** Days between two calendar days (YYYY-MM-DD), by the calendar, never by 24-hour blocks. */
export function daysBetween(from, to) {
  const a = Date.parse(`${from}T12:00:00Z`);
  const b = Date.parse(`${to}T12:00:00Z`);
  return Number.isNaN(a) || Number.isNaN(b) ? null : Math.round((b - a) / DAY_MS);
}
/** The calendar day (as the phone sees it) of an ISO time. */
export const dayOf = (iso) => { const d = new Date(iso); return Number.isNaN(d.getTime()) ? null : isoDay(d); };
/** Days since the first start (the setting `firstStart`, field `at`); null for somebody without that record (the app was used before it existed). */
export const ageDays = (firstAt, today) => { const d = firstAt ? dayOf(firstAt) : null; return d ? daysBetween(d, today) : null; };
/** The day a card rests until, counted from today. */
export const restUntil = (today, days = REST_DAYS) => { const d = new Date(`${today}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + days); return d.toISOString().slice(0, 10); };
/** How long a card rests after «Not now» (the learned card: a year, it is asked once). */
export const restDaysOf = (card) => (card === 'learned' ? LEARN_REST_DAYS : REST_DAYS);

/** The red backup line: a new person (a first start less than 14 days ago) who never saved a backup is not shouted at yet; the calm card asks first. */
export function newcomerQuiet(firstAt, lastBackup, today) {
  if (lastBackup) return false;
  const age = ageDays(firstAt, today);
  return age != null && age < RED_FROM_DAY;
}

/** Is this trip one of the app's own examples? */
export const isExample = (id) => String(id ?? '').startsWith('ex-');

/**
 * Which card stands now (or null).
 * today: 'YYYY-MM-DD'; firstAt: the time of the first start or null (without it no card stands); rest: the setting KARTEN_KEY (or null);
 * trips: the trips; pushOn: the evening-before message is on (or the phone cannot / must not ask: pass true then);
 * stravaOn: Strava is connected; rides: how many rides of your own are in the app; lastBackup: ISO time or null; hasData: something of your own is there; doneTrips: how many finished trips of your own (gelernt.js finishedOwn).
 */
export function nextCard({ today, firstAt = null, rest = null, trips = [], pushOn = true, stravaOn = true, rides = 0, lastBackup = null, hasData = false, doneTrips = 0 } = {}) {
  const resting = (k) => !!rest?.[k] && rest[k] > today;
  const age = ageDays(firstAt, today);
  const ok = {
    backup: hasData && !lastBackup && age != null && age >= BACKUP_FROM_DAY,
    // Reparatur 01.01.2027 (main rot bei «Frage des Moments»): die Karten gelten Menschen, deren ersten Start die App kennt (Eintrag `firstStart`).
    // Wer ohne diesen Eintrag ankommt (eine App von vorher, ein Backup, ein Test mit Daten) bekommt nie eine ruhige Karte, sie schöbe «Heute abhaken» nach unten.
    reminder: age != null && !pushOn && trips.some((x) => !isExample(x.id) && x.status !== 'cancelled' && x.startDate && x.startDate >= today),
    strava: age != null && !stravaOn && rides > 0,
    learned: age != null && doneTrips >= LEARN_MIN_TRIPS && (age >= LEARN_FROM_DAY || doneTrips >= LEARN_FROM_TRIPS),
  };
  return ORDER.find((k) => ok[k] && !resting(k)) ?? null;
}
