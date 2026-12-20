/**
 * «Sag's einfach» (Noah «1-5a» 19.12.2026, `docs/decisions/sagseinfach.md`, trial switch ops.sagseinfach): one sentence in the search
 * like «morgen 80 km gravel albis mit dem grauen» becomes a trip to check: the day, the kind of trip, the place, the km, the bike,
 * the nights and the rain. By rules on the device (no AI, nothing leaves it). The search shows it as «So verstanden» with
 * «Anlegen» (New trip opens filled in) and «Alles prüfen» (Help me plan). Pure, tested in tests/sagseinfach.test.js.
 *
 * Looser than `tourOf` (satztour.js), which needs the length AND the kind: here the kind of trip and ONE more sign (a day, a length,
 * km, nights or a bike of yours) are enough, so «gravel» alone stays a search word.
 */
import { daysIn, areaIn, rainIn, placeIn } from './satztour.js';
import { dayOf } from './say.js';

const fold = (s) =>
  String(s ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
const NUMBER = { eine: 1, einer: 1, ein: 1, zwei: 2, drei: 3, vier: 4, fünf: 5, fuenf: 5, sechs: 6, one: 1, two: 2, three: 3, four: 4, five: 5 };

/** «80 km», «80km», «120 Kilometer» → 80, else null. */
export function kmIn(s) {
  const m = /\b(\d{1,4})\s*(?:km|kilometer|kilometern)\b/i.exec(String(s ?? ''));
  const n = m ? +m[1] : null;
  return n && n <= 3000 ? n : null;
}

/** «mit Übernachtung», «1 Nacht», «zwei Nächte», «im Zelt» → { nights, night } (night: 'tent' or 'hotel'), else null. */
export function nightsIn(s) {
  const text = String(s ?? '');
  const tent = /\b(?:zelt|zelten|biwak|bivy|tent|camping|wild\s*campen)\b/i.test(text);
  let m = /\b(\d{1,2}|eine|einer|ein|zwei|drei|vier|fünf|fuenf|sechs|one|two|three|four|five)\s*(?:nacht|nächte|naechte|nights?)\b/i.exec(text);
  if (m) return { nights: Math.min(29, NUMBER[m[1].toLowerCase()] ?? +m[1]), night: tent ? 'tent' : 'hotel' };
  if (/\b(?:mit\s+)?(?:übernachtung|uebernachtung|overnight)\b/i.test(text) || tent) return { nights: 1, night: tent ? 'tent' : 'hotel' };
  return null;
}

/** The start day anywhere in the sentence: «morgen», «am Samstag», «samstag», «übermorgen» → ISO, else null. */
export function dayIn(s, today) {
  const words = String(s ?? '').trim().split(/\s+/);
  for (let i = 0; i < words.length; i++) {
    const w = fold(words[i]).replace(/[^a-z]/g, '');
    if (!w || ['in', 'am', 'on', 'next', 'naechsten', 'nachsten', 'kommenden'].includes(w)) continue;
    const { due } = dayOf(words.slice(i).join(' '), today);
    if (due) return due;
  }
  return null;
}

const STOP = new Set(['mit', 'dem', 'der', 'den', 'die', 'das', 'ein', 'eine', 'einen', 'und', 'oder', 'am', 'im', 'in', 'an', 'auf', 'nach', 'ins', 'zum', 'zur', 'um', 'bei', 'ab', 'von', 'bis', 'tour', 'runde', 'fahrt', 'ride', 'with', 'the', 'a', 'to', 'mal', 'mir', 'ich', 'wir', 'plane', 'planen', 'mach', 'machen', 'fahren', 'gehen', 'heute', 'morgen', 'uebermorgen', 'übermorgen', 'regen', 'trocken', 'km', 'kilometer', 'nacht', 'naechte', 'nächte', 'tage', 'tag', 'tagen', 'uebernachtung', 'übernachtung', 'zelt', 'zelten', 'biwak', 'wochenende', ...Object.keys(NUMBER)].map(fold));
const KIND_WORD = /^(?:skitour(?:en)?|ski-?touren?|wandern|wanderung(?:en)?|bergtour|trekking|hike|hiking|bikepacking|bike-?packing|velotour(?:en)?|veloreise|radtour|radreise|gravel(?:tour)?|mtb(?:-tour)?|rennvelo|rennrad|bike-?tour|velo)$/i;
const WEEKDAY = /^(?:mo|di|mi|do|fr|sa|so|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|monday|tuesday|wednesday|thursday|friday|saturday|sunday)$/i;

/** The bike a sentence names: «mit dem grauen», «mit dem Rennvelo», «Stevens» against the names of your bikes, else null. */
export function bikeIn(s, bikes = [], { kind = true } = {}) {
  const text = fold(s);
  const words = text.split(/[^a-z0-9]+/).filter((w) => w.length >= 4);
  let best = null;
  for (const b of bikes) {
    const name = fold(b?.name);
    if (!name) continue;
    if (kind && text.includes(name)) return b;
    // «grauen» meets «Graues Gravel», «rennvelo» meets «Mein Rennvelo»: the first four letters of a word of the sentence start a word of the name
    const parts = name.split(/[^a-z0-9]+/).filter((w) => w.length >= 4);
    // a word of the kind («Rennvelo») only counts when it is the whole word of the name
    if (!best && words.some((w) => !STOP.has(w) && parts.some((p) => (KIND_WORD.test(w) ? kind && p === w : p.slice(0, 4) === w.slice(0, 4) && Math.abs(p.length - w.length) <= 3)))) best = b;
  }
  return best;
}

/** The place: «im Engadin» (placeIn), else the first plain word after the kind of trip («gravel albis» → «Albis»). */
export function placeOf(s, bike = null) {
  const said = placeIn(s);
  if (said && !said.split(' ').some((w) => STOP.has(fold(w)))) return said; // «im Zelt» is no place
  const words = String(s ?? '').trim().split(/\s+/);
  const k = words.findIndex((w) => KIND_WORD.test(fold(w).replace(/[^a-z-]/g, '')));
  if (k < 0) return '';
  const bikeWords = new Set(fold(bike?.name).split(/[^a-z0-9]+/).filter(Boolean));
  for (const raw of words.slice(k + 1, k + 4)) {
    const w = raw.replace(/[^\p{L}'-]/gu, '');
    const f = fold(w);
    if (!w || w.length < 3 || STOP.has(f) || WEEKDAY.test(f) || KIND_WORD.test(f) || bikeWords.has(f) || /^\d/.test(raw)) {
      if (['mit', 'with'].includes(f)) return ''; // «… mit dem grauen»: what follows is the bike
      continue;
    }
    // «Piz Beverin»: a second word in capitals belongs to the name
    const i = words.indexOf(raw);
    const next = (words[i + 1] ?? '').replace(/[^\p{L}'-]/gu, '');
    const two = /^\p{Lu}/u.test(w) && /^\p{Lu}/u.test(next) && !STOP.has(fold(next)) && !WEEKDAY.test(fold(next)) ? `${w} ${next}` : w;
    return two.replace(/^\p{Ll}/u, (c) => c.toUpperCase()).slice(0, 40);
  }
  return '';
}

/**
 * A free sentence → { kind: 'say', area, start, days, night, nights, km, place, bikeId, rain } or null.
 * Needs a kind of trip and one more sign, so that a search word alone never counts.
 */
export function sagOf(text, { today, bikes = [] } = {}) {
  const s = String(text ?? '').trim().replace(/[.!?]+$/, '');
  if (s.length < 6 || s.length > 200) return null;
  if (/^(?:erinnere|erinner|remind)\b/i.test(s)) return null; // a reminder stays a reminder
  const area = areaIn(s);
  if (!area) return null;
  // the bare word «Velo» («Velo morgen in den Service») is no trip: it needs a word of a ride (gravel, Velotour, Rennvelo …)
  if (!s.split(/\s+/).some((w) => { const f = fold(w).replace(/[^a-z-]/g, ''); return KIND_WORD.test(f) && f !== 'velo'; })) return null;
  const start = dayIn(s, today);
  const n = nightsIn(s);
  const len = daysIn(s);
  const km = kmIn(s);
  const bike = bikeIn(s, bikes);
  // a bike only named by the kind word («gravel» and the bike «Gravel») is no sign of its own
  if (!start && !n && len == null && !km && !bikeIn(s, bikes, { kind: false })) return null;
  const days = Math.min(30, Math.max(1, len ?? (n ? n.nights + 1 : 1)));
  const rain = rainIn(s);
  const place = placeOf(s, bike);
  return {
    kind: 'say',
    area,
    start,
    days,
    ...(days > 1 ? { night: n?.night ?? 'hotel' } : {}),
    ...(km ? { km } : {}),
    ...(place ? { place } : {}),
    ...(bike ? { bikeId: bike.id } : {}),
    ...(rain ? { rain } : {}),
  };
}

/** The prefill of New trip (PLAN_KEY of assistent/plan.js): the title is the place and the km as said. */
export function sayPlan(a, { today, nextSat }) {
  const title = [a.place, a.km ? `${a.km} km` : ''].filter(Boolean).join(', ');
  return {
    startDate: a.start ?? nextSat ?? today,
    days: a.days,
    area: a.area,
    night: a.days > 1 ? a.night ?? 'hotel' : 'none',
    ...(a.bikeId ? { bikeId: a.bikeId } : {}),
    ...(title ? { title } : {}),
    ...(a.rain === 'rain' ? { rain: 'rain' } : {}),
  };
}
