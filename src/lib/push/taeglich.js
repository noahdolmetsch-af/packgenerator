/**
 * «Täglich»: the ONE place of the messages that come every day at a time you set (Noah 13.12.2026 «4a», Thread «Wi gaht's +
 * Datenanalyse»; agreed with the Meditation thread). Each entry is one daily reminder; the card «Täglich» on Ich › Erinnerungen aufs Handy
 * lists them, and the schedule (push/schedule.js) builds their messages here. Two entries at the SAME time become ONE message
 * (title of the first, the lines of all), so a morning at 6:45 with the meditation and the questions rings once.
 *
 * An entry: { id, kind (the key of the switch in KINDS), rec (settings key of its record { at, no }), std ('HH:MM' when none is set),
 * label, hint (English for t()), title, body, url, doneKey (the field of the push data that says «done today») }.
 * Another daily reminder (the meditation) adds one entry to DAILY, its kind to KINDS and its done-field to push/client.js.
 */
import { remindDays } from '../abfragen/erinnerung.js';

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
  },
  {
    id: 'evening',
    kind: 'moment',
    rec: 'momentRemind',
    std: '20:30',
    label: 'Evening|daily',
    hint: 'Every evening at the time you set (the app suggests it after 3 evenings): one tap, how was your day? Not on a day you already answered.',
    title: 'How are you?|reminder',
    body: 'One tap: how was your day?',
    url: '#/',
    doneKey: 'momentDone',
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
    url: '#/flow/act/meditation',
    doneKey: 'meditationDone',
  },
];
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
    for (const day of days) rows.push({ e, day, hm: at });
  }
  const groups = new Map();
  for (const r of rows) {
    const k = `${r.day}T${r.hm}`;
    groups.set(k, [...(groups.get(k) ?? []), r]);
  }
  return [...groups.values()].map((g) => {
    const { day, hm } = g[0];
    const one = g.length === 1;
    return {
      key: one ? `${g[0].e.kind}:${day}` : `taeglich:${day}:${hm}`,
      day,
      hm,
      title: tr(g[0].e.title),
      body: g.map((r) => tr(r.e.body)).join(' · '),
      url: g[0].e.url,
    };
  });
}
