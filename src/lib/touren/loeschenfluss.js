/**
 * «Touren und Fahrten löschen» (Noah 01.12.2026): the question and the delete for a tour, a ride and an activity, the same from every
 * list. The rules and the database work are in loeschen.js; this file has the words and the window (askDelete, deleteWithUndo).
 * Loaded on the first tap on «Delete» (import()), never at the start.
 *
 *   deleteFlow({ kind: 'trip' | 'ride' | 'act', id, name }) → true when deleted, false when cancelled or when it failed.
 */
import { db } from '../db.js';
import { t, tn } from '../i18n.svelte.js';
import { askDelete, deleteWithUndo } from '../ui/ask.js';
import { localDay } from '../localday.js';
import { n0, rideTimeS } from '../review/fmt.js';
import { linksOfTrip, twinOfRide, deleteTrip, undoTrip, deleteRide, undoRide, deleteActivity, undoActivity } from './loeschen.js';
import { PACE_KEY, startKey } from '../pace.js';

const join = (parts) => parts.filter(Boolean).join(', ');

/** «Goes along» and «Stays» of a tour, as one line each. */
export function tripWords(l, { ridesGo = false } = {}) {
  const goes = [
    l.entries ? tn(l.entries, '{n} thing on the packing list', '{n} things on the packing list') : '',
    l.hasDebrief ? t('the debrief') : '',
    l.race ? t('the race entry') : '',
    l.dream ? t('the link to your dream "{name}" (the dream is free again)', { name: l.dream.name || l.dream.title || t('Dream') }) : '',
    ridesGo && l.rides.length ? tn(l.rides.length, '{n} ride', '{n} rides') : '',
    l.tempo && (ridesGo || l.oneThing) ? t('its share of "Your pace"') : '',
    l.days ? tn(l.days, '{n} tour day that counts for "Bike outside"', '{n} tour days that count for "Bike outside"') : '',
  ];
  const stays = [
    l.learnings ? tn(l.learnings, '{n} learning', '{n} learnings') : '',
    !ridesGo && !l.oneThing && l.rides.length ? tn(l.rides.length, '{n} ride (as a single ride)', '{n} rides (as single rides)') : '',
    t('your photos on this phone'),
    t('the stamps and the km on the bike'),
  ];
  return { goes: join(goes) || t('only the tour itself'), stays: join(stays) };
}

/** The question for a tour (or for the ride that is one thing with it). → { ask, rides: 'keep' | 'delete' | null } where ask is the answer. */
async function askTrip(l, name, { fromRide = false } = {}) {
  const manyRides = !l.oneThing && l.rides.length > 0;
  if (l.oneThing) {
    const w = tripWords(l);
    return askDelete({
      title: fromRide ? t('Delete the ride "{name}"?', { name }) : t('Delete the tour "{name}"?', { name }),
      text: t('The ride and the tour made from it are one thing here. Both go. You can bring them back for 8 seconds afterwards.'),
      goes: join([tn(l.rides.length || 1, '{n} ride', '{n} rides'), w.goes === t('only the tour itself') ? t('the tour made from it') : w.goes]),
      stays: w.stays,
    });
  }
  if (manyRides) {
    const w = tripWords(l);
    return askDelete({
      title: t('Delete the tour "{name}"?', { name }),
      text: tn(l.rides.length, '{n} ride is on this tour. Where should it go?', '{n} rides are on this tour. Where should they go?'),
      goes: w.goes,
      stays: w.stays,
      archive: tn(l.rides.length, 'Keep the ride', 'Keep the rides'),
      label: tn(l.rides.length, 'Delete tour and ride', 'Delete tour and rides'),
    });
  }
  const w = tripWords(l);
  return askDelete({ title: t('Delete the tour "{name}"?', { name }), text: t('You can bring it back for 8 seconds afterwards.'), goes: w.goes, stays: w.stays });
}

export async function deleteFlow({ kind, id, name = '' }) {
  if (kind === 'trip') {
    const l = await linksOfTrip(db, id, localDay());
    if (!l) return false;
    const nm = name || l.trip.title || t('Your trip');
    const answer = await askTrip(l, nm);
    if (!answer) return false;
    const mode = answer === 'delete' && !l.oneThing && l.rides.length ? 'delete' : 'keep';
    return deleteWithUndo({ run: () => deleteTrip(db, id, { rides: mode }), undo: (s) => undoTrip(db, s), text: t('"{name}" deleted.', { name: nm }), name: nm });
  }
  if (kind === 'ride') {
    const ride = await db.rides.get(id);
    if (!ride) return false;
    const nm = name || ride.name || ride.date || t('Ride');
    const twin = await twinOfRide(db, ride);
    let answer;
    if (twin) answer = await askTrip(twin, nm, { fromRide: true });
    else {
      const pace = (await db.settings.get(PACE_KEY))?.value;
      const tempo = (pace?.rides ?? []).some((x) => startKey(x.id) === startKey(id));
      const learnings = (await db.learnings.toArray()).filter((x) => x.rideId === id).length;
      answer = await askDelete({
        title: t('Delete the ride "{name}"?', { name: nm }),
        text: t('You can bring it back for 8 seconds afterwards.'),
        goes: tempo ? t('its share of "Your pace"') : t('only the ride itself'),
        stays: join([learnings ? tn(learnings, '{n} learning', '{n} learnings') : '', t('the km in the debrief and on the bike'), ride.tripId ? t('the tour it is on') : '']),
      });
    }
    if (!answer) return false;
    return deleteWithUndo({ run: () => deleteRide(db, id), undo: (s) => undoRide(db, s), text: t('"{name}" deleted.', { name: nm }), name: nm });
  }
  if (kind === 'act') {
    const a = await db.activities.get(String(id));
    if (!a) return false;
    const nm = name || a.name || t('Activity');
    const nums = join([a.km > 0 ? `${n0(a.km)} km` : '', a.movingS > 0 ? rideTimeS(a.movingS) : '']);
    const answer = await askDelete({
      title: t('Delete "{name}"?', { name: nm }),
      text: t('It is gone from the app and is not fetched again. Strava keeps it. You can bring it back for 8 seconds afterwards.'),
      goes: nums ? t('its numbers in the week, in training, in milestones and goals ({nums})', { nums }) : t('its numbers in the week, in training, in milestones and goals'),
      stays: t('your ticks and the km on the bike'),
    });
    if (!answer) return false;
    return deleteWithUndo({ run: () => deleteActivity(db, String(id)), undo: (s) => undoActivity(db, s), text: t('"{name}" deleted.', { name: nm }), name: nm });
  }
  return false;
}

/**
 * Several at once (the activities chosen in «Auswählen»): one question with the names, one Undo for all.
 * rows: [{ id, name }]. → true when deleted.
 */
export async function deleteMany({ kind = 'act', rows = [] }) {
  if (kind !== 'act' || !rows.length) return false;
  if (rows.length === 1) return deleteFlow({ kind, id: rows[0].id, name: rows[0].name });
  const answer = await askDelete({
    title: tn(rows.length, 'Delete {n} activity?', 'Delete {n} activities?'),
    text: t('They are gone from the app and are not fetched again. Strava keeps them. You can bring them back for 8 seconds afterwards.'),
    lines: rows.map((r) => r.name),
    goes: t('their numbers in the week, in training, in milestones and goals'),
    stays: t('your ticks and the km on the bike'),
  });
  if (!answer) return false;
  const label = tn(rows.length, '{n} activity', '{n} activities');
  return deleteWithUndo({
    run: async () => {
      const saved = [];
      for (const r of rows) saved.push(await deleteActivity(db, String(r.id)));
      return saved;
    },
    undo: async (saved) => {
      for (const s of [...saved].reverse()) await undoActivity(db, s);
    },
    text: t('{what} deleted.', { what: label }),
    name: label,
  });
}
