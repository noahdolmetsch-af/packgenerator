/**
 * Erinnerungen aufs Handy (Web-Push; Noah 15.10.2026 «1a 2b 3a 4b 5a», 18.10.2026 «2b», «3a 4b»):
 * the list of the next reminders the app hands to the server (api/push.js), built from the data on
 * this device. Pure functions; client.js sends the list.
 *
 * - 5a: one main switch and one switch per kind (settings PUSH_KEY = { on, kinds: { [kind]: true } }).
 * - 2b: only the kinds switched on one by one go out; at the start everything is off.
 * - 3a: on the tour day at 06:30 the server checks the weather and warns of a storm, heat or a thunderstorm.
 * - 4b: no quiet hours.
 * - Glätte (Paket Wetter): with «Ice in the morning» on and a home place, each morning from October to
 *   April at 06:30 the server looks at the home place and warns only when roads can be icy (around
 *   0 °C with rain or snow). A tour day with «Weather on the tour day» on has its own check (it warns of
 *   ice too), so that day gets no second one.
 * - «Eigene Werte» (3a 4b): the evening-before reminder at eveRemindAt (minutes, default 19:00), heat
 *   from hotC (default 30 °C). Read from the raw settings record so this works before that page lands.
 * - Merken (birthdays, plants, own to-dos with a reminder) read from the settings record 'merken' when
 *   it is there (the shapes of src/lib/merken.js and merken/kinds.js).
 * Times are the device's own clock (the phone is in Zurich); 14 days ahead at most.
 */
import { t, locale } from '../i18n.svelte.js';
import { bestLimits } from '../auswerten/bestwert.js';
import { localDay } from '../localday.js';
import { ridesIntoDark, sunTimes, offsetFor } from '../blockplan.js';
import { stage, stageCount, pointAt } from '../ride.js';
import { airPrefs, POLLEN_NAMES } from '../air.js';
import { eatPushItems } from '../unterwegs/essen.js';
import { wearPush } from '../wear.js';
import { chainPush } from '../chainplan.js';
import { withVisits } from '../workshop.js';
import { activeBikes } from '../bikeretire.js';
import { wetRides, prefsOf, wetSince, wetPushToday } from '../griff.js';
import { wetOf } from '../inspect/rain.js';
import { bundleMorning, morningOn } from './morning.js';
import { outdoorOf, remindDays } from '../outdoor.js';
import { remindBody } from '../outdoor-text.js';
import { askDay, ASK_AT } from '../challengeask.js';
import { tageszieleOf, withAuto, remindDays as zielDays } from '../tagesziel.js';
import { wakeRows, wakeDays } from '../race/atlas-wecker.js';
import { keyOf as raceKeyOf } from '../race/atlas.js';
import { dailyItems } from './taeglich.js';
import { ABEND_STD, abendUrl, abendFacts, abendBody, savedDay } from './abend.js';
import { chargeList, isCharged } from '../charge.js';
import { quickHints } from '../quickcare.js';
import { rainLimit } from '../rainlimit.svelte.js';
import { withTrip } from '../tripaddress.js';

export const PUSH_KEY = 'push';
export const AHEAD_DAYS = 14;
export const WEATHER_AT = '06:30';
/** The ice warning at home: the next 7 mornings, only in the cold months. */
export const ICE_DAYS = 7;
export const ICE_MONTHS = [10, 11, 12, 1, 2, 3, 4];
/** «Nebelgrenze am Morgen» (Noah 05.11.2026 «1a 2b 3a»): the next 7 mornings from October to February at 07:00, rides within 60 km of home as suggestions. */
export const FOG_DAYS = 7;
export const FOG_MONTHS = [10, 11, 12, 1, 2];
export const FOG_AT = '07:00';
export const FOG_NEAR_KM = 60;
export const FOG_SPOTS = 8;
/** «Nachttemperatur am Abend» (Noah 06.11.2026 «5a», «push ja»): the next 7 evenings at 19:00, all year, for the home place; off until switched on. */
export const NIGHT_DAYS = 7;
export const NIGHT_AT = '19:00';
/** «HFV in den Vordergrund» (Noah 29.11.2026 «2b»): the next 3 mornings the server asks Fitbit for the night's HRV from 07:30 (every 30 min until 11:00) and says it once when it is high. */
export const HFV_DAYS = 3;
export const HFV_AT = '07:30';
export const HFV_UNTIL = '11:00';
/** «Neue Bestwerte» (Noah 13.12.2026): the same morning look also asks the resting pulse; on the Sunday at 19:00 one message about the week. */
export const BEST_WEEK_AT = '19:00';
export const BEST_WEEK_UNTIL = '23:00';
export const BEST_WEEKS = 2;
export const DAY_AT = '08:00';
export const BACKUP_AT = '19:00';
/** «Der Abend davor» (Noah «2a» 13.12.2026): 20:00 at the start; before it was 19:00. «Eigene Werte» still changes it. */
export const EVE_STD = ABEND_STD;
export const HOT_STD = 30;
export const BACKUP_STD = 14;
/* Wetter-Wecker (Paket G): tours up to 10 days ahead, from tomorrow; first look at 07:00 or 18:00. */
export const WATCH_AHEAD = 10;
export const WATCH_AT = ['07:00', '18:00'];
/** The tours the Wetter-Wecker can watch (for the switch per tour). */
export const watchable = (trips = [], today) =>
  trips.filter((tr) => tr.status === 'planned' && !tr.skipped && DAY_RE.test(tr.startDate ?? '') && tr.startDate > today && tr.startDate <= addDays(today, WATCH_AHEAD)).sort((a, b) => a.startDate.localeCompare(b.startDate));
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
/** Days before a registration deadline with a reminder (idea 2). */
export const RACE_BEFORE = [3, 1];

/** The kinds, in the order of the switches (English keys for t()). */
export const KINDS = [
  { key: 'birthday', label: 'Birthdays', hint: 'The day before at 18:00 and on the day at 08:00, as set in Merken.' },
  { key: 'plant', label: 'Water the plants', hint: 'On the day a plant needs water.' },
  { key: 'eve', label: 'The evening before|message', hint: 'One message the evening before a trip, at 8 pm or the time of «Eigene Werte»: the rain, the chain, the devices to charge.' },
  { key: 'weather', label: 'Weather on the tour day', hint: 'At 06:30, only for a storm, heat, ice or a thunderstorm.' },
  { key: 'ice', label: 'Ice in the morning', hint: 'From October to April at 06:30, when roads at home can be icy (around 0 °C with rain or snow). Needs your home place.' },
  { key: 'wxwatch', label: 'Weather alarm', hint: 'Before a planned tour: when a good weather window comes or the weather turns. Twice a day, up to 10 days ahead.' },
  { key: 'dark', label: 'Light alarm', hint: 'The evening before, when the ride goes on after sunset: pack the light and the reflective vest.' },
  { key: 'rainsoon', label: 'Rain on the way', hint: 'While you ride: when rain comes in about 15 to 45 minutes where you should be.' },
  { key: 'air', label: 'Ozone and pollen', hint: 'On the tour morning, with much ozone or strong pollen (the kinds you choose on Aktiv).' },
  { key: 'workshop', label: 'Workshop due', hint: 'On the day a workshop job is due.' },
  // «Verschleiss immer im Griff» (Noah 20.10.2026): a part reaches its km (e.g. the chain at 1000 km)
  // Paket VG 1128 «Nasse Fahrt»: the evening after a ride in the rain
  { key: 'wetchain', label: 'Chain after rain', hint: 'At 19:00 on a day you rode in the rain: dry and oil the chain.' },
  { key: 'wear', label: 'Parts worn', hint: 'When a part reaches its km, e.g. the chain. At 08:00.' },
  { key: 'backup', label: 'Backup', hint: 'When the last backup is older than set.' },
  // Paket N idea 2 (Noah 19.10.2026 «1-5 a»): a race trip's registration deadline (Touren › Träume)
  { key: 'race', label: 'Race registration', hint: '3 days and 1 day before the registration deadline, at 08:00.' },
  // «Anmelde-Wecker» of the Rennatlas (Noah 24.11.2026, idea 2): the alarm of a race of the list, set in its window
  { key: 'atlaswake', label: 'Race list alarm', hint: 'For races of the race atlas with an alarm: on the day the registration opens, and 3 days and 1 day before it closes, at 08:00.' },
  // «Draussen» PR 2 (Noah 21.11.2026 «2b»): every day at the time of the challenge (16:00) while it runs
  { key: 'outdoor', label: 'Outdoors challenge', hint: 'Every day at 16:00 (or the time you set) while your challenge runs, until the day is reached.' },
  // «Wi gaht's»-Frage (Noah 30.11.2026 «1-5a», Datenanalyse Teil D): one message a day at your time, off until switched on
  // «Täglich» (Noah 13.12.2026 «4a»): the morning message at 6:45, off until switched on; the switches of «Täglich» sit in their own card on the page
  { key: 'qmorning', label: 'Morning questions', hint: 'Every morning at the time you set (6:45 at the start): one tap, how did you sleep? Not on a day you already answered.' },
  // «Mittagsrunde» (Noah «1a» 20.12.2026): the 13:00 message of the third round, off until switched on, in the card «Täglich»
  { key: 'qmidday', label: 'Midday questions', hint: 'Every day at the time you set (13:00 at the start): the questions of the middle of the day, one tap each. Not on a day you already answered at noon.' },
  { key: 'meditation', label: 'Meditation reminder', hint: 'Every morning at the time you set (6:45 at the start): a quiet reminder to sit. Not on a day you already meditated.' },
  { key: 'medpuls', label: 'Meditation pulse reminder', hint: 'The morning after a meditation whose pulse is not in the app yet (7:30 at the start): the pulse of the watch can be looked at now. Only then, and never with a value in the message.' },
  { key: 'tourfrage', label: 'Trip question', hint: 'The morning after the last day of a planned trip (at the time you set, 8:00 at the start): did you ride? One tap on Today. Only when you have not answered yet.' },
  { key: 'weekplan', label: 'Weekly plan reminder', hint: 'Every Sunday at the time you set (18:00 at the start): plan the next week. Not when it is planned already.' },
  { key: 'rhythm', label: 'Your rhythm reminder', hint: 'On a weekday when you usually do the same thing and it is still open: one quiet message at the time you set (17:00 at the start). Needs 4 of the last 8 weeks.' },
  { key: 'weigh', label: 'Weigh-in reminder', hint: 'Every Sunday at the time you set (8:00 at the start): step on the scale. Not when the last 7 days have a weight.' },
  { key: 'moment', label: 'Evening question', hint: 'Every day at the time you set (the app suggests it after 3 evenings): one tap, how was your day? Not on a day you already answered. The message has two buttons: «Good day» and «Hard day».' },
  // «Challenges» PR 4 (Noah 22.11.2026 «c»): the question every 10 days, off until switched on
  { key: 'challengeask', label: 'Challenge question', hint: 'Every 10 days at 18:00: do you want a new challenge, a milestone or a crazy idea? Opens the page Challenges.' },
  // «Challenges» (Noah 22.11.2026): the phone reminder of an own challenge, at the time set in its window
  { key: 'ziele', label: 'Own challenges', hint: 'At the time you set in the window of an own challenge, while it runs, until the day is reached.' },
  { key: 'own', label: 'Own reminders', hint: 'Your to-dos in Merken with a reminder, at their time.' },
  // Paket H «Packen leichter» (Noah 19.10.2026 «2b», «5 a und b»; #90)
  { key: 'supply', label: 'Supplies expire', hint: '2 weeks before the best-before date, at 08:00.' },
  { key: 'lend', label: 'Lent things come back', hint: 'On the return day at 08:00.' },
  { key: 'shop', label: 'Shopping before a trip', hint: '2 days before a trip, when its shopping list or charging still has open rows.' },
  // Paket K #286 «Ess-Erinnerung» (Noah 19.10.2026 «5a b möglich»): also when the app is closed
  { key: 'eat', label: 'Eat on the ride', hint: 'While the eat reminder runs on On the way, every 30 to 60 minutes.' },
  // Paket NE 1150 (Noah 20.10.2026 «9a»): a note with a reminder date
  { key: 'note', label: 'Note reminders', hint: 'At the time you set in a note.' },
  // «Nebelgrenze am Morgen» sits last: the switches above keep their place on the page (heimat.spec measures how far down they are)
  { key: 'fog', label: 'Fog line in the morning', hint: 'From October to February at 07:00: how high the low fog reaches and where the sun is, or «no fog». Needs your home place.' },
  // «Nachttemperatur am Abend» sits after it for the same reason
  { key: 'night', label: 'Night temperature in the evening', hint: 'Every evening at 19:00: how low it gets tonight, with a word on frost or a change against last night. Needs your home place.' },
  // «HFV in den Vordergrund» (Noah «2b») sits after it for the same reason; off until switched on, like every kind except the fog line
  { key: 'hfv', label: 'High HRV in the morning', hint: 'When your HRV of the night is high (the limit of the HRV hint): one message in the morning, even when the app is closed. The server asks Fitbit and does not keep the value. Needs Fitbit connected.' },
  // «Neue Bestwerte» (Noah 13.12.2026): on from the start once push is on, like the fog line
  { key: 'best', label: 'New personal bests', hint: 'When your resting pulse of the night is the lowest, or your HRV the highest, for over 2 months: one message in the morning, even when the app is closed. The server asks Fitbit and does not keep the value. Needs Fitbit connected.' },
  { key: 'bestweek', label: 'Bests of the week', hint: 'On Sunday at 19:00: one message with the days of the week that had a new best. Only when there was one.' },
];

/**
 * The page lists the switches in four folds (Impeccable-Test 08.11.2026, 7b-08). Each key of KINDS is in exactly one group
 * (tests/push-groups.test.js); a fold lists its switches in the order of KINDS.
 */
export const PUSH_GROUPS = [
  { key: 'tour', label: 'Around the tour', keys: ['eve', 'shop', 'race', 'atlaswake', 'eat', 'tourfrage'] },
  { key: 'weather', label: 'Weather and light', keys: ['weather', 'ice', 'wxwatch', 'dark', 'rainsoon', 'air', 'fog', 'night'] },
  { key: 'bike', label: 'Bikes and gear', keys: ['wetchain', 'wear', 'workshop', 'supply', 'lend'] },
  { key: 'day', label: 'Everyday life', keys: ['birthday', 'plant', 'outdoor', 'qmorning', 'qmidday', 'meditation', 'medpuls', 'moment', 'weekplan', 'weigh', 'rhythm', 'challengeask', 'ziele', 'own', 'note', 'backup', 'hfv', 'best', 'bestweek'] },
];
/** Paket H (#90): the shopping and charging reminder comes this many days before the trip. */
export const SHOP_BEFORE = 2;

/** Paket NE 1150: the reminder of a note → { day, hm } or null (none, done, or not a time). */
export function noteRemind(n) {
  const m = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/.exec(n?.remind?.at ?? '');
  if (!m || n.remind.done || !okHm(m[2])) return null;
  return { day: m[1], hm: m[2] };
}

/** The stored switches, made safe: everything off unless switched on. */
export function pushOf(value) {
  const kinds = Object.fromEntries(KINDS.map((k) => [k.key, value?.kinds?.[k.key] === true]));
  // «Nebelgrenze am Morgen»: once push is on, this one is on unless switched off (Noah «3a»); it also needs a home place
  kinds.fog = value?.on === true && value?.kinds?.fog !== false;
  // «Neue Bestwerte»: the same, on from the start once push is on (Noah 13.12.2026)
  kinds.best = value?.on === true && value?.kinds?.best !== false;
  kinds.bestweek = value?.on === true && value?.kinds?.bestweek !== false;
  // «Meditations-Puls» (Noah 21.12.2026 «4b»): the message about a new pulse is on from the start once push is on, and can be switched off
  kinds.medpuls = value?.on === true && value?.kinds?.medpuls !== false;
  // «Bist du gefahren?» (Noah «1b» 21.12.2026): the morning after a planned trip is on from the start once push is on, and can be switched off
  kinds.tourfrage = value?.on === true && value?.kinds?.tourfrage !== false;
  // Wetter-Wecker: single tours switched off (trip ids), everything is a suggestion
  const wxOff = (Array.isArray(value?.wxOff) ? value.wxOff : []).filter((x) => typeof x === 'string').slice(0, 200);
  // Idee A1: the morning message is on unless switched off (Noah «3a»)
  return { on: value?.on === true, kinds, wxOff, morning: value?.morning !== false };
}
export const anyOn = (p) => p.on && Object.values(p.kinds).some(Boolean);

/* ---------- calendar days and clock times ---------- */
const DAY = /^\d{4}-\d{2}-\d{2}$/;
export function addDays(day, n) {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
/** 'YYYY-MM-DD' + 'HH:MM' on this device's clock → ms. */
export function atMs(day, hm) {
  const [y, m, d] = day.split('-').map(Number);
  const [h, min] = String(hm).split(':').map(Number);
  return new Date(y, m - 1, d, h || 0, min || 0, 0, 0).getTime();
}
const hm = (minutes) => `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
const okHm = (s) => typeof s === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(s);

/* ---------- Merken shapes (merken.js, merken/kinds.js) ---------- */
const isLeap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
/** The birthday in a year; 29 Feb is 28 Feb in a year without it. */
function birthdayIn(md, year) {
  const [mm, dd] = md.split('-').map(Number);
  return `${year}-${String(mm).padStart(2, '0')}-${String(mm === 2 && dd === 29 && !isLeap(year) ? 28 : dd).padStart(2, '0')}`;
}
/** Plants: «every N days» after the last watering, 1.5 times longer when watered in winter (Nov–Feb). */
function plantNext(p) {
  const winter = [11, 12, 1, 2].includes(+p.last.slice(5, 7)) && p.winter !== false;
  return addDays(p.last, winter ? Math.round(p.every * 1.5) : p.every);
}

/** Rides with a route near home (within FOG_NEAR_KM of the start), nearest first, each with its highest point → [{ name, m }]. */
export function fogSpots(trips, home) {
  const rad = (d) => (d * Math.PI) / 180;
  const dist = (a, b) => 6371 * 2 * Math.asin(Math.sqrt(Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lon - a.lon) / 2) ** 2));
  const seen = new Set();
  return trips
    .filter((tr) => !tr.skipped && tr.title && tr.route?.start && Number.isFinite(tr.route.start.lat) && Number.isFinite(tr.route.start.lon) && (tr.route.profile ?? []).length > 1)
    .map((tr) => ({ name: String(tr.title).slice(0, 40), m: Math.round(Math.max(...tr.route.profile.map((p) => Number(Array.isArray(p) ? p[1] : p?.m) || 0))), km: dist(home, tr.route.start) }))
    .filter((o) => o.km <= FOG_NEAR_KM && o.m > 0)
    .sort((a, b) => a.km - b.km)
    .filter((o) => !seen.has(o.name) && seen.add(o.name))
    .slice(0, FOG_SPOTS)
    .map(({ name, m }) => ({ name, m }));
}

/**
 * The next reminders. data: { trips, repairs, bikes, settings: { push, ownValues, merken, homePlace, eatRemind },
 * lastBackup (ISO or null), now (Date) }. → { items: [{ key, at, title, body, url }], weather: [...], texts, hotC }
 */
export function buildList(data) {
  const now = data.now ?? new Date();
  const ms = now.getTime();
  const today = localDay(now);
  const until = ms + AHEAD_DAYS * 864e5;
  const p = pushOf(data.settings?.push);
  const own = data.settings?.ownValues ?? {};
  const eveAt = Number.isInteger(own.eveRemindAt) && own.eveRemindAt >= 0 && own.eveRemindAt < 1440 ? own.eveRemindAt : EVE_STD;
  const hotC = Number.isFinite(own.hotC) ? own.hotC : HOT_STD;
  const backupDays = Number.isInteger(own.backupDays) && own.backupDays > 0 ? own.backupDays : BACKUP_STD;
  const items = [];
  const weather = [];
  const add = (x) => x.at > ms && x.at <= until && items.push(x);
  const on = (k) => p.on && p.kinds[k];

  const upcoming = (data.trips ?? []).filter((tr) => tr.status === 'planned' && !tr.skipped && DAY.test(tr.startDate ?? '') && tr.startDate >= today && tr.startDate <= addDays(today, AHEAD_DAYS));
  const tourName = (tr) => tr.title || t('Your trip');
  // «Der Abend davor» (Noah «1a 2a 3a» 13.12.2026): the tour, the rain, the chain and the devices to charge in ONE message (push/abend.js)
  if (on('eve'))
    for (const tr of upcoming) {
      const bike = (data.bikes ?? []).find((b) => b.id === tr.bikeId);
      const chain = bike ? quickHints(withVisits(bike, data.visits ?? []), { visits: data.visits ?? [], today }).chain : null;
      const todo = chargeList(tr, data.gearItems ?? []).filter((r) => !isCharged(tr, r.itemId)).map((r) => r.name);
      const facts = abendFacts({ trip: tr, day: data.abendForecast?.[tr.id] ?? savedDay(tr, now), limit: rainLimit(), chain, todo });
      add({ key: `eve:${tr.id}:${tr.startDate}`, at: atMs(addDays(tr.startDate, -1), hm(eveAt)), title: t('The evening before|message'), body: abendBody(facts, tourName(tr), t), url: abendUrl(tr.id) });
    }
  const placeOf = (tr) => {
    const home = data.settings?.homePlace;
    const pl = tr.route?.start ?? (Number.isFinite(tr.place?.lat) ? tr.place : null) ?? (home && Number.isFinite(home.lat) ? home : null);
    return pl && Number.isFinite(pl.lat) && Number.isFinite(pl.lon) ? pl : null;
  };
  // Licht-Wecker (Paket G): the evening before, when a stage goes on after sunset
  if (on('dark'))
    for (const tr of upcoming) {
      const place = placeOf(tr);
      if (!ridesIntoDark(tr, place)) continue;
      const sun = place ? sunTimes(tr.startDate, place.lat, place.lon) : null;
      const set = sun ? new Date(sun.set + offsetFor(tr.startDate) * 6e4).toISOString().slice(11, 16) : null;
      add({ key: `dark:${tr.id}:${tr.startDate}`, at: atMs(addDays(tr.startDate, -1), hm(eveAt)), title: t('Light alarm'), body: set ? t('{trip}: you ride after sunset ({time}). Pack the light and the reflective vest.', { trip: tourName(tr), time: set }) : t('{trip}: you ride into the dark. Pack the light and the reflective vest.', { trip: tourName(tr) }), url: withTrip('#/pack', tr.id) });
    }
  // Regen-Warnung unterwegs (Paket G): the expected place every 30 minutes of each riding day
  const rain = [];
  if (on('rainsoon')) {
    const riding = (data.trips ?? []).filter((tr) => tr.status !== 'done' && !tr.skipped && DAY.test(tr.startDate ?? '') && addDays(tr.startDate, Math.max(1, Number(tr.days) || 1) - 1) >= today && tr.startDate <= addDays(today, AHEAD_DAYS));
    for (const tr of riding.slice(0, 5)) {
      const points = [];
      const n = stageCount(tr);
      for (let d = 0; d < n; d++) {
        const st = stage(tr, d);
        if (!st.startAt || !st.endAt) continue;
        const from = atMs(st.startAt.slice(0, 10), st.startAt.slice(11, 16));
        const to = atMs(st.endAt.slice(0, 10), st.endAt.slice(11, 16));
        for (let at = from; at <= to && points.length < 120; at += 30 * 60 * 1000) {
          const frac = (d + (to > from ? (at - from) / (to - from) : 0)) / n;
          const p = tr.route?.line?.length ? pointAt(tr.route.line, frac) : placeOf(tr);
          if (p && at + 30 * 60 * 1000 > ms) points.push({ at, lat: p.lat, lon: p.lon });
        }
      }
      if (points.length) rain.push({ key: `rain:${tr.id}:${tr.startDate}`, title: tourName(tr), url: withTrip('#/pack', tr.id), points });
    }
  }
  if (on('weather') || on('air')) {
    const home = data.settings?.homePlace;
    for (const tr of upcoming) {
      const place = tr.route?.start ?? (home && Number.isFinite(home.lat) ? home : null);
      if (!place || !Number.isFinite(place.lat) || !Number.isFinite(place.lon)) continue;
      const at = atMs(tr.startDate, WEATHER_AT);
      if (at > ms) weather.push({ key: `wx:${tr.id}:${tr.startDate}`, at, date: tr.startDate, lat: place.lat, lon: place.lon, title: tourName(tr), url: withTrip('#/pack', tr.id) });
    }
  }
  if (on('ice')) {
    const home = data.settings?.homePlace;
    const tourDay = new Set(on('weather') ? weather.map((w) => w.date) : []);
    if (home && Number.isFinite(home.lat) && Number.isFinite(home.lon))
      for (let d = 0; d < ICE_DAYS; d++) {
        const day = addDays(today, d);
        const at = atMs(day, WEATHER_AT);
        if (at <= ms || tourDay.has(day) || !ICE_MONTHS.includes(+day.slice(5, 7))) continue;
        weather.push({ key: `ice:${day}`, at, date: day, lat: home.lat, lon: home.lon, title: t('Ice warning'), url: '#/wetter', only: ['ice'] });
      }
  }
  if (on('fog')) {
    const home = data.settings?.homePlace;
    if (home && Number.isFinite(home.lat) && Number.isFinite(home.lon)) {
      const spots = fogSpots(data.trips ?? [], home);
      for (let d = 0; d < FOG_DAYS; d++) {
        const day = addDays(today, d);
        const at = atMs(day, FOG_AT);
        if (at <= ms || !FOG_MONTHS.includes(+day.slice(5, 7))) continue;
        weather.push({ key: `fog:${day}`, at, date: day, lat: home.lat, lon: home.lon, title: t('Fog line'), url: '#/wetter', only: ['fog'], ...(spots.length ? { spots } : {}) });
      }
    }
  }
  if (on('night')) {
    const home = data.settings?.homePlace;
    if (home && Number.isFinite(home.lat) && Number.isFinite(home.lon))
      for (let d = 0; d < NIGHT_DAYS; d++) {
        const day = addDays(today, d);
        const at = atMs(day, NIGHT_AT);
        if (at > ms) weather.push({ key: `night:${day}`, at, date: day, lat: home.lat, lon: home.lon, title: t('Night temperature'), url: '#/wetter', only: ['night'] });
      }
  }
  const hfv = [];
  const sum = [];
  // «Neue Bestwerte»: the numbers a night must beat (bestwert.js) from the days on this device; the words go with them, the value of a night never
  const bestTable = new Map((data.bestRows ?? []).filter((r) => r?.date).map((r) => [r.date, { rhr: r.rhr, hrv: r.hrv }]));
  const bestOn = on('best') && bestTable.size > 0;
  const lim = (key, day) => bestLimits(bestTable, key, day).map(({ days, limit }) => ({ days: Number.isFinite(days) ? days : 0, limit }));
  const bestLines = bestOn
    ? {
        rhr: { 60: t('Resting pulse {v}: not this low for over 2 months.', { v: '{v}' }), 90: t('Resting pulse {v}: not this low for over 3 months.', { v: '{v}' }), 180: t('Resting pulse {v}: not this low for over half a year.', { v: '{v}' }), 365: t('Resting pulse {v}: not this low for over a year.', { v: '{v}' }), 0: t('Resting pulse {v}: the lowest since your records began.', { v: '{v}' }) },
        hrv: { 60: t('HRV {v} ms: not this high for over 2 months.', { v: '{v}' }), 90: t('HRV {v} ms: not this high for over 3 months.', { v: '{v}' }), 180: t('HRV {v} ms: not this high for over half a year.', { v: '{v}' }), 365: t('HRV {v} ms: not this high for over a year.', { v: '{v}' }), 0: t('HRV {v} ms: the highest since your records began.', { v: '{v}' }) },
      }
    : null;
  // the limit comes from readData (home/hfv-data.js); without it (the hint on Today is off) the server asks for nothing, unless the bests are on
  const hfvOn = on('hfv') && Number.isFinite(data.hfvLimit);
  if (hfvOn || bestOn)
    for (let d = 0; d < HFV_DAYS; d++) {
      const day = addDays(today, d);
      const until = atMs(day, HFV_UNTIL);
      if (until <= ms) continue;
      const best = bestOn ? { title: t('New personal best'), rhr: lim('rhr', day), hrv: lim('hrv', day), lines: bestLines } : null;
      if (!hfvOn && !(best && (best.rhr.length || best.hrv.length))) continue;
      hfv.push({
        key: `hfv:${day}`,
        at: Math.max(atMs(day, HFV_AT), ms),
        until,
        date: day,
        limit: hfvOn ? data.hfvLimit : null,
        title: t('High HRV'),
        body: hfvOn ? t('Your HRV is {v} ms today, above your limit of {min}. A good day for something demanding.', { v: '{v}', min: '{min}' }) : '',
        url: '#/',
        ...(best && (best.rhr.length || best.hrv.length) ? { best } : {}),
      });
    }
  // «Bests of the week»: the next Sundays at 19:00 (the server says it only when it told a best that week)
  if (bestOn && on('bestweek')) {
    let sunday = today;
    while (new Date(`${sunday}T12:00:00Z`).getUTCDay() !== 0) sunday = addDays(sunday, 1);
    for (let w = 0; w < BEST_WEEKS; w++, sunday = addDays(sunday, 7)) {
      const until = atMs(sunday, BEST_WEEK_UNTIL);
      if (until <= ms) continue;
      sum.push({ key: `bestweek:${sunday}`, at: Math.max(atMs(sunday, BEST_WEEK_AT), ms), until, date: sunday, title: t('Bests of the week'), body: t('This week brought {n} new personal bests ({days}). Well done.', { n: '{n}', days: '{days}' }), url: '#/' });
    }
  }
  const watch = [];
  if (on('wxwatch')) {
    const home = data.settings?.homePlace;
    const tomorrow = addDays(today, 1);
    const first = [today, tomorrow].flatMap((d) => WATCH_AT.map((h) => atMs(d, h))).find((x) => x > ms);
    for (const tr of upcoming) {
      if (tr.startDate < tomorrow || tr.startDate > addDays(today, WATCH_AHEAD) || p.wxOff.includes(tr.id)) continue;
      const place = tr.route?.start ?? (home && Number.isFinite(home.lat) ? home : null);
      if (!place || !Number.isFinite(place.lat) || !Number.isFinite(place.lon)) continue;
      watch.push({ key: `ww:${tr.id}:${tr.startDate}`, at: first, date: tr.startDate, days: Math.min(Math.max(Number(tr.days) || 1, 1), 5), lat: place.lat, lon: place.lon, title: tourName(tr), url: withTrip('#/pack', tr.id) });
    }
  }
  if (on('workshop')) {
    const bikes = Object.fromEntries((data.bikes ?? []).map((b) => [b.id, b.name]));
    for (const r of data.repairs ?? [])
      if (r.status !== 'done' && !r.done && DAY.test(r.dueDate ?? ''))
        add({ key: `ws:${r.id}:${r.dueDate}`, at: atMs(r.dueDate < today ? today : r.dueDate, DAY_AT), title: t('Workshop'), body: t('{bike}: {task} is due before the trip.', { bike: bikes[r.bikeId] ?? r.subject ?? t('Bike'), task: r.task }), url: '#/bikes?tab=care' });
  }
  // «Verschleiss immer im Griff»: on the day a part reaches its km (at the pace of the last 8 weeks), today when it already has
  if (on('wear'))
    for (const w of wearPush(data.bikes ?? [], { visits: data.visits ?? [], entries: data.kmBook ?? [], today })) {
      let at = atMs(w.day, DAY_AT);
      if (at <= ms) at = atMs(addDays(today, 1), DAY_AT);
      add({ key: w.key, at, title: t('Parts worn'), body: w.left > 0 ? t('{bike}: {part} reaches {life} km soon ({km} km left). Time to replace it.', { bike: w.bike, part: w.part, life: w.life, km: w.left }) : t('{bike}: {part} has reached {life} km. Time to replace it.', { bike: w.bike, part: w.part, life: w.life }), url: w.url });
    }
  // «Kette vorausschauend» (25.10.2026): measure the chain when due, a new chain before the next trip (same switch)
  if (on('wear')) {
    const nextOf = (b) => (data.trips ?? []).filter((tr) => tr.bikeId === b.id && !tr.skipped && !tr.finished && tr.status !== 'done' && DAY.test(tr.startDate ?? '') && tr.startDate >= today).sort((a, z) => a.startDate.localeCompare(z.startDate))[0] ?? null;
    const views = (data.bikes ?? []).map((b) => withVisits(b, data.visits ?? []));
    for (const c of chainPush(views, { entries: data.kmBook ?? [], today, tripOf: nextOf })) {
      let at = atMs(c.day, DAY_AT);
      if (at <= ms) at = atMs(addDays(today, 1), DAY_AT);
      add({ key: c.key, at, title: t('Chain'), body: c.kind === 'measure' ? t('{bike}: {km} km since the last chain measurement. Measure it now, it takes a minute.', { bike: c.bike, km: c.since }) : t('{bike}: the chain reaches its limit before or during «{trip}». Plan a new chain.', { bike: c.bike, trip: c.trip || t('your next trip') }), url: c.url });
    }
  }
  // Paket VG 1128: a ride in the rain today → at 19:00 «Kette trocknen und ölen» (the switch in griff.prefs too)
  if (on('wetchain') && prefsOf(data.griff).wetChain) {
    const names = Object.fromEntries(activeBikes(data.bikes ?? []).map((b) => [b.id, b.name]));
    // Einzelidee Heute 5: one reminder per series of wet rides (its first day), later wet days only add to the task on «Wear»
    const isWet = wetOf(data.rain);
    const first = wetRides(data.kmBook ?? [], today, isWet).find((w) => wetPushToday(wetSince(data.kmBook ?? [], (data.bikes ?? []).find((b) => b.id === w.bikeId) ?? { id: w.bikeId }, today, isWet), today));
    if (first && names[first.bikeId]) add({ key: `wetchain:${first.bikeId}:${today}`, at: atMs(today, '19:00'), title: t('Chain after rain'), body: t('{bike} was out in the rain today. Dry and oil the chain.', { bike: names[first.bikeId] }), url: `#/bikes?tab=care&view=wear&bike=${encodeURIComponent(first.bikeId)}` });
  }
  if (on('backup')) {
    const last = data.lastBackup ? localDay(new Date(data.lastBackup)) : today;
    let day = addDays(last, backupDays);
    if (day < today) day = today;
    let at = atMs(day, BACKUP_AT);
    if (at <= ms) at = atMs(addDays(today, 1), BACKUP_AT);
    add({ key: `backup:${day}`, at, title: t('Backup'), body: t('Time for a backup.'), url: '#/me/data' });
  }
  if (on('race'))
    for (const tr of data.trips ?? []) {
      const by = tr.event?.signupBy;
      if (tr.skipped || tr.event?.signedUp || !DAY.test(by ?? '') || by < today) continue;
      for (const back of RACE_BEFORE)
        add({ key: `race:${tr.id}:${by}:${back}`, at: atMs(addDays(by, -back), DAY_AT), title: t('Race registration'), body: back === 1 ? t('Tomorrow is the last day to sign up for {trip}.', { trip: tourName(tr) }) : t('{n} days left to sign up for {trip}.', { n: back, trip: tourName(tr) }), url: '#/trips/dreams' });
    }
  // «Anmelde-Wecker»: a race of the race atlas with an alarm (not registered): the opening day and 3 days and 1 day before it closes
  if (on('atlaswake'))
    for (const r of wakeRows(data.settings?.rennatlas?.rows ?? [], today))
      for (const w of wakeDays(r, today))
        add({
          key: `atlaswake:${raceKeyOf(r)}:${w.day}:${w.back}`,
          at: atMs(w.day, DAY_AT),
          title: t('Race registration'),
          body: w.kind === 'opens' ? t('Today the registration for {race} opens.', { race: r.name }) : w.back === 1 ? t('Tomorrow is the last day to sign up for {trip}.', { trip: r.name }) : t('{n} days left to sign up for {trip}.', { n: w.back, trip: r.name }),
          url: '#/race',
        });
  // Paket H (answer 2a): a supply 2 weeks before its best-before date (today when that day has passed)
  if (on('supply'))
    for (const it of data.items ?? []) {
      // an expired one is on the shopping list (Vorrat), no more pushes
      if (it.ownership === 'gone' || !DAY.test(it.expires ?? '') || it.expires < today) continue;
      let day = addDays(it.expires, -14);
      if (day < today) day = today;
      let at = atMs(day, DAY_AT);
      if (at <= ms) at = atMs(addDays(today, 1), DAY_AT);
      if (at > atMs(it.expires, '23:59')) continue; // the day itself has passed
      add({ key: `supply:${it.id}:${it.expires}`, at, title: t('Supplies'), body: t('{name} expires on {date}.', { name: it.nameDe || it.name, date: it.expires }), url: '#/gear/supplies' });
    }
  // Paket H (answer 5a): lent things on their return day
  if (on('lend'))
    for (const l of data.lends ?? []) {
      if (l.doneAt || !DAY.test(l.due ?? '') || !(l.items ?? []).some((x) => !x.back)) continue;
      const day = l.due < today ? today : l.due;
      let at = atMs(day, DAY_AT);
      if (at <= ms) at = atMs(addDays(today, 1), DAY_AT);
      add({ key: `lend:${l.id}:${l.due}`, at, title: t('Lent out'), body: t('{person} brings your things back today.', { person: l.person }), url: '#/gear/lend' });
    }
  // Paket H (#90): 2 days before a trip, shopping and charging as a to-do
  if (on('shop'))
    for (const tr of upcoming) {
      const at = atMs(addDays(tr.startDate, -SHOP_BEFORE), DAY_AT);
      add({ key: `shop:${tr.id}:${tr.startDate}`, at, title: t('Before your trip'), body: t('{trip} in 2 days: time to shop and charge.', { trip: tourName(tr) }), url: '#/pack?shop' });
    }
  if (on('eat')) for (const x of eatPushItems(data.settings?.eatRemind, { title: t('Time to eat'), body: t('A bite now keeps the strength up.'), stop: t('Planned stop: {name}. Eat something and fill up water.') }, ms)) add(x);
  const merken = Array.isArray(data.settings?.merken) ? data.settings.merken : [];
  for (const td of merken) {
    if (!td || td.off || td.doneAt) continue;
    if (td.kind === 'birthday' && on('birthday') && /^\d{2}-\d{2}$/.test(td.bday?.md ?? '')) {
      const y = +today.slice(0, 4);
      for (const year of [y, y + 1]) {
        const bday = birthdayIn(td.bday.md, year);
        for (const r of td.reminds ?? [])
          if (okHm(r.at)) add({ key: `bday:${td.id}:${bday}:${r.before}`, at: atMs(addDays(bday, -(r.before || 0)), r.at), title: t('Birthday'), body: r.before ? t('Tomorrow is {name}’s birthday.', { name: td.text }) : t('Today is {name}’s birthday.', { name: td.text }), url: '#/calendar' });
      }
    } else if (td.kind === 'plant' && on('plant') && DAY.test(td.plant?.last ?? '') && td.plant.every > 0 && okHm(td.remind?.at)) {
      const next = plantNext(td.plant);
      const day = next < today ? today : next;
      let at = atMs(day, td.remind.at);
      if (at <= ms) at = atMs(addDays(today, 1), td.remind.at);
      add({ key: `plant:${td.id}:${td.plant.last}`, at, title: t('Water the plants'), body: t('{plant} needs water.', { plant: td.text }), url: '#/calendar' });
    } else if (!td.kind && on('own') && DAY.test(td.due ?? '') && okHm(td.remind?.at)) {
      add({ key: `own:${td.id}:${td.due}`, at: atMs(addDays(td.due, -(td.remind.before || 0)), td.remind.at), title: t('Reminder'), body: td.text, url: '#/calendar' });
    }
  }
  // Paket NE 1150: notes with a reminder (note.remind = { at: 'YYYY-MM-DDTHH:MM' }, not yet done)
  if (on('note'))
    for (const n of data.notes ?? []) {
      const r = noteRemind(n);
      if (!r) continue;
      const first = String(n.text ?? '').split('\n').find((l) => l.trim()) ?? '';
      add({ key: `note:${n.id}:${r.day}T${r.hm}`, at: atMs(r.day, r.hm), title: t('Note reminder'), body: String(n.title || first.replace(/^[#\-*\s[\]x]+/, '') || t('Note')).slice(0, 200), url: `#/notes?open=${n.id}` });
    }
  // «Draussen» PR 2: the daily reminder of the challenge (today left out when its minutes are reached)
  if (on('outdoor')) {
    const rec = outdoorOf(data.settings?.outdoor);
    if (rec?.from)
      for (const { day, left } of remindDays(rec, data.todayActs ?? [], today, AHEAD_DAYS)) {
        // Noah 03.12.2026 «1-5a»: the text says what helps today: dry window and latest start (what is not known stays out)
        const at = atMs(day, rec.remindAt);
        add({ key: `outdoor:${day}`, at, title: t('Outdoors'), body: remindBody({ left, day, at: new Date(at), fc: data.outdoorFc ?? null, place: data.settings?.homePlace ?? null }), url: '#/' });
      }
  }
  // «Täglich» (Noah 13.12.2026 «4a»; before: the evening question alone): the messages every day at your time, from the one place
  // push/taeglich.js; at the same time several become one message
  for (const x of dailyItems({ on, data, today, nowHm: `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`, ahead: AHEAD_DAYS, tr: t })) add({ key: x.key, at: atMs(x.day, x.hm), title: x.title, body: x.body, url: x.url });
  // «Challenges»: the reminder of each own challenge that has a time (a day that reaches the goal sends none)
  if (on('ziele'))
    for (const c of withAuto(tageszieleOf(data.settings?.tagesziele), data.medToday))
      for (const { day } of zielDays(c, today, AHEAD_DAYS))
        add({ key: `ziel:${c.id}:${day}`, at: atMs(day, c.remindAt), title: t('Challenges|page'), body: t('{name}: today\'s goal is still open.', { name: c.name }), url: '#/' });
  // «Challenges» PR 4: one message on the day the question is due (not repeated when it is left unanswered; the card waits on the page)
  if (on('challengeask')) {
    const day = askDay(data.settings?.challengeask, today);
    if (day >= today && day <= addDays(today, AHEAD_DAYS) && atMs(day, ASK_AT) > ms)
      add({ key: `challengeask:${day}`, at: atMs(day, ASK_AT), title: t('Challenges|page'), body: t('Time for a look: a new challenge, a milestone or a crazy idea?'), url: '#/flow/challenges' });
  }
  items.sort((a, b) => a.at - b.at);
  // Idee A1 (Noah 27.10.2026 «3a»): the 08:00 reminders of a day come together at 07:00, safety stays single
  const out = p.on && morningOn(data.settings?.push)
    ? bundleMorning(items, { ms, atMs, trips: upcoming, events: data.events ?? [], texts: { title: t('Your morning'), trip: t('Today: {trip}', { trip: '{trip}' }), event: t('Appointment: {what}', { what: '{what}' }), more: t('and {n} more in the app', { n: '{n}' }) } })
    : items;
  const wxOn = on('weather');
  const texts = {
    title: t('Weather on the tour day'),
    // with «Weather on the tour day» off (only «Ozone and pollen» on) the server has no weather words
    thunder: wxOn ? t('Thunderstorms are possible today. Have a look at the weather.') : '',
    storm: wxOn ? t('Strong gusts are expected today. Have a look at the weather.') : '',
    heat: wxOn ? t('Up to {temp} °C today. Take enough to drink.', { temp: '{temp}' }) : '',
    ice: wxOn || on('ice') ? t('Roads can be icy this morning (down to {temp} °C with rain or snow). Ride carefully or take the train.', { temp: '{temp}' }) : '',
    ititle: t('Ice warning'),
    // «Nebelgrenze am Morgen»: only with the switch on, else the server has no words for it
    fogtitle: t('Fog line'),
    fog: on('fog') ? t('Low fog up to about {top} m, sun from {above} m.', { top: '{top}', above: '{above}' }) : '',
    fogcloud: on('fog') ? t('Low fog up to about {top} m, clouds above.', { top: '{top}' }) : '',
    fogclear: on('fog') ? t('Today no low fog: time to shine.') : '',
    fogspot: on('fog') ? t('Ride above the fog: {name} (up to {m} m).', { name: '{name}', m: '{m}' }) : '',
    // «Nachttemperatur am Abend»: only with the switch on
    ntitle: t('Night temperature'),
    night: on('night') ? t('Tonight down to {temp} °C.', { temp: '{temp}' }) : '',
    nightfrost: on('night') ? t('Frost is possible (under 0 °C).') : '',
    nightwarm: on('night') ? t('{d}° warmer than last night.', { d: '{d}' }) : '',
    nightcold: on('night') ? t('{d}° colder than last night.', { d: '{d}' }) : '',
    rtitle: t('Rain on the way'),
    rain: t('Rain in about {min} minutes on {trip}. Keep the rain jacket at hand.', { min: '{min}', trip: '{trip}' }),
    ozone: t('Much ozone today (up to {n} µg/m³): take it easier at midday.', { n: '{n}' }),
    pollen: t('Strong pollen today: {list}.', { list: '{list}' }),
    pollenNames: Object.fromEntries(Object.entries(POLLEN_NAMES).map(([k, v]) => [k, t(v)])),
    wtitle: t('Weather alarm'),
    bad: t('The weather for {trip} looks bad.', { trip: '{trip}' }),
    turn: t('The weather for {trip} turns: it looks bad now.', { trip: '{trip}' }),
    good: t('Good weather window: {trip} looks good now.', { trip: '{trip}' }),
    window: t('For {trip}, {day} looks better.', { trip: '{trip}', day: '{day}' }),
    better: t('From {day} it looks better.', { day: '{day}' }),
    wdays: [4, 5, 6, 7, 8, 9, 10].map((d) => new Date(Date.UTC(2026, 0, d, 12)).toLocaleDateString(locale(), { weekday: 'short', timeZone: 'UTC' })), // Sun … Sat
  };
  return { items: out, weather, watch, rain, hfv, sum, air: on('air') ? airPrefs(data.settings?.air) : null, texts, hotC };
}
