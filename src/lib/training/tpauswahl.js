/**
 * «TrainingPeaks jede Woche auswählen» (Noah 13.12.2026 «1-5a», Thread «Trainingswoche jede Woche leicht anpassen»): which of the offered
 * TrainingPeaks workouts of a week the app proposes to take, and where. Pure: no clock, no database, no texts (the page turns the reasons into German).
 * Rules, not AI: the same week always gives the same proposal, and every change from what TrainingPeaks says carries a reason code.
 *
 *  - Hard counts for every sport: the hard units of the week (tennis, ice hockey, intervals) come from the weekly plan (`own`), not only from the bike.
 *  - At most HARD_MAX hard days, never two hard days in a row (the offered hard workout may need another day or stays out).
 *  - A long workout (LONG_MINS or more) goes on a day with room: no hard unit that day and not much else (it is moved, or shortened).
 *  - The week's hours are the limit: what the plan holds already (own) and what is taken may not pass the goal; a workout that does not fit
 *    is shortened (never below SHORT_MIN) or stays out. The bike may take at most BIKE_SHARE of the goal.
 *  - Order of importance: the long workout, then hard ones, then the rest by day; an «optional» workout comes last.
 * The proposal is only a proposal: the person ticks and changes in «Woche planen».
 */
export const HARD_MAX = 3;
export const LONG_MINS = 150;
export const SHORT_MIN = 45;
export const DAY_CAP = 300; // minutes of one day, own units and workouts together
export const BIKE_SHARE = 0.4; // of the week's hours (a start value; the person's own «Mein Mix» comes later)
const STEP = 15;

const HARD_RE = /vo2|schwelle|threshold|interval|sweet ?spot|tempo|k3|race|rennen|wettkampf|hiit|anaerob|sprint|tennis|hockey|squash|match/i;
const EASY_RE = /recover|erholung|easy|locker|base ?miles|grundlage|endurance|ausdauer|steady|z2|zone ?2/i;
const OPTIONAL_RE = /optional/i;

/** How hard a workout is: from its zone when it has one, else from its title (the feed seldom names a zone). 'H' hard, 'M' medium, 'L' easy. */
export function loadOf(s) {
  const z = Number(s?.zone);
  if (z >= 4) return 'H';
  if (z >= 1 && z <= 2) return 'L';
  const name = String(s?.name ?? '');
  if (/recover|erholung/i.test(name)) return 'L';
  if (HARD_RE.test(name)) return 'H';
  if (EASY_RE.test(name)) return /steady/i.test(name) ? 'M' : 'L';
  return z === 3 ? 'M' : 'M';
}

const dayIdx = (monday, day) => Math.round((Date.parse(`${day}T12:00:00Z`) - Date.parse(`${monday}T12:00:00Z`)) / 864e5);
const roundDown = (m) => Math.floor(m / STEP) * STEP;

/**
 * The proposal for one week.
 *   offers: the offered workouts of the week [{ id, day, name, kind, mins, zone, time? }] (day inside monday … monday + 6);
 *   own: what the week holds besides them, as the planner lists it [{ d (0 Monday), load 'H'|'M'|'L', mins, bike? }];
 *   goalMins: the hours goal of the week in minutes (null: no limit by hours); monday, today (the days before today are never used);
 *   freeDays: weekdays (0..6) the person keeps free (a free day of TrainingPeaks, holidays).
 * → { items: [{ id, pick, day, mins, load, why: [codes] }], pickedMins, ownMins, goalMins }
 *   why codes: 'moved' (another day than TrainingPeaks says), 'shortened', 'hard' (too many or neighbouring hard days), 'over' (the week's hours are full),
 *   'bike' (the bike share is full), 'room' (no day has room), 'optional' (TrainingPeaks calls it optional).
 */
export function proposeWeek({ offers = [], own = [], goalMins = null, monday, today, freeDays = [], bikeShare = BIKE_SHARE }) {
  const first = Math.max(0, dayIdx(monday, today));
  const mins = Array(7).fill(0);
  const hard = Array(7).fill(false);
  let ownMins = 0;
  let ownBike = 0;
  for (const u of own) {
    const d = Number(u.d);
    if (!(d >= 0 && d <= 6)) continue;
    mins[d] += u.mins;
    ownMins += u.mins;
    if (u.bike) ownBike += u.mins;
    if (u.load === 'H') hard[d] = true;
  }
  const list = offers
    .map((o) => ({ o, d: dayIdx(monday, o.day), load: loadOf(o) }))
    .filter((x) => x.d >= 0 && x.d <= 6)
    .map((x) => ({ ...x, long: x.o.mins >= LONG_MINS, optional: OPTIONAL_RE.test(String(x.o.name ?? '')) }));
  const order = [...list].sort((a, b) => Number(a.optional) - Number(b.optional) || Number(b.long) - Number(a.long) || Number(b.load === 'H') - Number(a.load === 'H') || a.d - b.d || a.o.id.localeCompare(b.o.id));
  const result = new Map();
  let picked = 0;
  let bike = ownBike;
  const bikeMax = goalMins ? Math.round(goalMins * bikeShare) : null;
  const hardDays = () => hard.filter(Boolean).length;
  const hardOk = (d) => hardDays() < HARD_MAX && !hard[d] && !hard[d - 1] && !hard[d + 1];
  for (const x of order) {
    const why = [];
    if (x.optional) why.push('optional');
    const isBike = x.o.kind === 'bike';
    let want = Math.round(x.o.mins);
    // the hours of the week and the bike share cut the length first (an easy or long workout is shortened, a hard one is not worth a half)
    const left = goalMins == null ? Infinity : goalMins - ownMins - picked;
    const bikeLeft = isBike && bikeMax != null ? bikeMax - bike : Infinity;
    let room = Math.min(left, bikeLeft);
    let cut = null;
    if (want > room) {
      const fit = roundDown(room);
      if (x.load !== 'H' && fit >= SHORT_MIN) {
        want = fit;
        cut = true;
      } else {
        result.set(x.o.id, { id: x.o.id, pick: false, day: x.o.day, mins: x.o.mins, load: x.load, why: [...why, bikeLeft < left ? 'bike' : 'over'] });
        continue;
      }
    }
    // the day: its own when it is allowed, else the nearest allowed one
    const days = [...Array(7).keys()].filter((d) => d >= first && !freeDays.includes(d)).sort((a, b) => Math.abs(a - x.d) - Math.abs(b - x.d) || mins[a] - mins[b] || a - b);
    const ok = (d, m) => {
      if (x.load === 'H' && !hardOk(d)) return false;
      if (x.long && (hard[d] || mins[d] > 60)) return false;
      return mins[d] + m <= DAY_CAP || (x.long && mins[d] === 0);
    };
    let day = days.find((d) => ok(d, want));
    if (day == null && !cut && x.load !== 'H') {
      // no day has room for the whole length: the longest piece that fits somewhere
      let best = null;
      for (const d of days) {
        const free = roundDown(Math.max(0, DAY_CAP - mins[d]));
        if (free >= SHORT_MIN && ok(d, free) && (!best || free > best.free)) best = { d, free };
      }
      if (best && best.free < want) {
        day = best.d;
        want = best.free;
        cut = true;
      }
    }
    if (day == null) {
      result.set(x.o.id, { id: x.o.id, pick: false, day: x.o.day, mins: x.o.mins, load: x.load, why: [...why, x.load === 'H' ? 'hard' : 'room'] });
      continue;
    }
    if (day !== x.d) why.push('moved');
    if (cut) why.push('shortened');
    mins[day] += want;
    picked += want;
    if (isBike) bike += want;
    if (x.load === 'H') hard[day] = true;
    const date = new Date(Date.parse(`${monday}T12:00:00Z`) + day * 864e5).toISOString().slice(0, 10);
    result.set(x.o.id, { id: x.o.id, pick: true, day: date, mins: want, load: x.load, why });
  }
  // the offers in the order of their day, as the page shows them
  const items = list.sort((a, b) => a.d - b.d || (a.o.time ?? '').localeCompare(b.o.time ?? '') || a.o.id.localeCompare(b.o.id)).map((x) => result.get(x.o.id));
  return { items, pickedMins: picked, ownMins, goalMins };
}
