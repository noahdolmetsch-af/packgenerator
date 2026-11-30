/**
 * «Abenteuer» › «Als Nächstes»: what a day is good for, and which dream fits which day. Pure, on top of tageslage.js.
 *   - tagKind(lage): one day of the week strip → { kind: 'nebel'|'runde'|'kurz'|'nass'|'erholen'|null, score }.
 *   - bestDay(lagen): the day to ride (the highest score from a round up; the earliest day wins a tie).
 *   - ausloeserOk(a, lage): the trigger of a dream against a day → { state: 'passt'|'moeglich'|'nein', parts }.
 *   - traumPasst(dreams, lagen): the dreams that fit one of the days → [{ dream, day, lage }].
 * Everything is a suggestion; a part the app does not know yet (null) never counts against a day, it makes it «moeglich».
 * Tested in tests/abenteuer-passt.test.js.
 */

/** The window (minutes) from which a day is a round, a long round, or a short ride. */
export const MIN_SHORT = 60;
export const MIN_ROUND = 180;
export const MIN_FOG = 120;
export const SCORE = { nass: 0, erholen: 0, kurz: 1, runde: 2, nebel: 3 };

/** One day of the strip. A day whose weather is not known yet is neither good nor bad: kind null. */
export function tagKind(lage) {
  if (!lage) return { kind: null, score: 0 };
  if (lage.level === 'rest') return { kind: 'erholen', score: SCORE.erholen };
  if (!lage.wx) return { kind: null, score: 0 };
  if (!lage.wx.dry) return { kind: 'nass', score: SCORE.nass };
  const m = lage.window?.minutes ?? 0;
  if (lage.fog?.top != null && lage.fog.sun && m >= MIN_FOG) return { kind: 'nebel', score: SCORE.nebel };
  if (m >= MIN_ROUND) return { kind: 'runde', score: SCORE.runde };
  if (m >= MIN_SHORT) return { kind: 'kurz', score: SCORE.kurz };
  return { kind: null, score: 0 };
}

/** The strip: [{ ...lage, kind, score, best }] with the best day marked (none when no day reaches a round). */
export function strip(lagen = []) {
  const list = lagen.map((l) => ({ ...l, ...tagKind(l), best: false }));
  const best = bestIndex(list);
  if (best >= 0) list[best].best = true;
  return list;
}

function bestIndex(list) {
  let at = -1;
  list.forEach((l, i) => {
    if (l.score >= SCORE.runde && (at < 0 || l.score > list[at].score)) at = i;
  });
  return at;
}

/** The best day of the strip, or null. */
export const bestDay = (lagen = []) => strip(lagen).find((l) => l.best) ?? null;

const toMin = (hm) => {
  const [h, m] = String(hm ?? '').split(':').map(Number);
  return Number.isFinite(h) && Number.isFinite(m) ? h * 60 + m : null;
};

/** The switches of a trigger that are on: ['nebel', 'zeit', 'licht', 'form']. */
export function activeParts(a) {
  if (!a) return [];
  const out = [];
  if (a.nebel) out.push('nebel');
  if (Number(a.stunden) > 0) out.push('zeit');
  if (a.vor && toMin(a.vor) != null) out.push('licht');
  if (a.form) out.push('form');
  return out;
}

/** A trigger against a day. ok: true, false, or null (not known yet). A dry day is always asked for when any trigger is on. */
export function ausloeserOk(a, lage) {
  const keys = activeParts(a);
  if (!keys.length || !lage) return { state: 'nein', parts: [] };
  const parts = [{ key: 'trocken', ok: lage.wx ? !!lage.wx.dry : null }];
  for (const key of keys) {
    let ok = null;
    if (key === 'nebel') ok = lage.fog == null ? null : lage.fog.top != null && lage.fog.top <= (Number(a.nebelUnter) || Infinity);
    if (key === 'zeit') ok = !lage.window ? false : lage.window.minutes >= Number(a.stunden) * 60;
    if (key === 'licht') ok = !lage.window ? false : toMin(lage.window.from) < toMin(a.vor);
    if (key === 'form') ok = lage.level == null ? null : lage.level !== 'rest';
    parts.push({ key, ok });
  }
  const state = parts.some((p) => p.ok === false) ? 'nein' : parts.some((p) => p.ok === null) ? 'moeglich' : 'passt';
  return { state, parts };
}

/** The dreams that fit a day: [{ dream, day, lage }], one per dream (its earliest fitting day), dreams in their order. */
export function traumPasst(dreams = [], lagen = []) {
  const out = [];
  for (const dream of dreams) {
    if (dream?.tripId || !activeParts(dream?.ausloeser).length) continue;
    const lage = lagen.find((l) => ausloeserOk(dream.ausloeser, l).state === 'passt');
    if (lage) out.push({ dream, day: lage.day, lage });
  }
  return out;
}

/** The state of a dream over the days: 'passt' (some day fits), 'moeglich' (some day may fit), 'nein', or null (no trigger). */
export function traumState(dream, lagen = []) {
  if (!activeParts(dream?.ausloeser).length) return null;
  const states = lagen.map((l) => ausloeserOk(dream.ausloeser, l).state);
  return states.includes('passt') ? 'passt' : states.includes('moeglich') ? 'moeglich' : 'nein';
}
