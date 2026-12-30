/**
 * «Frag die App» (Noah 15.10.2026 «1 beides 2a und b 3 a und b», thread «Claude in der App»): the app
 * answers a question from your own data, free and on the device. Pure functions, no database.
 *
 * answerFor(question, data) finds the first rule that fits and returns
 *   { kind, title, lines: string[], link?: { label, href?, tripId? } } or null (no rule fits: the
 * search shows the entries that fit, Chrome-KI and, with the AI helper on, Claude).
 * data: { today, book (kmBook entries), trips, items, care (bikeCare results per bike), learnings }.
 *
 * Rules: km / climbing / rides of a period · the last trip · the next trip · what is due on the bikes ·
 * what is still to pack for the next trip · weight and bag of one item · learnings on a topic.
 */
import { fold } from '../search.js';
import { t, tn, num, nameOf } from '../i18n.svelte.js';
import { tripEnd, tripState } from '../tripstate.js';
import { BAG, weightText } from '../gear.js';
import { entriesWeight } from '../sets.js';
import { trainAnswer } from './trainfragen.js';
import { zahlenAnswer } from './zahlenfragen.js';
import { sportAnswer } from './sportfragen.js';
import { musterAnswer } from './musterfragen.js';
import { asksNights, asksShop, nightsAnswer, shopAnswer } from './luecken.js';

const has = (q, words) => words.some((w) => q.includes(w));
/** A whole word or phrase («neu» in «neuer Reifen» and «neu», not in «Pneu»). */
const hasWord = (q, words) => words.some((w) => ` ${q.replace(/[^a-z0-9]+/g, ' ')} `.includes(` ${w} `));
const addDays = (iso, d) => new Date(Date.parse(`${iso}T00:00:00Z`) + d * 864e5).toISOString().slice(0, 10);
const dmy = (iso) => (iso ? `${+iso.slice(8, 10)}.${+iso.slice(5, 7)}.${iso.slice(0, 4)}` : '');

/** The period a question names: { from, to, label } (calendar days, Europe/Zurich via today). */
export function periodOf(q, today) {
  const dow = (new Date(`${today}T12:00:00Z`).getUTCDay() + 6) % 7; // Monday 0
  if (has(q, ['heute', 'today'])) return { from: today, to: today, label: t('today|period') };
  if (has(q, ['gestern', 'yesterday'])) return { from: addDays(today, -1), to: addDays(today, -1), label: t('yesterday|period') };
  if (has(q, ['letzte woche', 'last week', 'vorwoche'])) return { from: addDays(today, -dow - 7), to: addDays(today, -dow - 1), label: t('last week|period') };
  if (has(q, ['woche', 'week'])) return { from: addDays(today, -dow), to: today, label: t('this week|period') };
  if (has(q, ['letzten monat', 'letzter monat', 'last month', 'vormonat'])) {
    const first = `${today.slice(0, 7)}-01`;
    const prev = addDays(first, -1);
    return { from: `${prev.slice(0, 7)}-01`, to: prev, label: t('last month|period') };
  }
  if (has(q, ['monat', 'month'])) return { from: `${today.slice(0, 7)}-01`, to: today, label: t('this month|period') };
  if (has(q, ['jahr', 'year', today.slice(0, 4)])) return { from: `${today.slice(0, 4)}-01-01`, to: today, label: t('this year|period') };
  return null;
}

/** km, climbing and rides of the ledger in a period (removed entries do not count). */
export function rideSums(book = [], { from, to }) {
  const rs = book.filter((e) => e && e.state !== 'removed' && (e.kind ?? 'ride') === 'ride' && typeof e.date === 'string' && e.date >= from && e.date <= to);
  return { n: rs.length, km: Math.round(rs.reduce((s, e) => s + (Number(e.km) || 0), 0)), hm: Math.round(rs.reduce((s, e) => s + (Number(e.hm) || 0), 0)) };
}

const STAT = ['km', 'kilometer', 'gefahren', 'gefahre', 'hoehenmeter', 'hm', 'fahrten', 'ausfahrten', 'rides', 'ridden', 'climb', 'distance', 'distanz'];
const DUE = ['faellig', 'wartung', 'service', 'due', 'maintenance', 'warten', 'pflege'];
const PACK = ['packen', 'gepackt', 'einpacken', 'fehlt', 'pack', 'packed', 'missing'];
const WEIGHT = ['wie schwer', 'wiegt', 'gewicht', 'weight', 'weigh', 'wo ist', 'where is', 'in welcher tasche', 'which bag'];
const LEARN = ['gelernt', 'lernpunkt', 'learned', 'learning', 'erfahrung', 'tipp'];
const STOP = new Set(['wie', 'schwer', 'ist', 'mein', 'meine', 'meinen', 'die', 'der', 'das', 'den', 'wo', 'was', 'wiegt', 'gewicht', 'von', 'welcher', 'tasche', 'in', 'how', 'heavy', 'is', 'my', 'the', 'where', 'weight', 'of', 'which', 'bag', 'what', 'does', 'weigh', 'habe', 'ich', 'zu', 'zum', 'beim', 'bei', 'gelernt', 'lernpunkte', 'lernpunkt', 'learned', 'about', 'ueber', 'tipp', 'tipps', 'erfahrung', 'erfahrungen', 'did', 'i']);

const words = (q) => q.replace(/[?!.,;:«»"]/g, ' ').split(/\s+/).filter((w) => w.length > 1 && !STOP.has(w));

/** The item a question is about: most question words in its name (at least one). */
export function itemFor(q, items = []) {
  const ws = words(q);
  if (!ws.length) return null;
  let best = null;
  let score = 0;
  for (const i of items) {
    if (i.ownership === 'gone') continue;
    const hay = fold([i.name, i.nameDe, i.brand, i.model].filter(Boolean).join(' '));
    const s = ws.filter((w) => hay.includes(w)).length;
    if (s > score) (best = i), (score = s);
  }
  return best;
}

const live = (trips) => (trips ?? []).filter((x) => x && !x.skipped && !x.archivedAt && x.startDate);

/** The next trip still ahead (or running today), and the last one ridden. */
export function nextTrip(trips, today) {
  return live(trips)
    .filter((x) => (tripEnd(x) ?? x.startDate) >= today && tripState(x, { today }) === 'plan')
    .sort((a, b) => a.startDate.localeCompare(b.startDate))[0] ?? null;
}
export function lastTrip(trips, today) {
  return live(trips)
    .filter((x) => x.startDate <= today && tripState(x, { today }) !== 'plan')
    .sort((a, b) => b.startDate.localeCompare(a.startDate))[0] ?? null;
}

const tripLine = (x) => [x.title, dmy(x.startDate), x.days > 1 ? tn(x.days, '{n} day', '{n} days') : '', x.route?.km ? `${num(Math.round(x.route.km))} km` : ''].filter(Boolean).join(' · ');

const WEATHER_WORDS = ['regen', 'rain', 'kalt', 'cold', 'wetter', 'weather', 'nass', 'wet'];
/** Places and passes are in the Gipfelbuch, not in the km of a period. */
const PLACE_WORDS = ['paesse', 'gipfel', 'wo war', 'where'];

/* ---------- «Suche versteht Sätze» (Noah «1b» 19.12.2026): questions that found nothing or the wrong card ---------- */

/** «Welches Velo hat am meisten km?», «km pro Velo». */
export const asksBikeKm = (q) =>
  /(welche[sm]?|which)\s+(velo|bike|rad|fahrrad)|\b(velo|bike|rad|fahrrad)s?\b.*(am meisten|most)|\b(pro|je|per)\s+(velo|bike)/.test(q) && /(km|kilometer|gefahren|meisten|most|distance)/.test(q);
/** «Was ist meine längste Tour?», «weiteste Fahrt». */
export const asksLongest = (q) => /(laengste|weiteste|groesste|longest)/.test(q) && /(tour|fahrt|ausfahrt|ride|runde)/.test(q);
/** «Wie schwer ist mein Gepäck?», «Packgewicht». */
export const asksLuggage = (q) => /(gepaeck|packgewicht|luggage|baggage)/.test(q) || (has(q, ['wie schwer', 'wiegt', 'gewicht', 'weight']) && /(packliste|alles zusammen)/.test(q));

/**
 * km per bike: without a period the bike's whole km (the same number as on its card, bike.km); with a period the rides of the
 * ledger in it (the same sum as «Wie viele km diesen Monat?», rideSums).
 */
export function bikeKmAnswer(q, data = {}) {
  const bikes = data.bikeList ?? [];
  if (!bikes.length) return { kind: 'bikekm', title: t('No bikes yet.'), lines: [], link: { label: t('Add a bike'), href: '#/bikes' } };
  const p = periodOf(q, data.today);
  const rows = bikes.map((b) => ({ b, km: p ? rideSums((data.book ?? []).filter((e) => e.bikeId === b.id), p).km : Math.round(Number(b.km) || 0) })).sort((a, b) => b.km - a.km);
  if (!rows[0].km) return { kind: 'bikekm', title: p ? t('No rides {period}.', { period: p.label }) : t('No km recorded on your bikes yet.'), lines: [], link: { label: t('Open the ride log'), href: '#/debrief/ride' } };
  const top = rows[0];
  return {
    kind: 'bikekm',
    title: p ? t('{period}: the {bike} has the most km, {km} km.', { period: p.label, bike: top.b.name, km: num(top.km) }) : t('The {bike} has the most km: {km} km.', { bike: top.b.name, km: num(top.km) }),
    lines: rows.slice(0, 5).map((r) => `${r.b.name}: ${num(r.km)} km`),
    link: { label: t('Open the bike'), href: `#/bikes?bike=${encodeURIComponent(top.b.id)}` },
  };
}

/** The longest rides of the ledger (in the period the question names, else all), longest first. */
export function longestAnswer(q, data = {}) {
  const p = periodOf(q, data.today);
  const rides = (data.book ?? []).filter((e) => e && e.state !== 'removed' && (e.kind ?? 'ride') === 'ride' && Number(e.km) > 0 && typeof e.date === 'string' && (!p || (e.date >= p.from && e.date <= p.to)));
  if (!rides.length) return { kind: 'longest', title: p ? t('No rides {period}.', { period: p.label }) : t('No rides recorded yet.'), lines: [], link: { label: t('Open the ride log'), href: '#/debrief/ride' } };
  const top = [...rides].sort((a, b) => Number(b.km) - Number(a.km)).slice(0, 3);
  const line = (e) => [e.name || t('Ride'), `${num(Math.round(Number(e.km)))} km`, Number(e.hm) > 0 ? `${num(Math.round(Number(e.hm)))} m` : '', dmy(e.date)].filter(Boolean).join(' · ');
  return { kind: 'longest', title: t('Your longest ride: {km} km on {date}.', { km: num(Math.round(Number(top[0].km))), date: dmy(top[0].date) }), lines: top.map(line), link: { label: t('Open the ride log'), href: '#/debrief/ride' } };
}

/** The weight of the next trip's packing list (entriesWeight, the same honest sum as the pack page: unknown weights stay unknown). */
export function luggageAnswer(data = {}) {
  const x = nextTrip(data.trips, data.today);
  if (!x) return { kind: 'luggage', title: t('No trip is planned.'), lines: [], link: { label: t('Plan a trip'), href: '#/assistent/plan' } };
  const entries = x.entries ?? [];
  if (!entries.length) return { kind: 'luggage', title: t('The packing list of {trip} is still empty.', { trip: x.title }), lines: [], link: { label: t('Open the trip'), tripId: x.id } };
  const { g, missing } = entriesWeight(entries, data.items ?? []);
  return { kind: 'luggage', title: t('Your luggage for {trip}: {w}.', { trip: x.title, w: weightText(g, missing) }), lines: [tn(entries.length, '{n} thing on the list', '{n} things on the list')], link: { label: t('Open the trip'), tripId: x.id } };
}

/** The answer to a question, or null. */
export function answerFor(question, data = {}) {
  const q = fold(String(question ?? '')).replace(/\s+/g, ' ').trim();
  if (q.length < 3) return null;
  const today = data.today;

  // «Frag die App: Sportart und Zeitraum» (Noah «jetzt» 14.12.2026): one sport or one body value over some days («Wie viel habe ich im letzten Monat meditiert?»).
  // First, because «Wie viele Stunden Tennis diese Woche?» must not fall into the hours of the whole week below.
  // «Frag deine Daten freier» (Noah «alle Ideen 1-9» 29.12.2026, Idee 8): a pattern by weekday, two periods side by side, «Wann war ich zuletzt …?»
  if (data.sport) {
    const mu = musterAnswer(q, data.sport);
    if (mu) return mu;
    const sp = sportAnswer(q, data.sport);
    if (sp) return sp;
  }

  // «Frage deine Daten» (Noah 03.11.2026, Idee 7): questions about the training, from the Strava activities
  if (data.acts) {
    const tr = trainAnswer(q, data);
    if (tr) return tr;
  }

  // «Frag deine Daten» 10.12.2026 (Noah «4a»): fixed questions about the week's hours, sleep, resting pulse and HRV, from the shared numbers
  if (data.zahlen) {
    const z = zahlenAnswer(q, data.zahlen);
    if (z) return z;
  }

  // «Suche versteht Sätze» (Noah «1b» 19.12.2026): which bike has the most km, the longest ride, the weight of the luggage
  if (asksBikeKm(q)) return bikeKmAnswer(q, data);
  if (asksLongest(q)) return longestAnswer(q, data);
  if (asksLuggage(q)) return luggageAnswer(data);

  // Klick-Rundgang 22.10.2026 H25: «Wann muss ich die Kette wechseln?» from the own wear data (wear.js)
  const parts = wearKeys(q);
  if (parts.length && data.wear) return wearAnswer(parts, data.wear);

  // S6 (open questions → answers): nights slept outdoors, the last workshop visit
  if (asksNights(q)) return nightsAnswer(periodOf(q, today) ?? periodOf('jahr', today), data);
  if (asksShop(q) && !has(q, PACK)) return shopAnswer(data);

  // what is due on the bikes
  if (has(q, DUE) && !has(q, PACK)) {
    const due = (data.care ?? []).filter((c) => c?.rows?.length);
    if (data.bikeCount === 0) return { kind: 'care', title: t('No bikes yet, so there is no care data either.'), lines: [], link: { label: t('Add a bike'), href: '#/bikes' } };
    if (!due.length) return { kind: 'care', title: t('Nothing is due on your bikes.'), lines: [], link: { label: t('Open bike care'), href: '#/bikes?tab=care' } };
    const lines = due.flatMap((c) => c.rows.slice(0, 3).map((r) => `${c.bikeName}: ${r.name}${r.detail ? `, ${r.detail}` : ''}`));
    return { kind: 'care', title: tn(lines.length, '{n} thing is due on your bikes.', '{n} things are due on your bikes.'), lines: lines.slice(0, 6), link: { label: t('Open bike care'), href: due[0].href ?? '#/bikes?tab=care' } };
  }

  // what is still to pack (not «Was muss ich bei Regen einpacken?»: that asks for the rain things, the functions answer it)
  if (has(q, PACK) && !has(q, WEATHER_WORDS)) {
    const x = nextTrip(data.trips, today);
    if (!x) return { kind: 'pack', title: t('No trip is planned.'), lines: [], link: { label: t('Plan a trip'), href: '#/assistent/plan' } };
    const byId = new Map((data.items ?? []).map((i) => [i.id, i]));
    const open = (x.entries ?? []).filter((e) => !e.packed);
    if (!open.length) return { kind: 'pack', title: t('Everything is packed for {trip}.', { trip: x.title }), lines: [], link: { label: t('Open the trip'), tripId: x.id } };
    const names = open.map((e) => nameOf(byId.get(e.itemId)) || e.name).filter(Boolean);
    return { kind: 'pack', title: tn(open.length, '{n} thing still to pack for {trip}.', '{n} things still to pack for {trip}.', { trip: x.title }), lines: [names.slice(0, 8).join(', ') + (names.length > 8 ? ` ${t('+ {n} more', { n: names.length - 8 })}` : '')], link: { label: t('Open the trip'), tripId: x.id } };
  }

  // km / climbing / rides of a period
  const period = periodOf(q, today);
  if ((has(q, STAT) || (period && has(q, ['wie viel', 'wieviel', 'how much', 'how many', 'wie oft']))) && !has(q, PLACE_WORDS)) {
    const p = period ?? periodOf('monat', today);
    const s = rideSums(data.book, p);
    if (!s.n) return { kind: 'stats', title: t('No rides {period}.', { period: p.label }), lines: [], link: { label: t('Open the ride log'), href: '#/debrief/ride' } };
    return {
      kind: 'stats',
      title: t('{period}: {km} km in {rides}.', { period: p.label, km: num(s.km), rides: tn(s.n, '{n} ride', '{n} rides') }),
      lines: [s.hm ? t('{hm} m climbing', { hm: num(s.hm) }) : '', `${dmy(p.from)}–${dmy(p.to)}`].filter(Boolean),
      link: { label: t('Open the ride log'), href: '#/debrief/ride' },
    };
  }

  // the next and the last trip
  if (has(q, ['naechste tour', 'naechsten tour', 'next trip', 'next ride', 'geplant', 'planned', 'wann geht'])) {
    const x = nextTrip(data.trips, today);
    if (!x) return { kind: 'trip', title: t('No trip is planned.'), lines: [], link: { label: t('Plan a trip'), href: '#/assistent/plan' } };
    return { kind: 'trip', title: t('Your next trip: {trip}.', { trip: x.title }), lines: [tripLine(x)], link: { label: t('Open the trip'), tripId: x.id } };
  }
  if (has(q, ['letzte tour', 'letzten tour', 'last trip', 'last ride', 'zuletzt'])) {
    const x = lastTrip(data.trips, today);
    if (!x) return { kind: 'trip', title: t('No trip ridden yet.'), lines: [], link: null };
    return { kind: 'trip', title: t('Your last trip: {trip}.', { trip: x.title }), lines: [tripLine(x)], link: { label: t('Open the trip'), tripId: x.id } };
  }

  // weight and bag of one item
  if (has(q, WEIGHT)) {
    const i = itemFor(q, data.items);
    if (!i) return null;
    const bag = BAG[i.defaultBag];
    return {
      kind: 'item',
      title: i.weightG != null ? t('{item} weighs {g} g.', { item: nameOf(i), g: num(i.weightG) }) : t('{item} is not weighed yet.', { item: nameOf(i) }),
      lines: [bag ? t('Bag: {bag}', { bag: t(bag) }) : '', i.tempMin != null ? t('Warm down to {n} °C', { n: i.tempMin }) : ''].filter(Boolean),
      link: { label: t('Open in gear'), href: `#/gear?q=${encodeURIComponent(nameOf(i))}&item=${encodeURIComponent(i.id)}` },
    };
  }

  // learnings on a topic
  if (has(q, LEARN)) {
    const ws = words(q);
    const ls = (data.learnings ?? []).filter((l) => l && !l.archived && (l.rule || l.action));
    const hit = ws.length ? ls.filter((l) => ws.some((w) => fold(`${l.rule ?? ''} ${l.action ?? ''} ${l.topic ?? ''}`).includes(w))) : ls;
    if (!hit.length) return { kind: 'learn', title: t('No learnings on this yet.'), lines: [], link: { label: t('Open the learnings'), href: '#/debrief/learnings' } };
    return { kind: 'learn', title: tn(hit.length, '{n} learning fits.', '{n} learnings fit.'), lines: hit.slice(0, 5).map((l) => [l.rule, l.action].filter(Boolean).join(' · ')), link: { label: t('Open the learnings'), href: '#/debrief/learnings' } };
  }
  return null;
}

/* ---------- wear: chain, cassette, pads, tyres (Klick-Rundgang H25) ---------- */

/** The words for each wear part (folded); the first word that fits wins, «kettenblatt» before «kette». */
const PART_WORDS = [
  ['chainring', ['kettenblatt', 'chainring']],
  ['chain', ['kette', 'chain']],
  ['cassette', ['kassette', 'cassette', 'ritzel']],
  ['pads', ['belag', 'belaege', 'bremsbel', 'pads', 'brake pad']],
  ['rotor', ['bremsscheibe', 'rotor']],
  ['tyres', ['reifen', 'pneu', 'tyre', 'tire']],
  ['bb', ['tretlager', 'bottom bracket']],
  ['grips', ['griffe', 'grips']],
];
const WEAR_WORDS = ['verschleiss', 'abgenutzt', 'wear', 'worn'];
const CHANGE_WORDS = ['wechseln', 'ersetzen', 'tauschen', 'neue', 'neu', 'change', 'replace', 'swap', 'wann', 'when', 'how long', 'wie lange', 'noch', 'left', 'halten', 'hält', 'haelt', 'last'];
const KEYS_OF = { pads: ['padsF', 'padsR'], rotor: ['rotorF', 'rotorR'] };

/** The wear part keys a question is about: [] when it is not a wear question; null part = all parts. */
export function wearKeys(q) {
  const hit = PART_WORDS.find(([, ws]) => has(q, ws));
  // the change words as whole words: «Pneu» alone is no question about a change (it holds «neu»)
  if (hit && (hasWord(q, CHANGE_WORDS) || has(q, WEAR_WORDS) || has(q, DUE))) return KEYS_OF[hit[0]] ?? [hit[0]];
  if (has(q, WEAR_WORDS)) return ['*'];
  return [];
}

/**
 * The answer from the wear rows. wear: [{ bikeId, bikeName, rows (wearRows) }].
 * One line per bike and part; the title names the most urgent one.
 */
export function wearAnswer(keys, wear = []) {
  const all = keys.includes('*');
  const found = [];
  for (const b of wear) for (const r of b.rows ?? []) if (all ? r.state === 'due' || r.state === 'soon' : keys.includes(r.key)) found.push({ ...r, bikeId: b.bikeId, bikeName: b.bikeName });
  const href = (r) => `#/bikes?tab=care&view=wear&bike=${encodeURIComponent(r?.bikeId ?? '')}`;
  if (!found.length) {
    if (all) return { kind: 'wear', title: t('No part is worn yet.'), lines: [t('The app counts the km of each part from its start point.')], link: { label: t('Open wear'), href: '#/bikes?tab=care&view=wear' } };
    return { kind: 'wear', title: t('No km recorded for this part yet.'), lines: [t('Set a start point for the part (when it was mounted); then the app tells you when it is due.')], link: { label: t('Open wear'), href: href(wear[0]) } };
  }
  const rank = { due: 0, soon: 1, ok: 2, unknown: 3 };
  found.sort((a, b) => rank[a.state] - rank[b.state] || (a.left ?? 1e9) - (b.left ?? 1e9));
  const line = (r) => {
    const who = `${r.bikeName}: ${r.name}`;
    if (r.state === 'due' && r.why === 'measured') return t('{part}: replace now (measured value)', { part: who });
    if (r.state === 'due' && r.why === 'work') return t('{part}: work needed', { part: who });
    if (r.left == null) return t('{part}: no start point yet', { part: who });
    if (r.left <= 0) return t('{part}: due now, {km} km over', { part: who, km: num(-r.left) });
    return r.due ? t('{part}: {km} km left, about {date}', { part: who, km: num(r.left), date: dmy(r.due) }) : t('{part}: {km} km left', { part: who, km: num(r.left) });
  };
  const top = found[0];
  const title =
    top.state === 'due' ? t('Change now: {part} on {bike}.', { part: top.name, bike: top.bikeName })
    : top.left != null ? t('Next change: {part} on {bike}, in about {km} km.', { part: top.name, bike: top.bikeName, km: num(top.left) })
    : t('No km recorded for this part yet.');
  return { kind: 'wear', title, lines: found.slice(0, 6).map(line), link: { label: t('Open wear'), href: href(top) } };
}

/** Example questions for the page and the empty search (English keys for t()). */
export const EXAMPLES = ['Show me my most efficient Z2 rides', 'Compare my last four weeks', 'How many km this month?', 'How much did I meditate in the last month?', 'What is due on my bikes?', 'When do I change the chain?', 'What is still to pack?', 'When is my next trip?', 'How heavy is my tent?', 'How many nights did I sleep outdoors this year?', 'When was I last at the workshop?', 'On which weekday do I train most?', 'When did I last meditate?', 'Running this year against last year'];
