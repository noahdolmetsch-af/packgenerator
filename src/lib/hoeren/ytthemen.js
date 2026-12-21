/**
 * «Video-Vorschläge» where the need arises (Noah 20.12.2026 «3a»: in the Videos tab, at the tour and at the bike care): the search word
 * for YouTube from what the app knows. Only general words go out (the kind of tour, the part that is due), never a name, a place or a date.
 * Pure, tested in tests/hoeren-youtube-orte.test.js; the part is YtVorschlag.svelte, the search yt-api.js.
 */

/** The kind of tour (domain key, tour.js) → { term, name } (name in English, through t()). */
export const TOUR_TERMS = {
  bikepacking: { term: 'Bikepacking Tipps', name: 'Bikepacking tips' },
  ski: { term: 'Skitour Aufstieg Tipps', name: 'Ski touring tips' },
  hiking: { term: 'Wandern Berge Tipps', name: 'Hiking tips' },
  weekend: { term: 'Velotour Wochenende Tipps', name: 'Bike tour tips' },
  travel: { term: 'Velotour Tipps', name: 'Bike tour tips' },
};
const TOUR_FALLBACK = { term: 'Velotour Tipps', name: 'Bike tour tips' };
export const tourTerm = (domain) => TOUR_TERMS[domain] ?? TOUR_FALLBACK;

/** A part of the bike (care.js PARTS key) → the search word «how to». Parts without a good video (frame, battery, charger) have none. */
export const CARE_TERMS = {
  chain: 'Velo Kette reinigen ölen',
  cassette: 'Kassette wechseln Velo',
  chainring: 'Kettenblatt wechseln',
  shifting: 'Schaltwerk einstellen',
  shifter: 'Schaltzug wechseln',
  brakes: 'Bremse entlüften Scheibenbremse',
  tyres: 'Tubeless Dichtmilch nachfüllen',
  wheels: 'Laufrad zentrieren',
  bb: 'Tretlager wechseln',
  crank: 'Kurbel montieren',
  fork: 'Federgabel Service',
  shock: 'Dämpfer Service Luftkammer',
  linkage: 'Hinterbau Lager Service',
  seatpost: 'Variostütze Service',
  seatclamp: 'Sattelstütze Klemme Drehmoment',
  cockpit: 'Lenker Vorbau einstellen',
  grips: 'Griffe wechseln Velo',
  saddle: 'Sattel einstellen',
  axles: 'Steckachse Velo',
  bolts: 'Drehmoment Schrauben Velo',
  bearings: 'Steuersatz Lager Service',
  pads: 'Bremsbeläge wechseln Velo',
  rotor: 'Bremsscheibe wechseln Velo',
};
/** Front and rear parts share one word (padsF and padsR: «Bremsbeläge wechseln»). */
const CARE_ALIAS = { padsF: 'pads', padsR: 'pads', brakeF: 'brakes', brakeR: 'brakes', rotorF: 'rotor', rotorR: 'rotor', wheelF: 'wheels', wheelR: 'wheels' };
export const careTerm = (partKey) => CARE_TERMS[partKey] ?? CARE_TERMS[CARE_ALIAS[partKey]] ?? '';

/** The first due part that has a search word (BikeCare `due` rows { r: { part: { key } } }, or the overview's cards { row: { key } }). */
export function careDue(due) {
  for (const x of due ?? []) {
    // The overview's rows carry the part key in `part` and «kind:key» in `key` (readiness.bikeCare).
    const raw = String(x?.r?.part?.key ?? x?.row?.part ?? x?.row?.key ?? '');
    const key = raw.includes(':') ? raw.split(':')[1] : raw;
    if (key && careTerm(key)) return key;
  }
  return '';
}

/** The address of the Videos tab with a search word chosen (`yt`), for «More in Hören ›». */
export const videosHref = (term) => `#/hoeren?tab=videos&yt=${encodeURIComponent(term)}`;
/** The search word of such an address, or ''. */
export function termFromHash(hash) {
  const m = /[?&]yt=([^&]*)/.exec(String(hash ?? ''));
  if (!m) return '';
  try {
    const v = decodeURIComponent(m[1]).trim();
    return v.length >= 2 && v.length <= 80 ? v : '';
  } catch {
    return '';
  }
}
