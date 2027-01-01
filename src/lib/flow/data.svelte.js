/**
 * v0.51.0 «Im Flow»: the records the flow views read, as one live query (activities, the log of the
 * last 70 days, the checks of the last 30 days, the trip days, the question pool and bowl default).
 * Heute's card, the flow page and the floating windows each read it.
 */
import { CHALLENGES_KEY, challengesOf } from '../challenge.js';
import { liveQuery } from 'dexie';
import { db } from '../db.js';
import { addDays, normAct, tripDays } from '../flow.js';
import { NORMAL_DAYS } from '../health.js';
import { QUESTIONS_KEY, poolOf, OFF_KEY, offOf } from '../flowcheck.js';
import { BOWL_KEY, bowlOf } from '../flowbowl.js';
import { homeTrips } from '../home/heute.js';
import { ensureSeed, ensureSeed2, ensureMedSeed, ensureMedSeed2 } from '../flowdb.js';
import { alignWeekGoals } from './wochenziel-eins.js';
import { ARTS_KEY, PLACES_KEY, THINGS_KEY, LINKS_KEY, SOUND_KEY, CHALLENGE_KEY, MED_SEED_KEY, MED_SEED2_KEY, MED_SEED3_KEY, HELPED_KEY, NEXT_KEY, tplOf } from '../flowmed.js';
import { QUOTES_KEY } from '../flowquotes.js';
import { TUNE_KEY, REWARD_KEY, isRepairWish } from '../flowms.js';
import { HIDDEN_KEY } from '../flowsugg.js';
import { SEED2_KEY } from '../flowtiles.js';
import { UMZUG_KEY, ensureAlltagUmzug, undoAlltagUmzug } from './alltag-umzug.js';
import { offerDone } from '../ui/rename.svelte.js';
import { t } from '../i18n.svelte.js';
import { HOME_PLACE, HOME_FORECAST, usable } from '../know.js';
import { outdoorMinutes } from '../outdoorquelle.js';
import { toWx } from '../weather.js';
import { withStravaRides, notIgnored } from '../kmbook.js';
import { msExtra } from './msdata.js';
import { einheiten } from './einheiten.js';
import { training } from './sportjahr.js';
import { watchUnits } from './uhreinheiten.js';
import { USUAL_KEY, usualMap } from './usualmin.js';
import { TICKS_KEY, prefsOf as ticksOf } from '../stravaticks.js';
import { HEALTH_FEEL_KEY } from './healthfeel.js';
import { HANDLED_KEY } from './fitbittraining.js';
import { WEEKLOG_KEY } from '../training/wochenlog.js';
import { WEEKPLAN_KEY } from '../training/wochenplan.js';
import { PLAN_KEY, plannerSessions as planSessionsOf, zonesOf, ownOf, ZONES_KEY, OWN_ZONES_KEY, LEGACY_ZONES_KEY } from '../training.js';
import { firstTimes, jahrestage } from './erstemale.js';
import { SP_KEY, prefsOf as spPrefsOf, teamSessions } from '../spielerplus.js';
import { BAGS_KEY, PACK_KEY, bagsOf, packsOf, packedDays } from '../flowbag.js';
import { FIXED_KEY } from '../flowweek.js';
import { readLite, liteAll } from '../actlite.js';
import { readAll } from '../sharedread.js';

/** Klick-Rundgang H29: a ride booked on this day (kmBook: by hand, from a file, from Strava or Garmin). */
const rodeOn = async (day) => (await db.kmBook.where('date').equals(day).count()) > 0;

/** today: YYYY-MM-DD. */
export function flowQuery(today) {
  return liveQuery(async () => {
    const [acts, log, checks, trips, pool, bowl, seeded, umzug, seed2] = await Promise.all([
      db.flowActs.toArray(),
      db.flowLog.where('day').aboveOrEqual(addDays(today, -70)).toArray(),
      db.flowChecks.where('day').aboveOrEqual(addDays(today, -30)).toArray(),
      readAll(db, 'trips'),
      db.settings.get(QUESTIONS_KEY),
      db.settings.get(BOWL_KEY),
      db.settings.get('flowSeeded'),
      db.settings.get(UMZUG_KEY),
      db.settings.get(SEED2_KEY),
    ]);
    return {
      acts: acts.map(normAct).sort((a, b) => a.order - b.order),
      umzug: !!umzug,
      log,
      checks,
      tripDays: tripDays(homeTrips(trips), today, { rodeToday: await rodeOn(today) }),
      pool: poolOf(pool?.value),
      bowl: bowlOf(bowl?.value),
      seeded: !!seeded || acts.length > 0,
      // «Grösse» (06.12.2026): the first seed may be written by the start (updates.js) before this page asks; seed 2 (the names, the
      // favourites and the walk) must not wait for a visit of Aktiv then, so the query says whether it is done (seedIfNeeded reads it)
      seeded2: !!seed2,
    };
  });
}

let seeding = false;
/**
 * Seed once when the data says so (a fresh start, or a restored backup without flow data). Seed 2 (the names, the
 * favourites and the walk) comes with it: Noah 17.11.2026 «c» (UI-Test Flow, Fund 4): it no longer waits for a first tap on
 * «Meditation» or a visit of «Aktivität», where the number of goals suddenly went from 10 to 11.
 */
/** «Zähneputzen ist nie Bewegung» (Noah 05.12.2026 «2a»): once, everyday care moves to «Alltag»; one calm note with Undo says so. */
async function alltagUmzug() {
  const moved = await ensureAlltagUmzug(db);
  if (!moved.length) return;
  const names = moved.map((m) => m.name).filter(Boolean).join(', ');
  offerDone(t('«{name}» now belongs to «Everyday»: it counts as no movement.', { name: names }), () => undoAlltagUmzug(db, moved));
}

let aligned = false;
export async function seedIfNeeded(data) {
  // once per start: a sport and its goal of the week are made equal (an old backup, another device); the goal of the week wins (Noah «2a» 28.12.2026)
  if (data && !aligned) {
    aligned = true;
    alignWeekGoals(db).catch(() => 0);
    // «Pässe» = the passes of New ground (Noah «a» 29.12.2026): the old list of collected passes moves into New ground once, so every place says the same number
    import('../paesse/uebernahme.js').then((m) => m.uebernehmePaesse(db)).catch(() => 0);
  }
  if (!data || seeding || (data.seeded && data.seeded2 !== false && data.umzug !== false)) return; // seeded2 and umzug are false only where the query reads them (flowQuery)
  seeding = true;
  try {
    // the seeds only where they were asked for before; the one-time move of everyday care must not start seed 2 where only the move is due
    if (!data.seeded || data.seeded2 === false) {
      if (!data.seeded) await ensureSeed(db);
      await ensureSeed2(db);
    }
    await alltagUmzug();
  } finally {
    seeding = false;
  }
}

/* ---------- hobby pages, package 1 (Aktiv › Aktivität, Meilensteine) ---------- */
/**
 * The milestones need the WHOLE history (not the 70 days above): activities, the full log, the session
 * details, the stars kept, the settings of the hobby pages, the wishlist (rewards), the uploaded rides
 * (record wall) and today's home weather from the saved forecast (never fetched here).
 * Package G (#231–#233): plus the sources of the data milestones as `extra` (flow/msdata.js): the ride
 * ledger and Strava rides, the Fitbit days, the daily checks and answers, the debriefs and the bikes.
 */
export function hobbyQuery(today) {
  return liveQuery(async () => {
    const [acts, log, sessions, stars, trips, sets, wish, rides, place, forecast, book, stravaActs, health, checks, answers, debriefs, bikes] = await Promise.all([
      db.flowActs.toArray(),
      readAll(db, 'flowLog'),
      db.flowSessions.toArray(),
      db.flowStars.toArray(),
      readAll(db, 'trips'),
      db.settings.where('key').anyOf([TUNE_KEY, REWARD_KEY, HIDDEN_KEY, SEED2_KEY, 'flowSeeded', 'strava', CHALLENGES_KEY, WEEKLOG_KEY, WEEKPLAN_KEY, PLAN_KEY, SP_KEY, USUAL_KEY, TICKS_KEY, HEALTH_FEEL_KEY, HANDLED_KEY, ZONES_KEY, OWN_ZONES_KEY, LEGACY_ZONES_KEY]).toArray(),
      db.items.where('ownership').equals('wishlist').toArray(),
      db.rides.toArray(),
      db.settings.get(HOME_PLACE),
      db.meta.get(HOME_FORECAST),
      // package G (#231–#233): the sources of the data milestones (flow/msdata.js)
      readAll(db, 'kmBook'),
      db.activities ? liteAll(db) : [], // every Strava activity: the km of the bike ones and the minutes of all (the units of Auswerten); one shared read (actlite.js)
      db.healthDays ? readAll(db, 'healthDays') : [],
      db.flowChecks.toArray(),
      db.abAnswers ? db.abAnswers.toArray() : [],
      db.debriefs.toArray(),
      db.bikes.toArray(),
    ]);
    const set = Object.fromEntries(sets.map((s) => [s.key, s.value]));
    // the minutes of movement are the shared units of Auswerten (Noah 30.11.2026 «2a»): Strava, ticks and the watch, each session once
    const logIds = new Set(log.map((e) => String(e.id)));
    const declined = (Array.isArray(set[HANDLED_KEY]) ? set[HANDLED_KEY] : []).map(String).filter((id) => !logIds.has(id));
    const rows = health.filter((h) => Array.isArray(h?.exercises) && h.exercises.length);
    const watch = watchUnits({ rows, activities: stravaActs, acts, log, declined, value: set[HEALTH_FEEL_KEY] });
    const units = training(einheiten({ log, activities: stravaActs, acts, usual: usualMap(set[USUAL_KEY]), map: ticksOf(set[TICKS_KEY]).map, watch }));
    const extra = msExtra({ book, acts: stravaActs, ignore: set.strava?.ignore, health, checks, answers, trips, debriefs, bikes, weeklog: set[WEEKLOG_KEY], units });
    const day = usable(place?.value, forecast) ? forecast.days?.find((d) => d.date === today) : null;
    const wx = day ? toWx([day]) : null;
    return {
      acts: acts.map(normAct).sort((a, b) => a.order - b.order),
      log,
      sessions,
      stars,
      tripDays: tripDays(homeTrips(trips), today, { rodeToday: await rodeOn(today) }),
      tune: set[TUNE_KEY] ?? {},
      reward: set[REWARD_KEY] ?? null,
      hidden: Array.isArray(set[HIDDEN_KEY]) ? set[HIDDEN_KEY] : [],
      wishlist: wish.filter((i) => !isRepairWish(i)).map((i) => ({ id: i.id, name: i.name, nameDe: i.nameDe })),
      rides: rides.map((r) => ({ km: r.km, date: r.date })),
      weather: wx ? { max: wx.max, rain: wx.rain } : null,
      seeded: !!set.flowSeeded || acts.length > 0,
      seeded2: !!set[SEED2_KEY],
      firsts: firstTimes({ acts: stravaActs, bounds: zonesOf(set[ZONES_KEY], ownOf(set[OWN_ZONES_KEY], set[LEGACY_ZONES_KEY])).bounds, today }), // «Erste Male» (Noah «19»): Meilensteine only
      back: jahrestage({ extra, acts: stravaActs, today }), // «Vor einem Jahr» (Noah «21»): Meilensteine only
      extra, // package G: msContext({ extra }) on Aktiv, Meilensteine and the Vitrine (never on Heute)
      plan: set[WEEKPLAN_KEY] ?? null, // «Dein nächster Stern»: the weekly plan and its ticks, only read (Meilensteine)
      weeklog: set[WEEKLOG_KEY] ?? null,
      plannedSessions: planSessionsOf(set[PLAN_KEY], teamSessions(spPrefsOf(set[SP_KEY]))), // TrainingPeaks takes its share of the weekly plan (read only)
      challenges: challengesOf(set[CHALLENGES_KEY]), // «Meilensteine als Belohnung»: the challenges of each sport (msContext({ challenges }))
    };
  });
}

let seeding2 = false;
/** The first seed when needed, then seed 2 (names, favourites, the walk), once. */
export async function seedHobby(data) {
  if (!data || seeding2 || (data.seeded && data.seeded2)) return;
  seeding2 = true;
  try {
    if (!data.seeded) await ensureSeed(db);
    await ensureSeed2(db);
  } finally {
    seeding2 = false;
  }
}

/* ---------- hobby pages 2 «Kissenzeit» (B1, B2) ---------- */
/**
 * The meditation page: what hobbyQuery reads (for its milestones: the whole history) plus the
 * templates of the activity and the settings of the page (kinds, places, things, links, quotes, the
 * sound, the challenge put away). One query, computed once per change.
 */
export function medQuery(actId, today) {
  return liveQuery(async () => {
    const [acts, log, sessions, stars, trips, tpls, sets] = await Promise.all([
      db.flowActs.toArray(),
      db.flowLog.where('actId').equals(actId).toArray(),
      db.flowSessions.where('actId').equals(actId).toArray(),
      db.flowStars.toArray(),
      readAll(db, 'trips'),
      db.flowTemplates.where('actId').equals(actId).toArray(),
      db.settings.where('key').anyOf([TUNE_KEY, ARTS_KEY, PLACES_KEY, THINGS_KEY, LINKS_KEY, SOUND_KEY, CHALLENGE_KEY, QUOTES_KEY, MED_SEED_KEY, MED_SEED2_KEY, MED_SEED3_KEY, SEED2_KEY, HELPED_KEY, NEXT_KEY, 'flowSeeded']).toArray(),
    ]);
    const set = Object.fromEntries(sets.map((s) => [s.key, s.value]));
    return {
      acts: acts.map(normAct).sort((a, b) => a.order - b.order),
      log,
      sessions,
      stars,
      tripDays: tripDays(homeTrips(trips), today, { rodeToday: await rodeOn(today) }),
      tpls: tpls.map((x) => tplOf(x, actId)),
      tune: set[TUNE_KEY] ?? {},
      arts: set[ARTS_KEY] ?? null,
      places: set[PLACES_KEY] ?? null,
      things: set[THINGS_KEY] ?? null,
      links: set[LINKS_KEY] ?? [],
      sound: set[SOUND_KEY] ?? null,
      seen: set[CHALLENGE_KEY] ?? null,
      quotes: set[QUOTES_KEY] ?? null,
      helped: set[HELPED_KEY] ?? null, // hobby pages 3: own «Was hat geholfen?»
      nextOff: set[NEXT_KEY]?.off === true, // hobby pages 3: «Als Nächstes» switched off (H24a)
      seeded: !!set.flowSeeded || acts.length > 0,
      seeded2: !!set[SEED2_KEY],
      medSeeded: !!set[MED_SEED_KEY],
      medSeeded2: !!set[MED_SEED2_KEY],
      medSeeded3: !!set[MED_SEED3_KEY], // the three short ones for the calm suggestion come only on the first calm day (ruhe/)
    };
  });
}

let seedingMed = false;
/** The first seeds when needed, then the three suggested templates, once. */
export async function seedMed(data, actId) {
  if (!data || seedingMed || (data.seeded && data.seeded2 && data.medSeeded && data.medSeeded2)) return;
  seedingMed = true;
  try {
    if (!data.seeded) await ensureSeed(db);
    if (!data.seeded2) await ensureSeed2(db);
    if (!data.medSeeded) await ensureMedSeed(db, actId);
    if (!data.medSeeded2) await ensureMedSeed2(db, actId);
  } finally {
    seedingMed = false;
  }
}

/* ---------- v0.127.0 «Tages-Check» 1 (back with Noah 18.10.2026 «1 a und b»): the morning check and the evening review ---------- */
/**
 * The checks of the last 30 days, on their own. Tempo (Noah 05.11.2026 «a», «Verzögerung bei Eingaben»): every tap on
 * the check page saves the day's row; if the big query below read the checks too, each tap read 12 tables anew
 * (23–27 database calls). The checks are their own query, so a tap only reads these few rows.
 */
export function checksQuery(today) {
  return liveQuery(() => db.flowChecks.where('day').aboveOrEqual(addDays(today, -30)).toArray());
}

/**
 * What the two check pages read: the flow records (activities, the log of 70 days, the question pool), today's rides (files and counted Strava rides), the trips to come and
 * today's home weather from the saved forecast (never fetched here).
 */
export function checkQuery(today) {
  return liveQuery(async () => {
    const [acts, log, pool, trips, rides, book, place, forecast, fixed, events, health] = await Promise.all([
      db.flowActs.toArray(),
      db.flowLog.where('day').aboveOrEqual(addDays(today, -70)).toArray(),
      db.settings.get(QUESTIONS_KEY),
      db.trips.toArray(),
      db.rides.where('date').equals(today).toArray(),
      db.kmBook.where('date').equals(today).toArray(),
      db.settings.get(HOME_PLACE),
      db.meta.get(HOME_FORECAST),
      // package G #226: the fixed dates of Aktiv › Woche and today's Google appointments («Heute im Blick»)
      db.settings.get(FIXED_KEY),
      db.gEvents.where('day').equals(today).toArray(),
      // 0.171: the Fitbit days (the night and the day in numbers of the check pages, with the normal). The normal is the middle of the 12 months
      // (Noah «1a» 29.11.2026), so the page reads 12 months, not 30 days (Widersprüche-Jagd Runde 6: Check showed the 30-day middle as «normal», Auswerten the 12-month one).
      db.healthDays ? db.healthDays.where('date').aboveOrEqual(addDays(today, -NORMAL_DAYS)).toArray().catch(() => []) : [],
    ]);
    const day = usable(place?.value, forecast) ? forecast.days?.find((d) => d.date === today) : null;
    const wx = day ? toWx([day]) : null;
    return {
      acts: acts.map(normAct).sort((a, b) => a.order - b.order),
      log,
      pool: poolOf(pool?.value),
      trips: homeTrips(trips),
      tripDays: tripDays(homeTrips(trips), today, { rodeToday: await rodeOn(today) }),
      rides: withStravaRides(rides, book).map((r) => ({ date: r.date, km: r.km, movingH: r.movingH ?? null, totalH: r.totalH ?? null, source: r.source ?? 'file' })),
      weather: wx ? { max: wx.max, min: wx.min, rain: wx.rain } : null,
      fixed: Array.isArray(fixed?.value) ? fixed.value : [],
      events,
      health,
      seeded: acts.length > 0,
    };
  });
}

/* ---------- v0.127.0 «Tages-Check» 2: the tiles on Heute and the 15 questions ---------- */
/**
 * What «Deine Balance» and «Deine 15 Fragen» read: the checks and the log of the last 7 days, the
 * activities (their ring), the rides of those days (files and counted Strava rides), the pool and the
 * questions switched off; WG: and the «Wi gaht's?» answers of those days; the Fitbit days (healthDays).
 */
export function balanceQuery(today) {
  const from = addDays(today, -6);
  return liveQuery(async () => {
    const [acts, log, checks, rides, book, pool, off, answers, stravaActs, stravaPrefs, bagsRec, packsRec, health, outdoor] = await Promise.all([
      db.flowActs.toArray(),
      db.flowLog.where('day').aboveOrEqual(from).toArray(),
      db.flowChecks.where('day').aboveOrEqual(from).toArray(),
      db.rides.where('date').aboveOrEqual(from).toArray(),
      db.kmBook.where('date').aboveOrEqual(from).toArray(),
      db.settings.get(QUESTIONS_KEY),
      db.settings.get(OFF_KEY),
      db.abAnswers.where('day').aboveOrEqual(from).toArray(), // WG: the «Wi gaht's?» answers count in the ring
      db.activities ? readLite(db, (T) => T.where('day').aboveOrEqual(from).toArray()) : [], // 0.136.0: Strava rides before a bike's start point
      db.settings.get('strava'), // «2b»: rides on an ignored Strava bike do not count
      db.settings.get(BAGS_KEY), // package G #222: a sport bag packed in full counts as movement
      db.settings.get(PACK_KEY),
      db.healthDays ? db.healthDays.where('date').aboveOrEqual(from).toArray() : [], // Fitbit überall: the measured days count for Sport
      outdoorMinutes(db, today), // one Draussen value (Noah 03.12.2026 «1-5a»): the minutes of the challenge count for Nature
    ]);
    const bikeActs = notIgnored(stravaActs, stravaPrefs?.value?.ignore);
    return {
      answers: answers.filter((a) => a.day <= today),
      acts: acts.map(normAct),
      log: log.filter((e) => e.day <= today),
      checks: checks.filter((c) => c.day <= today),
      rides: withStravaRides(rides, book, bikeActs).filter((r) => r.date <= today).map((r) => ({ date: r.date, km: r.km, movingH: r.movingH ?? null, totalH: r.totalH ?? null })),
      pool: poolOf(pool?.value),
      off: offOf(off?.value),
      bagDays: packedDays(bagsOf(bagsRec?.value), packsOf(packsRec?.value)).filter((d) => d >= from && d <= today),
      health: health.filter((h) => h.date <= today),
      outdoor,
    };
  });
}
/** The questions switched off, live (the two check pages and the catalogue). */
export const offQuery = () => liveQuery(async () => offOf((await db.settings.get(OFF_KEY))?.value));
