/**
 * «Touren und Fahrten löschen» (Noah 01.12.2026 «der nutzer soll aktivitäten (hier touren) auch löschen können. hier und an allen
 * sinnvollen stellen»; Steckbrief mit den Antworten ★): ONE place that knows what hangs on a tour, a ride and an activity, so every list
 * (Rückblick › Fahrten, Touren im Vergleich, Meine Touren, Touren › Fahrten, the page of a tour or ride, the table, the pack window)
 * deletes the same way and leaves nothing behind.
 *
 * Three things: a Tour (row in `trips`), a Fahrt (an uploaded file, `rides`) and an Aktivität (Strava, `activities`).
 * - A Tour made from a ride (`trip.fromRide`) that has no packing list and no Rückblick of its own is ONE thing with that ride
 *   («testnavigation»): deleting either removes both.
 * - A planned Tour with a packing list and rides on it: the rides stay as single rides (default) or go along.
 * - A Tour that is a race loses its race entry; a dream that made the tour is free again. Everything comes back with Undo and
 *   with «Zurück» in «Zuletzt gelöscht» (capture.js notePiece).
 * - What never goes: the learnings, the photos (they live on this device only), the stamps, the km on the bike.
 * The database is the argument, so tests give a small one. Texts and windows: loeschenfluss.js.
 */
import { PACE_KEY, startKey } from '../pace.js';
import { dropFromPace } from '../gpx.js';
import { RACES_KEY, racesOf } from '../race/race.js';
import { DREAMS_KEY } from '../dreams.js';
import { tripDays } from '../flow.js';
import { learningsOf } from '../review/rueckblick.js';
import { deleteTour, undoDelete } from './touredit.js';
import { notePiece } from '../trash/capture.js';
import { PIECE_RACE, PIECE_DREAM, PIECE_PACE, PIECE_GONE } from '../trash/kinds.js';

/** A Rückblick that holds nothing of the person's own (no sentence, no marks, no missing things). */
export const debriefEmpty = (d) =>
  !d || (!String(d.diary?.text ?? '').trim() && !String(d.note ?? '').trim() && !Object.keys(d.items ?? {}).length && !(d.missing ?? []).length && !(d.applied ?? []).length);

/** A tour that is only the other face of its ride. */
export function isOneThing(trip, debrief, rides = []) {
  return !!trip?.fromRide && !(trip.entries ?? []).length && debriefEmpty(debrief) && rides.every((r) => r.id === trip.fromRide);
}

const dreamsOf = (value) => (Array.isArray(value) ? value : Array.isArray(value?.dreams) ? value.dreams : []);
const slim = (r) => ({ id: r.id, name: r.name, date: r.date, km: r.km, gainM: r.gainM, movingH: r.movingH, totalH: r.totalH, ...(r.sensors ? { sensors: r.sensors } : {}) });
const inPace = (pace, id) => (pace?.rides ?? []).some((x) => startKey(x.id) === startKey(id));

/**
 * What hangs on a tour: { trip, debrief, rides (on the tour), oneThing, ride (the ride it was made from, or null), entries, race, dream,
 * learnings, tempo (rides of it that count in «Your pace»), days (tour days that count as «Velo draussen») } – null when the tour is not there.
 */
export async function linksOfTrip(db, tripId, today) {
  const trip = await db.trips.get(tripId);
  if (!trip) return null;
  const [debrief, rides, pace, races, dreams, learnings] = await Promise.all([
    db.debriefs.get(tripId),
    db.rides.where('tripId').equals(tripId).toArray(),
    db.settings.get(PACE_KEY),
    db.settings.get(RACES_KEY),
    db.settings.get(DREAMS_KEY),
    db.learnings.toArray(),
  ]);
  const made = trip.fromRide && !rides.some((r) => r.id === trip.fromRide) ? await db.rides.get(trip.fromRide) : null;
  const all = made ? [...rides, made] : rides;
  const oneThing = isOneThing(trip, debrief, all);
  return {
    trip,
    debrief: debrief ?? null,
    rides: all,
    oneThing,
    entries: (trip.entries ?? []).length,
    race: !!racesOf(races?.value)[tripId],
    dream: dreamsOf(dreams?.value).find((d) => d?.tripId === tripId) ?? null,
    learnings: learningsOf(trip, learnings, new Set(all.map((r) => r.id))).length,
    tempo: all.filter((r) => inPace(pace?.value, r.id)).length,
    days: today ? tripDays([trip], today).length : 0,
    hasDebrief: !!debrief && !debriefEmpty(debrief),
  };
}

/** The tour a ride was made into (and that is only the other face of it), or null. */
export async function twinOfRide(db, ride) {
  const trip = (await db.trips.filter((t) => t.fromRide === ride.id).first()) ?? null;
  if (!trip) return null;
  const links = await linksOfTrip(db, trip.id);
  return links?.oneThing ? links : null;
}

/**
 * Deletes a tour with what hangs on it, in one transaction. rides: 'keep' (the rides of the tour stay as single rides) or 'delete'.
 * A tour that is one thing with its ride always takes the ride along. → the snapshot for undoTrip.
 */
export function deleteTrip(db, tripId, { rides: mode = 'keep' } = {}) {
  return db.transaction('rw', [db.trips, db.debriefs, db.rides, db.settings], async () => {
    const trip = await db.trips.get(tripId);
    if (!trip) return null;
    const debrief = (await db.debriefs.get(tripId)) ?? null;
    const own = await db.rides.where('tripId').equals(tripId).toArray();
    const made = trip.fromRide && !own.some((r) => r.id === trip.fromRide) ? await db.rides.get(trip.fromRide) : null;
    const ridesOf = made ? [...own, made] : own;
    const one = isOneThing(trip, debrief, ridesOf);
    const goes = one || mode === 'delete' ? ridesOf : [];
    const keeps = one || mode === 'delete' ? [] : ridesOf;
    const before = { pace: (await db.settings.get(PACE_KEY)) ?? null, races: (await db.settings.get(RACES_KEY)) ?? null, dreams: (await db.settings.get(DREAMS_KEY)) ?? null };

    // the rides that go: out of «Your pace», then away
    if (goes.length) {
      let pace = before.pace?.value ?? null;
      for (const r of goes) {
        if (pace && inPace(pace, r.id)) {
          notePiece({ t: PIECE_PACE, key: r.id, row: slim(r) });
          pace = dropFromPace(pace, r.id);
        }
      }
      if (before.pace && pace !== before.pace.value) await db.settings.put({ key: PACE_KEY, value: pace });
      await db.rides.bulkDelete(goes.map((r) => r.id));
    }
    // the rides that stay: no longer on this tour
    if (keeps.length) await db.rides.bulkPut(keeps.map((r) => ({ ...r, tripId: null, plan: null })));

    // the race of the tour and the dream that made it
    const raceStored = racesOf(before.races?.value)[tripId];
    if (raceStored) {
      const { [tripId]: _gone, ...rest } = racesOf(before.races.value);
      await db.settings.put({ key: RACES_KEY, value: { ...before.races.value, races: rest } });
      notePiece({ t: PIECE_RACE, key: tripId, row: raceStored });
    }
    const dream = dreamsOf(before.dreams?.value).find((d) => d?.tripId === tripId);
    if (dream) {
      const next = dreamsOf(before.dreams.value).map((d) => {
        if (d?.id !== dream.id) return d;
        const { tripId: _t, ...free } = d;
        return free;
      });
      await db.settings.put({ key: DREAMS_KEY, value: Array.isArray(before.dreams.value) ? next : { ...before.dreams.value, dreams: next } });
      notePiece({ t: PIECE_DREAM, key: dream.id, row: tripId });
    }

    await db.debriefs.delete(tripId);
    await db.trips.delete(tripId);
    return { trip, debrief, goes, keeps, before };
  });
}

/** Undo of deleteTrip: the tour, its Rückblick, the rides as they were, the race, the dream and «Your pace». */
export async function undoTrip(db, saved) {
  if (!saved) return;
  await db.transaction('rw', [db.trips, db.debriefs, db.rides, db.settings], async () => {
    await db.trips.put(saved.trip);
    if (saved.debrief) await db.debriefs.put(saved.debrief);
    if (saved.goes.length) await db.rides.bulkPut(saved.goes);
    if (saved.keeps.length) await db.rides.bulkPut(saved.keeps);
    for (const k of ['pace', 'races', 'dreams']) {
      const rec = saved.before[k];
      const key = { pace: PACE_KEY, races: RACES_KEY, dreams: DREAMS_KEY }[k];
      if (rec) await db.settings.put(rec);
      else await db.settings.delete(key);
    }
  });
}

/** Deletes one ride (out of «Your pace» too). The tour it was made into goes with it when it is only the other face of it. → the snapshot for undoRide. */
export async function deleteRide(db, rideId) {
  const ride = await db.rides.get(rideId);
  if (!ride) return null;
  const twin = await twinOfRide(db, ride);
  if (twin) return { kind: 'trip', saved: await deleteTrip(db, twin.trip.id, { rides: 'delete' }) };
  return db.transaction('rw', [db.rides, db.settings], async () => {
    const rec = await db.rides.get(rideId);
    const pace = (await db.settings.get(PACE_KEY)) ?? null;
    if (rec && pace && inPace(pace.value, rideId)) {
      notePiece({ t: PIECE_PACE, key: rideId, row: slim(rec) });
      await db.settings.put({ key: PACE_KEY, value: dropFromPace(pace.value, rideId) });
    }
    await db.rides.delete(rideId);
    return { kind: 'ride', rec, pace };
  });
}

/** Undo of deleteRide. */
export async function undoRide(db, saved) {
  if (!saved) return;
  if (saved.kind === 'trip') return undoTrip(db, saved.saved);
  await db.transaction('rw', [db.rides, db.settings], async () => {
    if (saved.rec) await db.rides.put(saved.rec);
    if (saved.pace) await db.settings.put(saved.pace);
  });
}

/** Deletes a Strava activity: gone from the app and not fetched again (touredit.js); «Zurück» in «Zuletzt gelöscht» lifts the block too. */
export async function deleteActivity(db, id) {
  const saved = await deleteTour(db, { kind: 'a', id });
  notePiece({ t: PIECE_GONE, key: String(id), row: true });
  return saved;
}
export const undoActivity = undoDelete;
