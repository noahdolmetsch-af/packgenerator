/**
 * SK «Seiten-Kacheln»: the tiles of each page (SK1–SK5, SK8 «Dazunehmen», SKX4) and their live hints
 * from data the app already has. Labels are English keys for t(). A tile goes to a page of the app
 * (href), opens an outside site in a new tab (url, with the «opens elsewhere» sign), runs one action
 * (run) or scrolls to a part of the same page (spot). extra: only after «Dazunehmen».
 */
import { t, tn, num } from '../i18n.svelte.js';
import { BIKEPACKING_URL, STRAVA_URL, GOTCOURTS_URL, meteoUrl, schweizMobilUrl } from './links.js';
import { toDebrief, nextTrip } from '../debrief.js';
import { homeTrips } from '../home/heute.js';
import { listTrips } from '../touren/aufraeumen.js';
import { favouriteCounts } from '../gear.js';
import { bikeCare } from '../readiness.js';
import { withVisits } from '../workshop.js';
import { sortBikes } from '../bikes.js';
import { activeBikes } from '../bikeretire.js';
import { checkOf } from '../flowcheck.js';
import { isMedAct } from '../flow/hobby/medstart.js';
import { daysBetween } from './tiles.js';
import { withStravaRides, waitsInStrava } from '../kmbook.js';
import { monthKm } from '../home/bausteine.js';

const T = {
  velocare: { id: 'velocare', label: 'Bike care', icon: 'wrench', href: '#/bikes?tab=care' },
  flow: { id: 'flow', label: 'In the flow', icon: 'flow', href: '#/flow' },
  bp: { id: 'bp', label: 'bikepacking.com', icon: 'map', url: BIKEPACKING_URL, link: 'bp' },
  analyses: { id: 'analyses', label: 'More analyses', icon: 'chart', href: '#/debrief' },
  nexttrip: { id: 'nexttrip', label: 'Plan the next trip', icon: 'route', run: 'newtrip', href: '#/pack' },
  weather: { id: 'weather', label: 'Weather and getting there', icon: 'cloudsun', url: 'meteo', link: 'x3m' },
  lighter: { id: 'lighter', label: 'Lighter gear', icon: 'feather', href: '#/gear?view=never' },
  learnings: { id: 'learnings', label: 'Learnings', icon: 'bulb', href: '#/debrief/learnings' },
  logbook: { id: 'logbook', label: 'Tour book', icon: 'book', href: '#/debrief/logbook' },
  compare: { id: 'compare', label: 'Compare trips', icon: 'columns', href: '#/debrief/compare' },
  x12: { id: 'x12', label: 'SchweizMobil', icon: 'signpost', url: 'schweizmobil', link: 'x12' },
  tpl: { id: 'tpl', label: 'Adjust a template', icon: 'file', href: '#/pack/templates' },
  pace: { id: 'pace', label: 'Pace', icon: 'counter', href: '#/debrief/pace' },
  past: { id: 'past', label: 'Past trips', icon: 'calendar', href: '#/pack/past' },
  packnext: { id: 'packnext', label: 'Pack the next trip', icon: 'bag', href: '#/pack' },
  pack: { id: 'pack', label: 'Pack|tile', icon: 'bag', href: '#/pack' },
  stravacheck: { id: 'stravacheck', label: 'Check Strava rides', icon: 'flow', href: '#/bikes?tab=care&view=strava-check' },
  workshop: { id: 'workshop', label: 'Workshop|tile', icon: 'wrench', href: '#/bikes?tab=shop' },
  bikecompare: { id: 'bikecompare', label: 'Compare bikes', icon: 'columns', href: '#/bikes?tab=compare&view=all' },
  kmbook: { id: 'kmbook', label: 'Ride ledger', icon: 'counter', href: '#/debrief/ride' },
  tomorrow: { id: 'tomorrow', label: 'Weather for tomorrow', icon: 'cloudsun', url: 'meteo', link: 'x3m' },
  blocks: { id: 'blocks', label: 'Building blocks', icon: 'blocks', href: '#/blocks' },
  templates: { id: 'templates', label: 'Templates', icon: 'file', href: '#/pack/templates' },
  weight: { id: 'weight', label: 'Save weight', icon: 'scale', href: '#/gear?view=never' },
  wardrobe: { id: 'wardrobe', label: 'Wardrobe', icon: 'shirt', href: '#/wardrobe' },
  favs: { id: 'favs', label: 'Proven things', icon: 'star', href: '#/favorites' },
  wish: { id: 'wish', label: 'Wishlist', icon: 'heart', href: '#/gear?view=wish' },
  unweighed: { id: 'unweighed', label: 'Weigh|tile', icon: 'scale', href: '#/gear?view=unweighed' },
  med: { id: 'med', label: 'Meditation', icon: 'lotus', href: '#/flow' },
  x4s: { id: 'x4s', label: 'Strava', icon: 'flow', url: STRAVA_URL, link: 'x4s' },
  goals: { id: 'goals', label: 'Activities|tile', icon: 'target', href: '#/flow/goals' },
  x4g: { id: 'x4g', label: 'GotCourts', icon: 'calendarcheck', url: GOTCOURTS_URL, link: 'x4g' },
  ms: { id: 'ms', label: 'Milestones', icon: 'star', href: '#/flow/milestones' },
  lookback: { id: 'lookback', label: 'Rides|trips', icon: 'chart', href: '#/debrief' },
  daycheck: { id: 'daycheck', label: 'Your questions', icon: 'check', spot: 'chk-h' }, // WG: the daily check is «Wi gaht's?» now
  // 0.136.0 (Noah 15.10.2026 «1 weiter auf andere geeignete seite integrieren»): the places of the old «Weiter» row
  rest: { id: 'rest', label: 'Recovery|page', icon: 'moon', href: '#/flow/rest' },
  week: { id: 'week', label: 'Week', icon: 'calendar', href: '#/flow/week' },
  trophies: { id: 'trophies', label: 'Trophy showcase', icon: 'trophy', href: '#/flow/trophies' },
  travel: { id: 'travel', label: 'Travel links', icon: 'link', href: '#/travel' },
  hepa: { id: 'hepa', label: 'Exercise recommended', icon: 'heart', url: 'https://www.hepa.ch/' },
};
const ex = (d) => ({ ...d, extra: true });

/** The pages with a tile row and their tiles, in the order of the mockups (SK1–SK5, SKX4). */
export const SK_PAGES = {
  past: [T.velocare, T.flow, T.bp, T.analyses, T.nexttrip, T.weather, T.lighter, ex(T.learnings), ex(T.logbook), ex(T.compare), ex(T.x12), ex(T.travel)],
  // Impeccable Runde 2 (18.10.2026, Rückblick 1, ★ a): Logbook, Pace, Learnings and Past trips are a section or a row
  // of the debrief already; as tiles only after «Add a tile»
  debrief: [T.tpl, T.packnext, ex(T.logbook), ex(T.pace), ex(T.learnings), ex(T.past), ex(T.compare), ex(T.flow), ex(T.velocare), ex(T.bp), ex(T.trophies), ex(T.ms)],
  // Velos aufräumen (Noah 23.11.2026): Workshop and Bike care are the tab «Pflege» (with its chip «Werkstatt») and «Compare bikes» is a row of the
  // page: no tiles for them any more (before: only after «Add a tile»); their addresses stay
  bikes: [T.pack, T.stravacheck, T.kmbook, T.tomorrow, ex(T.bp), ex(T.x12)],
  // Impeccable (18.10.2026): Building blocks, Clothes and Shopping are the tabs above; their tiles only after «Dazunehmen»
  // Material aufräumen (23.11.2026): «Save weight» and «Favourites» are in «View» already, they stay to add
  gear: [T.templates, T.pack, ex(T.weight), ex(T.favs), ex(T.unweighed), ex(T.lighter), ex(T.blocks), ex(T.wardrobe), ex(T.wish)],
  flow: [T.med, T.x4s, T.goals, T.kmbook, T.x4g, T.ms, T.lookback, T.daycheck, ex(T.rest), ex(T.week), ex(T.trophies), ex(T.hepa)],
};
/** The page names in the sheet's subtitle. */
export const SK_PAGE_NAME = { past: 'Past trips', debrief: 'Rides|trips', bikes: 'Bikes', gear: 'Gear|place', flow: 'Analysis|place', trips: 'Trips|place' };

// SN4i: the content tiles of Touren › Übersicht live in tiles.js (no imports: the browser tests read them)
export { SK_BIG } from './tiles.js';

/** The tables a page's hints read (only those are loaded). */
export const SK_NEEDS = {
  past: ['trips', 'debriefs', 'bikes', 'maintenance', 'visits', 'flowLog', 'learnings', 'events'],
  debrief: ['trips', 'debriefs', 'learnings', 'settings', 'bikes', 'maintenance', 'visits', 'events'],
  bikes: ['trips', 'bikes', 'visits', 'kmBook', 'maintenance', 'rides'],
  gear: ['items', 'trips', 'settings'],
  flow: ['flowActs', 'flowLog', 'flowChecks', 'kmBook', 'trips', 'debriefs', 'rides'],
};

/** An outside tile's address (a few depend on the language). */
export const tileUrl = (d, lang) => (d.url === 'meteo' ? meteoUrl(lang) : d.url === 'schweizmobil' ? schweizMobilUrl(lang) : d.url);


/**
 * The live hint of every tile on a page: { id: { text } } or { id: { quiet } } when the tile has
 * nothing to say now (it steps aside with a quiet line, SK7). data: the tables of SK_NEEDS.
 */
/** 0.161.0 (Bugfixes 0.132.2 B1): «18 trips · 30 older entries», the same words on the tile and in the Rückblick. */
export const logbookLine = (trips, older) => [tn(trips, '{n} trip', '{n} trips'), older ? tn(older, '{n} older entry', '{n} older entries') : ''].filter(Boolean).join(' · ');

export function hintsFor(page, data = {}, today) {
  const h = {};
  const trips = homeTrips(data.trips ?? []);
  const debriefs = data.debriefs ?? [];
  const learnings = data.learnings ?? [];
  const bikes = sortBikes(activeBikes(data.bikes ?? []));
  const settings = Object.fromEntries((data.settings ?? []).map((r) => [r.key, r.value]));
  // «Touren neu ordnen» (Zahlen-Abgleich 20.12.2026): the counts use the same trips as the Rückblick and Touren (listTrips: no made-up examples once there is a real trip)
  const counted = listTrips(data.trips ?? []);
  const done = counted.filter((x) => x.startDate && x.startDate <= today);
  // toDebrief: only trips packed in the app want a debrief; the words say so (the Rückblick pill counts every completed row)
  const open = toDebrief(counted, debriefs, today, data.rides ?? []);
  const next = nextTrip(trips, today);
  const nextLine = next ? (() => {
    const n = daysBetween(today, next.startDate);
    const when = n <= 0 ? t('today|when') : n === 1 ? t('tomorrow|when') : t('in {n} days', { n });
    const entries = next.entries ?? [];
    const packed = entries.filter((e) => e.packed).length;
    return [next.title, when, entries.length ? t('{a} of {b}', { a: packed, b: entries.length }) : ''].filter(Boolean).join(' · ');
  })() : '';

  // the care of all bikes: how many have something due
  if (data.bikes) {
    const due = bikes.filter((b) => bikeCare(withVisits(b, data.visits ?? []), { tasks: data.maintenance ?? [], visits: data.visits ?? [], today })?.status === 'due').length;
    h.velocare = due ? { text: tn(due, '{n} bike with something due', '{n} bikes with something due') } : { quiet: bikes.length ? t('nothing due') : t('no bikes yet') };
  }
  if (data.flowLog && page !== 'flow') {
    const n = data.flowLog.filter((x) => x.day === today).length;
    h.flow = { text: n ? tn(n, 'Today {n} tick', 'Today {n} ticks') : t('Nothing ticked today yet') };
  }
  h.bp = { text: t('Routes for your next trip') };
  h.analyses = { text: t('Pace, comparison, logbook') };
  h.nexttrip = { text: trips.length ? t('From your last trip') : t('A new trip') };
  h.weather = { text: t('MeteoSwiss forecast map') };
  h.tomorrow = { text: t('MeteoSwiss forecast map') };
  h.lighter = { text: t('Never used and unweighed') };
  h.weight = { text: t('Never used and unweighed') };
  h.learnings = { text: tn(learnings.length, '{n} learning', '{n} learnings') };
  // 0.161.0 B1: the logbook holds the trips that happened and the older entries (db.events), as its row in the Rückblick
  h.logbook = { text: logbookLine(done.filter((x) => !x.skipped).length, (data.events ?? []).length) };
  h.compare = { text: done.length >= 2 ? t('{n} trips side by side', { n: done.length }) : t('From two trips on') };
  h.x12 = { text: t('Official cycling routes of Switzerland') };
  const tpls = settings.templates ?? [];
  h.tpl = { text: Array.isArray(tpls) && tpls.length ? tn(tpls.length, '{n} template', '{n} templates') : t('Make one from a trip') };
  h.templates = h.tpl;
  h.pace = { text: t('Your speed in motion') };
  h.past = { text: [`${tn(done.length, '{n} trip', '{n} trips')} ${t('in all years')}`, open.length ? t('{n} packed without a debrief', { n: open.length }) : ''].filter(Boolean).join(' · ') };
  h.packnext = next ? { text: nextLine } : { quiet: t('no trip planned') };
  h.pack = next ? { text: nextLine } : { quiet: t('no trip planned') };
  if (data.kmBook) {
    // Paket 3 (bug from the 0.136.0 pictures): the same km as «Velo in diesem Monat» on Aktiv: uploaded rides plus
    // counted Strava rides and the Strava rides of «Training» (data.acts, bikeActs), not the ledger alone
    const { km } = monthKm(withStravaRides(data.rides ?? [], data.kmBook, data.acts ?? []), today);
    // Klicktest 21.12.2026 (A2): rides that wait in «Zum Prüfen» are named, not left out quietly (they are in the 181 km of Analyse)
    const monthFrom = `${String(today).slice(0, 7)}-01`;
    const waitKm = Math.round(data.kmBook.filter((e) => waitsInStrava(e) && e.kind === 'ride' && e.date >= monthFrom && e.date <= today).reduce((a, e) => a + (Number(e.km) || 0), 0));
    h.kmbook = { text: km ? [t('This month {km} km', { km: num(km) }), waitKm > 0 ? t('{km} km more wait to be checked', { km: num(waitKm) }) : ''].filter(Boolean).join(' · ') : waitKm > 0 ? t('{km} km wait to be checked', { km: num(waitKm) }) : t('No ride this month yet') };
    const check = data.kmBook.filter((e) => e.state === 'open').length;
    h.stravacheck = check ? { text: tn(check, '{n} ride to check', '{n} rides to check') } : { quiet: t('nothing to check') };
  }
  if (data.visits) {
    const ahead = (data.visits ?? []).filter((v) => v.date && v.date >= today).sort((a, b) => a.date.localeCompare(b.date))[0];
    const bike = ahead ? bikes.find((b) => b.id === ahead.bikeId) : null;
    h.workshop = { text: ahead ? [bike?.name, t('booked for {date}', { date: ahead.date.slice(8, 10) + '.' + ahead.date.slice(5, 7) + '.' })].filter(Boolean).join(': ') : t('Visits and receipts') };
  }
  h.bikecompare = { text: bikes.length >= 2 ? t('{n} bikes side by side', { n: bikes.length }) : t('From two bikes on') };
  if (data.items) {
    const own = data.items.filter((i) => i.ownership === 'owned' && !i.gone);
    // 0.161.0 B1 (Noah 3a): your own favourites (owned or unclear), as the Favoriten page
    const favs = favouriteCounts(data.items).inventory;
    const wishes = data.items.filter((i) => i.ownership === 'wishlist' || i.ownership === 'to-buy').length;
    const unweighed = own.filter((i) => i.weightG == null).length;
    h.favs = { text: favs ? tn(favs, '{n} favourite', '{n} favourites') : t('Mark your best things with ☆') };
    h.wish = { text: wishes ? tn(wishes, '{n} wish', '{n} wishes') : t('Nothing on it yet') };
    h.unweighed = unweighed ? { text: t('{n} without weight', { n: unweighed }) } : { quiet: t('everything weighed') };
  }
  h.blocks = { text: t('Your sets of things') };
  h.wardrobe = { text: t('Layers and zones') };
  if (data.flowActs) {
    const med = data.flowActs.find(isMedAct);
    if (!med) h.med = { quiet: t('no meditation yet') };
    else {
      const last = (data.flowLog ?? []).filter((x) => x.actId === med.id).map((x) => x.day).sort().at(-1);
      h.med = { text: !last ? t('Start or tick off') : last === today ? t('Done today') : t('Last: {date}', { date: `${last.slice(8, 10)}.${last.slice(5, 7)}.` }), href: `#/flow/act/${encodeURIComponent(med.id)}` };
    }
    const n = data.flowActs.filter((a) => !a.archived).length;
    h.goals = { text: t('{n} to tick off', { n }) }; // not «20 activities»: those are the things to tick off, not the recorded ones (Impeccable Auswerten 01.01.2027, F10)
  }
  if (data.flowChecks) {
    const c = data.flowChecks.find((x) => x.day === today);
    // WG: answered in «Wi gaht's?» (sleep, energy and mood come into the day's check)
    const k = c ? checkOf(c, today) : null;
    h.daycheck = k && (k.sleep != null || k.energy != null || k.mood != null) ? { quiet: t('done today') } : { text: t('Still open today') };
  }
  h.x4s = { text: t('Your latest activity') };
  h.x4g = { text: t('Book a tennis court') };
  h.ms = { text: t('Your stars and the next one') };
  h.rest = { text: t('Sauna, walk, early to bed') };
  h.week = { text: t('Fixed dates and suggestions') };
  h.trophies = { text: t('All your stars') };
  h.hepa = { text: t('How much exercise per week?') };
  h.lookback = { text: open.length ? t('{n} packed without a debrief', { n: open.length }) : `${tn(done.length, '{n} trip', '{n} trips')} ${t('in all years')}` };
  return h;
}
