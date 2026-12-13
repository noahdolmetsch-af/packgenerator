/**
 * Noah 13.12.2026 «2a» (Morgenfragen besser machen): changing the questions on the page of a round itself («Bearbeiten»).
 * Pure helpers on the config of «Deine Fragen» (src/lib/abfragen.js), the same steps as the editor page, so both agree.
 */
import { settingOf, setOn, setEvery, renameQuestion, moveToArea, putOwn, newOwn, stampOf } from '../abfragen.js';

/**
 * What the sheet «Frage ändern / Eigene Frage» returned (x, see OwnSheet) → the new config.
 * q: the question that was changed (a question of the list, or an own one) or null for a new own question.
 */
export function applySheet(cfg, x, q, now = stampOf()) {
  if (q && !q.own) {
    let next = cfg;
    if (x.textChanged) next = renameQuestion(next, q.id, x.text);
    if (x.area !== q.area) next = moveToArea(next, q.id, x.area);
    const off = x.every?.kind === 'off';
    return off ? setOn(next, q.id, false, now) : setEvery(settingOf(next, q).on ? next : setOn(next, q.id, true, now), q.id, x.every);
  }
  const own = x.id ? x : newOwn(x);
  return own ? putOwn(cfg, own, now) : cfg;
}

/** Take a question from the bank onto the page: switched on, with the time of the round when it had none. */
export function addToPage(cfg, q, hm, now = stampOf()) {
  let next = setOn(cfg, q.id, true, now);
  if (settingOf(cfg, q).every.kind === 'off') next = setEvery(next, q.id, { kind: 'daily', time: hm });
  return next;
}
