/**
 * «Täglich»: the ONE place of the messages that come every day at a time you set (Noah 13.12.2026 «4a», Thread «Wi gaht's +
 * Datenanalyse»; agreed with the Meditation thread). Each entry is one daily reminder; the card «Täglich» on Ich › Erinnerungen aufs Handy
 * lists them, and the schedule (push/schedule.js) builds their messages here. Two entries at the SAME time become ONE message
 * (title of the first, the lines of all), so a morning at 6:45 with the meditation and the questions rings once.
 *
 * An entry: { id, kind (the key of the switch in KINDS), rec (settings key of its record { at, no }), std ('HH:MM' when none is set),
 * label, hint (English for t()), title, body, url, doneKey (the field of the push data that says «done today») }.
 * Optional: bodyOn(day, data) (another body for that day, English for t() or { key, params }, or null), weekday (0 = Sunday … 6 = Saturday: only that day of the week gets the message, «Wöchentlich» of Noah 13.12.2026 «1-5a», Teil 2c),
 * skip(day, data) (true: that day gets none, e.g. the next week is planned already), urlOn(day, data) (another address for that day, or null). An entry without doneKey is never «done today».
 * Another daily reminder (the meditation) adds one entry to DAILY, its kind to KINDS and its done-field to push/client.js.
 */
import { remindDays, remindOf } from '../abfragen/erinnerung.js';
import { addDays } from '../flow.js';
import { asksOnMorning } from '../trip/fixed.js';

/** The sentences of the rhythm message, one for each weekday (Monday first); {name} is the activity as you named it. */
export const RHYTHM_BODY = [
  'On Mondays you usually do «{name}». Today it is still open.',
  'On Tuesdays you usually do «{name}». Today it is still open.',
  'On Wednesdays you usually do «{name}». Today it is still open.',
  'On Thursdays you usually do «{name}». Today it is still open.',
  'On Fridays you usually do «{name}». Today it is still open.',
  'On Saturdays you usually do «{name}». Today it is still open.',
  'On Sundays you usually do «{name}». Today it is still open.',
];

export const DAILY = [
  {
    id: 'morning',
    kind: 'qmorning',
    rec: 'qmorningRemind',
    std: '06:45',
    label: 'Morning|daily',
    hint: 'Every morning at the time you set: how did you sleep? One tap. Not on a day you already answered.',
    title: 'Good morning|reminder',
    body: 'One tap: how did you sleep?',
    url: '#/check/morning',
    doneKey: 'qmorningDone',
    follow: true,
  },
  // «Mittagsrunde» (Noah «1a» 20.12.2026): a third message at 13:00, the questions of the middle of the day; off until switched on
  {
    id: 'midday',
    kind: 'qmidday',
    rec: 'qmiddayRemind',
    std: '13:00',
    label: 'Midday|daily',
    hint: 'Every day at the time you set (13:00 at the start): the questions of the middle of the day, one tap each. Not on a day you already answered at noon.',
    title: 'Midday round|reminder',
    body: 'Two minutes: how full is your battery, how is your mood?',
    url: '#/',
    doneKey: 'qmiddayDone',
    follow: true,
  },
  {
    id: 'evening',
    kind: 'moment',
    rec: 'momentRemind',
    std: '20:30',
    label: 'Evening|daily',
    hint: 'Every evening at the time you set (the app suggests it after 3 evenings): one tap, how was your day? Not on a day you already answered. The message has two buttons: «Good day» and «Hard day».',
    title: 'How are you?|reminder',
    body: 'One tap: how was your day?',
    url: '#/',
    doneKey: 'momentDone',
    follow: true,
  },
  // Noah 13.12.2026 «early morning sitting 15 mins - ERLEDIGT?» (Thread Meditation): at 6:45 with the morning question as ONE message,
  // not on a day that has a meditation session already
  {
    id: 'meditation',
    kind: 'meditation',
    rec: 'meditationRemind',
    std: '06:45',
    label: 'Meditation|daily',
    hint: 'Every morning at the time you set: a quiet reminder to sit. Not on a day you already meditated.',
    title: 'Meditation|reminder',
    body: 'early morning sitting 15 mins - ERLEDIGT?',
    // «Meditation merkt, wann Ruhe guttut» (Noah «5b» 19.12.2026): on a calm day known in advance (ruhe/push.js) the one sentence, never a value
    bodyOn: (day, data) => (Array.isArray(data?.ruheDays) && data.ruheDays.includes(day) ? 'Today 10 minutes of calm fit.' : null),
    url: '#/flow/act/meditation',
    doneKey: 'meditationDone',
  },
  // «Meditations-Puls» (Noah 21.12.2026 «4b», Thread «Meditations-Puls speichern und auswerten»): the morning after a meditation whose pulse the app does not have yet, one quiet message
  // that it can be looked at now (the watch hands its data over at its next sync). On from the start once push is on, switch off in the card «Täglich». Never a value in the message.
  {
    id: 'medpuls',
    kind: 'medpuls',
    rec: 'medpulsRemind',
    std: '07:30',
    label: 'Meditation pulse|daily',
    hint: 'The morning after a meditation (at the time you set, 7:30 at the start): when its pulse is not in the app yet, that it can be looked at now; when it had your quietest low point in weeks, that. Only then, and never with a value in the message.',
    title: 'Meditation pulse|reminder',
    body: 'The pulse of your last meditation is ready to look at.',
    bodyOn: (day, data) => (data?.pulsRecords?.[day] === 'best' ? 'Your last meditation had your quietest low point so far.' : data?.pulsRecords?.[day] === 'since' ? 'Your last meditation had your quietest low point in weeks.' : null),
    url: '#/flow/act/meditation/muster',
    urlOn: (day, data) => (data?.pulsLinks && typeof data.pulsLinks[day] === 'string' ? data.pulsLinks[day] : null),
    skip: (day, data) => !(Array.isArray(data?.pulsDays) && data.pulsDays.includes(day)),
  },
  // «Bist du gefahren?» (Noah «1b» 21.12.2026, Thread «Vergangene geplante Touren nachfragen»): the morning after the last day of a planned trip that nobody ended, ONE quiet
  // message that asks; the question itself stands on Heute (no louder asking after that, Noah «4b»). On from the start once push is on, off in the card «Täglich».
  {
    id: 'tourfrage',
    kind: 'tourfrage',
    rec: 'tourfrageRemind',
    std: '08:00',
    label: 'Trip question|daily',
    hint: 'The morning after the last day of a planned trip (at the time you set, 8:00 at the start): did you ride? One tap on Today. Only when you have not answered yet.',
    title: 'Did you ride?|reminder',
    body: 'Your trip is over. Did you ride it? One tap.',
    url: '#/',
    skip: (day, data) => !asksOnMorning(data?.trips, day),
  },
  // «Wöchentlich» (Noah 13.12.2026 «1-5a», Teil 2c; «ja» 16.12.2026): Sunday 18:00, plan the next week. Not when «Woche planen» was finished for it
  // already (settings week.planned = the Monday of the planned week, read in push/client.js as `weekPlanned`)
  {
    id: 'weekly',
    kind: 'weekplan',
    rec: 'weekplanRemind',
    std: '18:00',
    weekday: 0,
    label: 'Weekly|daily',
    hint: 'Every Sunday at the time you set (18:00 at the start): plan the next week. Not when it is planned already.',
    title: 'Plan next week|reminder',
    body: 'Next week is not planned yet. Two minutes?',
    url: '#/week',
    skip: (day, data) => typeof data?.weekPlanned === 'string' && data.weekPlanned >= addDays(day, 1),
  },
  // «Sonntag wiegen» (Noah «1-5a» 19.12.2026, Frage 4a, Thread «Lücken in meinen Daten erfassen»): Sunday 08:00, step on the scale once a week.
  // Not when the last 7 days have a weight already (your own entry or the watch's, read in push/client.js as `lastWeigh`)
  {
    id: 'weigh',
    kind: 'weigh',
    rec: 'weighRemind',
    std: '08:00',
    weekday: 0,
    label: 'Weigh-in|daily',
    hint: 'Every Sunday at the time you set (8:00 at the start): step on the scale. Not when the last 7 days have a weight.',
    title: 'Weigh-in|reminder',
    body: 'Sunday: time to step on the scale. One number, no rating.',
    url: '#/me/weight',
    skip: (day, data) => typeof data?.lastWeigh === 'string' && data.lastWeigh >= addDays(day, -6),
  },
  // «Rhythmus-Erinnerung» (Noah «alles umsetzen» 01.01.2027): on a weekday on which you usually do one activity, a quiet message that it is still open.
  // Worked out on this device (push/rhythmus.js, data.rhythm); off until switched on; no value of the body in the text
  {
    id: 'rhythm',
    kind: 'rhythm',
    rec: 'rhythmRemind',
    std: '17:00',
    label: 'Your rhythm|daily',
    hint: 'On a weekday when you usually do the same thing and it is still open: one quiet message at the time you set (17:00 at the start). Needs 4 of the last 8 weeks.',
    title: 'Your rhythm|reminder',
    body: 'An activity you usually do today is still open.',
    bodyOn: (day, data) => {
      const r = data?.rhythm?.[day];
      return r ? { key: RHYTHM_BODY[r.wd] ?? RHYTHM_BODY[0], params: { name: r.name } } : null;
    },
    url: '#/flow',
    doneKey: 'rhythmDone',
    skip: (day, data) => !data?.rhythm?.[day],
  },
];
/**
 * «Nachfassen» (Noah «4a» 20.12.2026, Thread «Wi gaht's + Datenanalyse»): one quiet second message FOLLOW_MIN minutes after the message of a round
 * (an entry with `follow: true`), only while the round is still open. The list is sent again whenever the app opens or goes to the background,
 * so an answered round drops its follow-up at once (the entry's doneKey). Never later than FOLLOW_LATEST, and the same words for every round.
 */
export const FOLLOW_MIN = 90;
export const FOLLOW_LATEST = '22:30';
export const FOLLOW = { title: 'Round still open|reminder', body: 'Your round is still waiting. One or two taps, then it is done.', url: '#/' };
const minOf = (hm) => Number(hm.slice(0, 2)) * 60 + Number(hm.slice(3, 5));
export const hmAfter = (hm, min) => {
  const m = minOf(hm) + min;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
};
export const DAILY_KINDS = new Set(DAILY.map((e) => e.kind));

/**
 * The messages of the daily entries that are switched on → [{ key, day, hm, title, body, url }].
 * on(kind): is the switch of the kind on; data: the push data (settings by `rec`, done fields by `doneKey`);
 * tr: t(); entries: for tests.
 */
export function dailyItems({ on, data, today, nowHm, ahead, tr, entries = DAILY }) {
  const rows = [];
  for (const e of entries) {
    if (!on(e.kind)) continue;
    const { at, days } = remindDays({ rec: data.settings?.[e.rec], today, nowHm, answeredToday: !!data[e.doneKey], ahead, std: e.std });
    for (const day of days) {
      if (e.weekday != null && new Date(`${day}T12:00:00Z`).getUTCDay() !== e.weekday) continue;
      if (e.skip?.(day, data)) continue;
      rows.push({ e, day, hm: at });
    }
  }
  const groups = new Map();
  for (const r of rows) {
    const k = `${r.day}T${r.hm}`;
    groups.set(k, [...(groups.get(k) ?? []), r]);
  }
  const main = [...groups.values()].map((g) => {
    const { day, hm } = g[0];
    const one = g.length === 1;
    return {
      key: one ? `${g[0].e.kind}:${day}` : `taeglich:${day}:${hm}`,
      day,
      hm,
      title: tr(g[0].e.title),
      body: g
        .map((r) => {
          const b = r.e.bodyOn?.(r.day, data) ?? r.e.body;
          return typeof b === 'object' ? tr(b.key, b.params) : tr(b);
        })
        .join(' · '),
      url: (one && g[0].e.urlOn?.(day, data)) || g[0].e.url,
    };
  });
  // «Nachfassen»: one more message per round that is still open, FOLLOW_MIN minutes after its time (today only while that time is still ahead)
  const follow = [];
  for (const e of entries) {
    if (!e.follow || !on(e.kind)) continue;
    const at = remindOf(data.settings?.[e.rec]).at || e.std;
    const hm = hmAfter(at, FOLLOW_MIN);
    if (hm > FOLLOW_LATEST || hm < at) continue; // too late in the evening (or past midnight): none
    for (let i = 0; i <= (ahead ?? 14); i++) {
      const day = addDays(today, i);
      if (i === 0 && (data[e.doneKey] || nowHm >= hm)) continue;
      follow.push({ key: `follow:${e.kind}:${day}`, day, hm, title: tr(FOLLOW.title), body: tr(FOLLOW.body), url: FOLLOW.url });
    }
  }
  return [...main, ...follow];
}
