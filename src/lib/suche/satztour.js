/**
 * «Packliste aus einem Satz» (Noah «1 alle 4 ideen jetzt, 2a» 10.12.2026, `docs/decisions/ki-saetze.md`): a sentence like
 * «3 Tage Bikepacking im Engadin, Regen angesagt» becomes a plan for «Neue Tour»: days, kind of trip, place, rain, start.
 * By rules on the device (no AI, nothing leaves it). The search shows «Ich würde das tun»; «Hilf mir planen» and «Neue Tour»
 * still show every answer to check and change. Pure, tested in tests/satztour.test.js.
 */
import { dayOf } from './say.js';

const NUMBER = { ein: 1, einen: 1, einem: 1, zwei: 2, drei: 3, vier: 4, fünf: 5, fuenf: 5, sechs: 6, sieben: 7, one: 1, two: 2, three: 3, four: 4, five: 5 };

/** The kinds of trip by the words people say (keys of `src/lib/domains.js`; bikepacking covers the bike words). */
const AREAS = [
  ['ski', /\b(?:skitour(?:en)?|ski-?touren?|skitouring|ski touring)\b/i],
  ['hiking', /\b(?:wandern|wanderung(?:en)?|wander-?tour|hiking|hike|bergtour|trekking)\b/i],
  ['bikepacking', /\b(?:bikepacking|bike-?packing|velotour(?:en)?|veloreise|radtour|radreise|gravel(?:tour)?|mtb(?:-tour)?|rennvelo|rennrad|bike-?tour|velo)\b/i],
  ['travel', /\b(?:weltreise|rucksackreise|backpacking)\b/i],
  ['weekend', /\b(?:städtetrip|staedtetrip|city ?trip)\b/i],
];

const RAIN = /\b(?:regen|regnerisch|regnet|schauer|gewitter|nass|rain|rainy|showers)\b/i;
const NO_RAIN = /\b(?:kein(?:en|e)?\s+(?:regen|schauer)|ohne\s+regen|trocken|no rain|dry)\b/i;

/** «3 Tage», «dreitägig», «Wochenende», «Tagestour» → the number of days, or null. */
export function daysIn(s) {
  const text = String(s ?? '');
  let m = /\b(\d{1,2}|ein|einen|einem|zwei|drei|vier|fünf|fuenf|sechs|sieben|one|two|three|four|five)[\s-]*(?:tage?|tägige?r?|taegige?r?|days?|day)\b/i.exec(text);
  if (m) return Math.min(30, Math.max(1, NUMBER[m[1].toLowerCase()] ?? +m[1]));
  m = /\b(zwei|drei|vier|fünf|fuenf|sechs|sieben)(?:tägig|taegig)e?[rn]?\b/i.exec(text);
  if (m) return NUMBER[m[1].toLowerCase()];
  if (/\b(?:wochenende|weekend)\b/i.test(text)) return 2;
  if (/\b(?:tagestour|tagesausflug|tagesfahrt|day (?:ride|trip|hike))\b/i.test(text)) return 1;
  return null;
}

/** The kind of trip a sentence names (a key of the trip areas), or null. */
export const areaIn = (s) => AREAS.find(([, re]) => re.test(String(s ?? '')))?.[0] ?? null;

/** 'rain' when the sentence says rain, 'none' when it says dry, else null. */
export function rainIn(s) {
  const text = String(s ?? '');
  if (NO_RAIN.test(text)) return 'none';
  return RAIN.test(text) ? 'rain' : null;
}

/** «im Engadin», «nach Chur», «ins Tessin» → 'Engadin' (one or two capital words after a place word; the first place), else ''. */
export function placeIn(s) {
  const m = /\b(?:im|in den|in die|in der|in|nach|ins|auf den|auf die|bei|rund um)\s+(\p{Lu}[\p{L}'-]*(?:\s+\p{Lu}[\p{L}'-]*)?)/u.exec(String(s ?? ''));
  const place = m ? m[1].replace(/\s+/g, ' ').trim().slice(0, 40) : '';
  return RAIN.test(place) || NO_RAIN.test(place) ? '' : place;
}

/** The start day: «ab Freitag», «am Samstag», «morgen» → an ISO day, or null. */
export function startIn(s, today) {
  const text = String(s ?? '');
  let m = /\b(?:ab|am|von|from|on)\s+(?:nächsten\s+|naechsten\s+|kommenden\s+)?([\p{L}]+)/iu.exec(text);
  if (m) {
    const w = dayOf(m[0].replace(/^(?:ab|am|von|from|on)\s+/i, ''), today);
    if (w.due) return w.due;
  }
  m = /\b(morgen|übermorgen|uebermorgen|tomorrow)\b/i.exec(text);
  return m ? dayOf(m[1], today).due : null;
}

/**
 * A free sentence about a trip → { kind: 'plan', days, title, start, area?, rain? } (like `planOf`), or null.
 * Needs the length (days, weekend, day tour) AND a kind of trip, so that an ordinary sentence in the search never counts.
 */
export function tourOf(text, today) {
  const s = String(text ?? '').trim().replace(/[.!]+$/, '');
  if (s.length < 8 || s.length > 200) return null;
  const days = daysIn(s);
  const area = areaIn(s);
  if (days == null || !area) return null;
  const rain = rainIn(s);
  const start = startIn(s, today);
  return { kind: 'plan', days, title: placeIn(s), start, area, ...(rain ? { rain } : {}) };
}

/** What a «Plane mir …» sentence adds when it names a kind of trip or the rain (only what is there). */
export function detailsOf(text) {
  const area = areaIn(text);
  const rain = rainIn(text);
  return { ...(area ? { area } : {}), ...(rain ? { rain } : {}) };
}
