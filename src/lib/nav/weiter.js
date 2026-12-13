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
  pfad: ['#/trips/pfad', 'Tour path'],
  stopps: ['#/stopps', 'Stops nearby'],
  quiz: ['#/quiz', 'Quiz the evening before'],
  checks: ['#/me/checks', 'Checks per trip type'],
  album: ['#/me/album', 'Photo album'],
  rides: ['#/trips/rides', 'Weekly rides|tab'],
  training: ['#/flow/training', 'Training|tab'],
  milestones: ['#/flow/milestones', 'Milestones'],
  review: ['#/auswerten/woche', 'Week in review'],
  kurse: ['#/kurse', 'Kursblick'],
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
};

/** page address → the keys of T that come next (order: the most usual first). */
const NEXT = {
  '#/debrief/play-trip': ['trips', 'dreams'],
  '#/flow/challenges': ['milestones', 'training'],
  '#/flow/geschafft': ['review', 'training'],
  '#/inspiration': ['dreams', 'travel', 'trips'],
  '#/hoeren': ['meditation', 'trips'], // Hören (Noah 05.12.2026): calm episodes lead to the meditation, the topics to the trips
  '#/me/inspiration': ['dreams', 'travel', 'trips'],
  // Kursblick has its own tabs (Heute, Gold, Märkte …), so the way on leads out of it: to the small apps it lives in, and to Ich
  '#/kurse': ['apps', 'me'],
  '#/kurse/gold': ['apps', 'me'],
  '#/kurse/entscheidung': ['apps', 'me'],
  '#/kurse/maerkte': ['apps', 'me'],
  '#/kurse/portfolio': ['apps', 'me'],
  '#/kurse/wunschliste': ['apps', 'me'],
  '#/kurse/anlagen': ['apps', 'me'],
  '#/kurse/anlagen/depot': ['apps', 'me'],
  '#/kurse/anlagen/wunschliste': ['apps', 'me'],
  '#/kurse/anlagen/zahlen': ['kurse', 'apps'],
  '#/kurse/ideen': ['apps', 'me'],
  '#/kurse/quellen': ['apps', 'me'],
  '#/live': ['group', 'rides', 'trips'],
  '#/me/album': ['trips', 'rides'],
  '#/me/apps': ['kurse', 'handbook'],
  '#/me/checks': ['trips', 'quiz'],
  '#/me/handbook': ['apps', 'logbuch'],
  '#/me/ki-projekte': ['apps', 'handbook'],
  '#/me/logbuch': ['handbook', 'apps'],
  '#/me/offers': ['trips', 'pros'],
  '#/me/pros': ['trips', 'checks'],
  // Ich aufräumen (Noah 24.11.2026): the three reminder pages lead to each other, they share one row in Ich
  '#/me/push': ['reminders', 'hinweise', 'handbook'],
  '#/me/hinweise': ['reminders', 'push'],
  '#/me/reminders': ['hinweise'], // «Reminders on the phone» is the page's own row (data-push-link), no second link
  '#/me/tennis': ['trips', 'me'],
  '#/quiz': ['checks', 'trips'],
  '#/stopps': ['weg', 'fuel', 'trips'],
  '#/travel': ['inspiration', 'dreams', 'trips'],
  '#/trips/compare': ['rides', 'weg', 'trips'],
  '#/trips/fuel': ['weg', 'stopps', 'trips'],
  '#/trips/pfad': ['weg', 'stopps', 'trips'],
  '#/trips/weg': ['pfad', 'fuel', 'stopps'],
  // «Hilfe und Inhalt zuerst» (Noah 01.12.2026 «1-5a», Paket 2, F6): every page has a way on (tests/e2e/hilfe-waechter.spec.js)
  '#/debrief/paesse': ['sammlung', 'tourenpass', 'trips'],
  '#/debrief/sammlung': ['paesse', 'tourenpass', 'trips'],
  '#/flow/review/obs': ['review', 'training'],
  '#/flow/review/alle': ['review', 'training'],
  '#/kurse/bestand': ['kurse', 'apps'],
  '#/me/news': ['handbook', 'logbuch'],
  '#/me/phone': ['push', 'me'],
  '#/me/ruhig/teilen': ['ruhig', 'me'],
  // Velos am Computer (03.12.2026, Paket 4): diese drei Unterseiten haben im Inhalt keine Reiter; der Weg weiter führt zu den Velos und zur Pflege
  '#/bikes?tab=compare&view=enter': ['velos', 'pflege'],
  '#/bikes?tab=rig&view=bags': ['velos', 'pflege'],
  '#/bikes?tab=rig&view=log': ['velos', 'pflege'],
};

/** The way on for an address: [{ href, label (the English key for t) }], at most three; [] where the page has enough ways. */
export function weiterOf(hash = '') {
  const [path, query = ''] = String(hash).split('?');
  const p = path.replace(/\/$/, '');
  // a few pages are one view of a shared page (#/bikes?tab=rig&view=bags): their key keeps `tab` and `view`
  const sp = new URLSearchParams(query);
  const tv = ['tab', 'view'].filter((k) => sp.get(k)).map((k) => `${k}=${sp.get(k)}`).join('&');
  const key = tv && NEXT[`${p}?${tv}`] ? `${p}?${tv}` : p;
  return (NEXT[key] ?? []).map((k) => ({ href: T[k][0], label: T[k][1] })).filter((x) => x.href !== key).slice(0, 3);
}

/** For the guard test. */
export const WEITER_ADDRESSES = [...new Set([...Object.keys(NEXT), ...Object.values(T).map((x) => x[0])])];
export const WEITER_LABELS = [...new Set(Object.values(T).map((x) => x[1]))];
