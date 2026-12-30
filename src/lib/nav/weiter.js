/**
 * «Weiter zu …» (thread «Navigation ohne Sackgassen», Noah 23.11.2026 «ja», Punkt 3): a page whose only link led back to
 * its place gets a quiet line at its end with the way on. Short on purpose: up to three next steps, written by hand, each
 * a page that usually comes next. A page that already has many ways on (a tab, a hub) is not in this list.
 * The guard test tests/weiter.test.js checks that every address is a real page and every name has a German text.
 */
const T = {
  trips: ['#/trips', 'Trips|place'],
  dreams: ['#/trips/dreams', 'Dreams|tab'],
  inspiration: ['#/inspiration', 'Inspiration'],
  travel: ['#/travel', 'Travel links'],
  live: ['#/live', 'Live map'],
  group: ['#/gruppenfahrt', 'Group ride'],
  compare: ['#/trips/compare', 'Trips side by side'],
  fuel: ['#/trips/fuel', 'Food and water'],
  weg: ['#/trips/weg', 'Way to the goal'],
  stopps: ['#/stopps', 'Stops nearby'],
  quiz: ['#/quiz', 'Quiz the evening before'],
  checks: ['#/me/checks', 'Checks per trip type'],
  album: ['#/me/album', 'Photo album'],
  rides: ['#/trips/rides', 'Strava rides|tab'],
  training: ['#/flow/training', 'Training|tab'],
  milestones: ['#/flow/milestones', 'Milestones'],
  review: ['#/auswerten/woche', 'Week in review'],
  kurse: ['#/kurse', 'Kursblick'],
  money: ['#/me/tools/money', 'Currencies'],
  apps: ['#/me/apps', 'Small apps'],
  me: ['#/me', 'Me|place'],
  handbook: ['#/me/handbook', 'Handbook'],
  logbuch: ['#/me/logbuch', 'Improvement log'],
  push: ['#/me/push', 'Reminders on the phone'],
  reminders: ['#/me/reminders', 'Reminders'],
  hinweise: ['#/me/hinweise', 'Alerts and news'],
  pros: ['#/me/pros', 'Bike mechanic and guide'],
  ki: ['#/me/ki-projekte', 'My AI projects'],
  paesse: ['#/debrief/paesse', 'Passes'],
  sammlung: ['#/debrief/sammlung', 'Collection wall'],
  tourenpass: ['#/debrief/tourenpass', 'Tour pass'],
  ruhig: ['#/me/ruhig', 'Calm and personal'],
  news: ['#/me/news', 'What is new'],
  meditation: ['#/flow/act/meditation', 'Meditation'],
  velos: ['#/bikes', 'Bikes|place'],
  pflege: ['#/bikes?tab=care', 'Care|tab'],
  // Navigationstest 13.12.2026 (Noah «1a 2b 3a 4a 5a»): the ways on for the pages that had none (tests/e2e/sackgassen-waechter.spec.js)
  tools: ['#/me/tools', 'Toolbox'],
  setup: ['#/bikes?tab=rig', 'My setup|tab'],
  gear: ['#/gear', 'Gear|place'],
  blocks: ['#/blocks', 'Blocks|tab'],
  wardrobe: ['#/wardrobe', 'Clothes|tab'],
  kochen: ['#/me/alltag/kochen', 'Cooking'],
  einkauf: ['#/me/alltag/einkauf', 'Shopping list'],
  alltag: ['#/me/alltag', 'Everyday|tab'],
  frei: ['#/me/frei', 'Free time|tab'],
  impulse: ['#/flow/impulse', 'Impulses'],
  wochenplan: ['#/flow/wochenplan', 'Weekly plan'],
  woche: ['#/week', 'This week|tab'],
  abhaken: ['#/flow', 'Tick off today'],
  sportjahr: ['#/auswerten/sportjahr', 'Sports year'],
  verlauf: ['#/auswerten/verlauf', 'Course|tab'],
  fragen: ['#/auswerten/fragen', 'Questions|tab'],
  wohl: ['#/me/wohl', 'Good for me|tab'],
  ideen: ['#/me/ideen', 'Ideas'],
  inbox: ['#/inbox', 'Inbox|tab'],
  notes: ['#/notes', 'Notes|tab'],
  agenda: ['#/me/agenda', 'Appointments|tab'],
  timer: ['#/timer', 'Timer'],
  docs: ['#/me/docs', 'Documents'],
  data: ['#/me/data', 'Data and backup'],
  lists: ['#/me/lists', 'Lists and types'],
  tennis: ['#/me/tennis', 'Tennis'],
  pay: ['#/me/pay', 'Payments'],
  vorschlaege: ['#/trips/vorschlaege', 'Tour suggestions'],
  skivorschlaege: ['#/trips/vorschlaege/ski', 'Tour suggestions'], // Klicktest B6: the ski side has its own address
  quick: ['#/quick', 'Quick Links|place'],
  ski: ['#/ski', 'Ski tours'],
  skistart: ['#/ski/start', 'Start check'],
};

/**
 * Navigationstest 13.12.2026: whole families of pages without a way on (a tool, a recipe, a training plan, a page of Ruhig und
 * persönlich …) share their way on: the first prefix that fits gives it, after NEXT. The family's own page is never matched
 * (a prefix ends with «/» or the page has a query), so a hub keeps its own list.
 */
const PREFIX = [
  ['#/me/tools/gears', ['setup', 'tools']],
  ['#/me/tools/sitpos', ['setup', 'tools']],
  ['#/me/tools/level', ['setup', 'tools']],
  ['#/me/tools/labels', ['gear', 'tools']],
  ['#/me/tools/barcode', ['gear', 'tools']],
  ['#/me/tools/packphoto', ['blocks', 'tools']],
  ['#/me/tools/', ['tools', 'trips']],
  ['#/me/alltag/kochen/', ['kochen', 'einkauf']],
  ['#/me/alltag/abos', ['alltag', 'reminders']],
  ['#/me/alltag/menschen', ['alltag', 'reminders']],
  ['#/me/frei/sammlung/', ['frei', 'album']],
  ['#/me/frei/', ['frei', 'impulse']],
  ['#/flow/plans/', ['wochenplan', 'training']],
  ['#/flow/sport/', ['sportjahr', 'training']],
  ['#/flow/bags', ['training', 'abhaken']],
  ['#/flow/ideen', ['ideen', 'training']],
  ['#/auswerten/sportjahr/', ['sportjahr', 'verlauf']],
  ['#/me/weight', ['verlauf', 'fragen']],
  ['#/me/wohl', ['fragen', 'verlauf']],
  ['#/gelernt', ['verlauf', 'fragen']],
  ['#/jahr', ['sportjahr', 'trips']],
  ['#/gear/', ['gear', 'blocks']],
  ['#/gear?view=wish', ['gear', 'blocks']],
  ['#/favorites', ['gear', 'blocks', 'quick']],
  ['#/wardrobe/', ['wardrobe', 'gear']],
  ['#/blocks/', ['blocks', 'trips']],
  ['#/me/agenda', ['woche', 'inbox']],
  ['#/week/away', ['woche', 'wochenplan']],
  ['#/inbox/vorgaenge', ['inbox', 'notes']],
  ['#/notes/zusammenhang', ['notes', 'inbox']],
  ['#/routine', ['abhaken', 'woche']],
  ['#/me/trash', ['data', 'me']],
  ['#/me/docs/', ['docs', 'me']],
  ['#/timer/', ['timer', 'meditation']],
  ['#/me/offers/', ['tennis', 'pay']],
  ['#/me/tennis/', ['tennis', 'pay']],
  ['#/me/pay/', ['pay', 'tennis']],
  ['#/me/shop/', ['pay', 'me']],
  ['#/kurse/titel', ['kurse', 'me']],
  ['#/trips/vorschlaege/sk-', ['skivorschlaege', 'ski']], // a ski route: the way on is the ski list, not the bike page
  ['#/trips/vorschlaege/', ['vorschlaege', 'trips']],
  ['#/bikes?tab=shop', ['pflege', 'velos']],
  ['#/bikes?tab=garmin', ['velos', 'pflege']],
  ['#/bikes?tab=rig', ['velos', 'blocks']],
  ['#/bikes?tab=compare', ['velos', 'pflege']],
  ['#/me/lists?domains', ['lists', 'me']],
];

/** page address → the keys of T that come next (order: the most usual first). */
const NEXT = {
  // Navigationstest 13.12.2026 (Sackgassen-Wächter): pages that ended without a next step
  '#/assistent/gemini': ['notes', 'inbox'],
  '#/auswerten/analyse': ['verlauf', 'fragen'],
  '#/flow/week': ['wochenplan', 'woche'],
  '#/heatmap': ['sportjahr', 'trips'],
  '#/me/freunde': ['group', 'me'],
  '#/me/links': ['quick', 'apps'],
  '#/mountain/scales': ['trips'], // a Touren page: a second name would stand above the title as «Hängt zusammen mit» (Kopf-Wächter HOEHE); Touren is in the path, so the line stays at the end
  '#/ride/abfahrt': ['live', 'trips'],
  // Sackgassen-Wächter 13.12.2026: both pages are long once their data is there and ended with the back link at the top only
  '#/ski/check': ['trips'], // a Touren page: a second name would stand above the title as «Hängt zusammen mit» (Kopf-Wächter HOEHE); Touren is in the path, so the line stays at the end
  '#/ski/start': ['ski', 'trips'],
  '#/ski/care': ['skivorschlaege'], // Saison-Pflege: after the phase header pill (F8, Impeccable-Test Skitouren) the page is longer than 1.5 screens and ended with the back link at the top only
  '#/flow/sports': ['sportjahr', 'training'], // Meine Aktivitäten: the page is long once the data is there and ended without a next step (Sackgassen-Wächter, main 13.12.)
  '#/tagebuch': ['notes', 'album'],
  '#/wardrobe': ['gear', 'blocks'],
  '#/debrief/play-trip': ['trips', 'dreams'],
  '#/flow/challenges': ['milestones', 'training'],
  '#/flow/geschafft': ['review', 'training'],
  '#/inspiration': ['dreams', 'travel', 'trips'],
  '#/hoeren': ['meditation', 'trips'], // Hören (Noah 05.12.2026): calm episodes lead to the meditation, the topics to the trips
  '#/me/inspiration': ['dreams', 'travel', 'trips'],
  // Kursblick has its own tabs (Heute, Gold, Märkte …), so the way on leads out of it: to the currencies (the same prices for a trip
  // abroad) and to Ich (Kursblick aufräumen, Noah «1a» 19.12.2026: «App-Symbole» was no way on)
  '#/kurse': ['money', 'me'],
  '#/kurse/gold': ['money', 'me'],
  '#/kurse/entscheidung': ['money', 'me'],
  '#/kurse/maerkte': ['money', 'me'],
  '#/kurse/portfolio': ['money', 'me'],
  '#/kurse/wunschliste': ['money', 'me'],
  '#/kurse/anlagen': ['money', 'me'],
  '#/kurse/anlagen/depot': ['money', 'me'],
  '#/kurse/anlagen/wunschliste': ['money', 'me'],
  '#/kurse/anlagen/zahlen': ['kurse', 'apps'],
  '#/kurse/quellen': ['money', 'me'],
  '#/live': ['group', 'rides', 'trips'],
  '#/me/album': ['trips', 'rides'],
  '#/me/apps': ['kurse', 'handbook'],
  '#/me/checks': ['trips', 'quiz'],
  '#/me/handbook': ['apps', 'logbuch'],
  '#/me/ki-projekte': ['apps', 'handbook'],
  '#/me/logbuch': ['handbook', 'apps'],
  '#/me/offers': ['trips', 'pros'],
  '#/me/pros': ['trips', 'checks'],
  // Ich aufräumen (Noah 24.11.2026), seit 13.12.2026 (Navigationstest, Vorschlag 6): die vier Erinnerungs-Seiten führen über den Reiter ineinander
  // (ErinnerungenReiter.svelte); der Weg weiter zeigt, was daran anschliesst
  '#/me/push': ['ruhig', 'handbook'],
  '#/me/hinweise': ['trips'],
  '#/me/reminders': ['woche'],
  '#/me/tennis': ['trips', 'me'],
  '#/quiz': ['checks', 'trips'],
  '#/stopps': ['weg', 'fuel', 'trips'],
  '#/travel': ['inspiration', 'dreams', 'trips'],
  '#/trips/compare': ['rides', 'weg', 'trips'],
  '#/trips/fuel': ['weg', 'stopps', 'trips'],
  '#/trips/weg': ['fuel', 'stopps', 'trips'],
  // «Hilfe und Inhalt zuerst» (Noah 01.12.2026 «1-5a», Paket 2, F6): every page has a way on (tests/e2e/hilfe-waechter.spec.js)
  '#/debrief/paesse': ['sammlung', 'tourenpass', 'trips'],
  '#/debrief/sammlung': ['paesse', 'tourenpass', 'trips'],
  '#/flow/review/obs': ['review', 'training'],
  '#/flow/review/alle': ['review', 'training'],
  '#/kurse/bestand': ['kurse', 'apps'],
  '#/me/news': ['handbook', 'logbuch'],
  '#/me/phone': ['push', 'me'],
  '#/me/ruhig': ['push', 'me'], // the one page with ten rows has no link of its own; the reminder budget in its first row is the reminders' neighbour
  // Velos am Computer (03.12.2026, Paket 4): diese drei Unterseiten haben im Inhalt keine Reiter; der Weg weiter führt zu den Velos und zur Pflege
  '#/bikes?tab=compare&view=enter': ['velos', 'pflege'],
  '#/bikes?tab=rig&view=bags': ['velos', 'pflege'],
  '#/bikes?tab=rig&view=log': ['velos', 'pflege'],
};

/** The way on for an address: [{ href, label (the English key for t) }], at most three; [] where the page has enough ways. */
export function weiterOf(hash = '') {
  const [path, query = ''] = String(hash).split('?');
  // the old sub-addresses of Ruhig und persönlich open the ONE page (Navigationstest 13.12.2026, Vorschlag 5): they share its way on
  const p = path.replace(/\/$/, '').replace(/^#\/me\/ruhig\/[a-z]+$/, '#/me/ruhig');
  // a few pages are one view of a shared page (#/bikes?tab=rig&view=bags): their key keeps `tab` and `view`
  const sp = new URLSearchParams(query);
  const tv = ['tab', 'view'].filter((k) => sp.get(k)).map((k) => `${k}=${sp.get(k)}`).join('&');
  const key = tv && NEXT[`${p}?${tv}`] ? `${p}?${tv}` : p;
  const q = query ? `${p}?${query}` : p;
  // the page itself never stands in its own list (#/bikes?tab=shop may name #/bikes)
  const self = tv ? `${p}?${tv}` : p;
  const fam = NEXT[key] ? null : PREFIX.find(([pre]) => (pre.includes('?') ? q.startsWith(pre) : p.startsWith(pre) && (pre.endsWith('/') || pre.endsWith('-') ? p.length > pre.length : p === pre || p.startsWith(pre + '/'))));
  return (NEXT[key] ?? fam?.[1] ?? []).map((k) => ({ href: T[k][0], label: T[k][1] })).filter((x) => x.href !== self).slice(0, 3);
}

/** For the guard test. */
export const WEITER_ADDRESSES = [...new Set([...Object.keys(NEXT), ...Object.values(T).map((x) => x[0])])];
/** The families of PREFIX, for the guard test: every key of T they name exists. */
export const WEITER_FAMILIES = PREFIX.map(([pre, keys]) => ({ pre, keys, ok: keys.every((k) => T[k]) }));
export const WEITER_LABELS = [...new Set(Object.values(T).map((x) => x[1]))];
