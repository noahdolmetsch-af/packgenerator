/**
 * «Datenvertrag» (P0 aus Noahs Entwurf «Auswerten Soll-Ist», Noah «3b» 16.12.2026, `docs/decisions/auswerten-datenvertrag.md`):
 * ONE list that says for every value of the Analyse (`analyse/catalog.js`) what exactly it is, per what it is counted and
 * whether it could count twice. The page of a value shows it under «Wie wird gerechnet?», Datenquellen shows how many days of
 * the last 12 months have a value. Pure: no database, no components.
 *
 * The rules every value keeps (the guard `tests/kennzahlen.test.js` checks them against the catalog):
 *  - a day without a value counts as nothing, never as 0 (`get(day)` gives null),
 *  - «üblich» is the middle half of the last 12 months (`auswerten/normal.js`), from MIN days with a value,
 *  - two sources never add up the same session (Strava, the watch and a tick count once).
 *
 * An entry: { what (English, through t() where shown), per: 'day'|'night'|'hours', double?: why nothing counts twice
 * where two sources could meet }. Families: `km:<sport>`, `act:<id>`, `felt:<part>`, an own question (`ab:<id>`).
 */
import { MIN, NORMAL_DAYS } from './heute.js';

const ONE_SOURCE = 'No, one source.';
const STRAVA_ONLY = 'No: only Strava. Workouts of the watch are not added.';

export const CONTRACT = {
  // Heart
  rhr: { what: 'Your lowest calm pulse of the day, as your watch reports it.', per: 'day' },
  hrMax: { what: 'The highest pulse your watch measured that day.', per: 'day' },
  hrv: { what: 'Heart rate variability in the night (RMSSD), in milliseconds.', per: 'night' },
  spo2: { what: 'Oxygen saturation in the night, in percent.', per: 'night' },
  breath: { what: 'Breaths per minute in the night.', per: 'night' },
  bp: { what: 'The blood pressure you entered yourself (the upper value).', per: 'day' },
  hrMin: { what: 'The lowest pulse your watch measured that day.', per: 'day' },
  hrAvg: { what: 'The mean pulse of all measurements of the day.', per: 'day' },
  hrDay: { what: 'Your pulse hour by hour, the day as the mean of its hours.', per: 'hours' },
  vo2max: { what: 'Cardio fitness as your watch estimates it, in ml per kg and minute.', per: 'day' },
  fitZones: { what: 'Minutes in the pulse zones of the watch, all zones together.', per: 'day', double: 'No: separate from «Pulse zones» from Strava; the two are never added.' },
  cardioLoad: { what: 'The minutes per pulse zone of the watch, weighted by the zone.', per: 'day' },
  // Sleep
  sleep: { what: 'Time asleep in the night, without the time awake.', per: 'night' },
  eff: { what: 'The share of the time in bed you slept, in percent.', per: 'night' },
  bed: { what: 'When you fell asleep.', per: 'night' },
  skin: { what: 'Skin temperature in the night against the baseline of your watch, in degrees.', per: 'night' },
  sleepScore: { what: 'Duration, deep and REM sleep and calm of the night together, 0 to 100.', per: 'night' },
  restless: { what: 'Minutes awake per hour of sleep.', per: 'night' },
  // Movement
  azm: { what: 'Minutes with a raised pulse, as the watch counts them (vigorous minutes count twice).', per: 'day', double: 'No: the watch counts them itself; Strava is not added.' },
  steps: { what: 'Steps of the day.', per: 'day' },
  kcal: { what: 'Energy used in the day, at rest and moving.', per: 'day' },
  zones: { what: 'Minutes in your pulse zones during Strava activities.', per: 'day', double: 'No: separate from the zones of the watch; the two are never added.' },
  load: { what: 'The training load of your Strava activities.', per: 'day', double: STRAVA_ONLY },
  distKm: { what: 'The distance your watch counted that day.', per: 'day', double: 'No: separate from Strava; the two are never added.' },
  floors: { what: 'Floors climbed, as the watch counts them.', per: 'day' },
  climbM: { what: 'Metres of climb the watch counted that day.', per: 'day', double: 'No: separate from Strava; the two are never added.' },
  actHours: { what: 'Hours of the day (of 12) with at least some steps.', per: 'hours' },
  activeMin: { what: 'Minutes of light, moderate and vigorous movement.', per: 'day' },
  sedMin: { what: 'Minutes of sitting or lying still while awake.', per: 'day' },
  workouts: { what: 'Minutes of the workouts your watch recorded.', per: 'day', double: 'No: only the watch; Strava is not added.' },
  // Sports and bike
  'km:': { what: 'Kilometres of this sport on Strava that day.', per: 'day', double: STRAVA_ONLY },
  tMove: { what: 'Moving time of all Strava activities of the day.', per: 'day', double: STRAVA_ONLY },
  kmAll: { what: 'Kilometres of all Strava activities of the day.', per: 'day', double: STRAVA_ONLY },
  hmAll: { what: 'Metres of climb of all Strava activities of the day.', per: 'day', double: STRAVA_ONLY },
  wkg: { what: 'Mean power of the rides divided by your weight of that day.', per: 'day' },
  cad: { what: 'Mean cadence of the rides of the day.', per: 'day' },
  spd: { what: 'Mean speed of the rides of the day.', per: 'day' },
  rideFeel: { what: 'The mean of your answers to «How hard was your ride?», 1 to 10.', per: 'day' },
  late: { what: 'Sessions that end late in the evening.', per: 'day', double: STRAVA_ONLY },
  // Body
  weight: { what: 'Your weight as you entered it under Me › Weight.', per: 'day', double: 'No: separate from «Weight (Fitbit)»; the two are never mixed.' },
  water: { what: 'The water you entered.', per: 'day' },
  ready: { what: 'The app\'s own answer «ready for today?» from sleep, resting pulse, HRV, the load of the days before and your answers.', per: 'day' },
  fitKg: { what: 'Your weight as the Fitbit scale or app reports it.', per: 'day', double: 'No: separate from «Weight»; the two are never mixed.' },
  bodyFat: { what: 'Body fat in percent, as Fitbit reports it.', per: 'day' },
  // Wi gaht's? and own questions
  'felt:': { what: 'Your answer in «Wi gaht\'s?», 1 to 10.', per: 'day' },
  'ab:': { what: 'Your answer to your own question.', per: 'day' },
  // Aktiv
  'act:': { what: 'How often you did it that day.', per: 'day', double: 'No: a tick, a Strava activity and a workout of the watch of the same session count once.' },
};

/** The family of a key: the part up to and with the colon (`km:bike` → `km:`), else the key itself. */
export const familyOf = (key) => {
  const i = String(key ?? '').indexOf(':');
  return i > 0 ? key.slice(0, i + 1) : key;
};

/** The contract of a catalog item (by its key or its family), or null for a value that is not there yet (Garmin «later»). */
export function contractOf(item) {
  if (!item || item.later) return null;
  const c = CONTRACT[item.key] ?? CONTRACT[familyOf(item.key)] ?? (item.src === 'check' ? CONTRACT['ab:'] : null);
  return c ? { ...c, double: c.double ?? ONE_SOURCE } : null;
}

/** Where a value comes from, by the catalog's source (English, through t() where shown). */
export const SOURCE_TEXT = {
  fitbit: 'Fitbit: your watch, via Google.|vertrag',
  strava: 'Strava: your recorded activities.|vertrag',
  body: 'Your own entries, and what the app counts from your data.|vertrag',
  check: "Your answers in «Wi gaht's?».|vertrag",
  aktiv: 'Your ticks in Aktiv, with Strava and the watch.|vertrag',
};

/** The words for «per» (English, through t() where shown). */
export const PER_TEXT = { day: 'One value per day.', night: 'One value per night.', hours: 'Per hour; the day is the mean of its hours.' };

/**
 * How many of the given days (oldest first, usually the 365 days up to yesterday) have a value, the newest of them and the gaps:
 * → { n, of, last, gaps, longest: { from, to, len } | null, status: 'ok' | 'few' | 'old' | 'none' }.
 * A gap is a run of days without a value between two days with one (not before the first). 'few': fewer than MIN days (no
 * «üblich» yet); 'old': the newest value is more than 14 days before the last day. Sums (sport, ticks) have no gaps: a day
 * without a session is a day without one.
 */
export function coverageOf(days = [], get, { sum = false } = {}) {
  let n = 0;
  let last = null;
  let gaps = 0;
  let longest = null;
  let run = null;
  for (const d of days) {
    const v = get?.(d);
    if (v != null && Number.isFinite(v)) {
      n++;
      if (run && !sum) {
        gaps += run.len;
        if (!longest || run.len > longest.len) longest = run;
      }
      run = null;
      last = d;
    } else if (last) {
      run = run ? { ...run, to: d, len: run.len + 1 } : { from: d, to: d, len: 1 };
    }
  }
  const end = days.at(-1);
  const stale = last && end ? (Date.parse(`${end}T12:00:00Z`) - Date.parse(`${last}T12:00:00Z`)) / 864e5 > 14 : false;
  const status = !n ? 'none' : stale ? 'old' : !sum && n < MIN ? 'few' : 'ok';
  return { n, of: days.length, last, gaps, longest, status };
}

export { MIN, NORMAL_DAYS };
