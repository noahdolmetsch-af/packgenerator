/**
 * «Find a route» (Noah 30.11.2026 «1a», «2a»): one list of routes for a new tour, from your own rides and trips and from the suggestions of
 * the app, each with the short reasons why it fits you. The reasons are the ones of the tour suggestions (vorschlaege/regeln.js whyOf):
 * time at your pace, new for you, free time, form, journey, distance, weather, level, snow, bike. Pure; tested in tests/routenfinden.test.js.
 */
import { splitHours } from '../vorschlaege/regeln.js';

export const MAX_OWN = 30;
export const MAX_APP = 8;
export const MAX_CHIPS = 4;

/**
 * Your own routes: the routes of your trips, each once (same name and length), the newest first.
 * → [{ id, src: 'own', title, km, up, down, max, line, days, date, route }] — shaped like a tour of the suggestions, so whyOf() reads it.
 */
export function ownRoutes(trips = []) {
  const seen = new Set();
  const out = [];
  for (const tr of [...trips].sort((a, b) => (b.startDate ?? '').localeCompare(a.startDate ?? ''))) {
    const r = tr?.route;
    if (!(r?.km > 0) || !(r?.line?.length > 1)) continue;
    const title = String(r.name || tr.title || '').trim();
    const key = `${title.toLowerCase()}|${Math.round(r.km)}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ id: `own-${tr.id}`, src: 'own', title, km: r.km, up: Number(r.gainM) || 0, down: Number(r.lossM) || 0, max: Number.isFinite(r.maxM) ? r.maxM : null, line: r.line, days: Math.max(1, Number(tr.days) || 1), date: tr.startDate ?? '', route: r });
    if (out.length >= MAX_OWN) break;
  }
  return out;
}

/** A plain copy of the route of an own entry (the trip keeps its own, never shares the object). */
export const routeCopy = (r) => JSON.parse(JSON.stringify(r.route));

/** «3 h 40» from hours: { h, min } → text parts for the page's own t(). */
export const hm = (hours) => splitHours(hours);

const ORDER = ['time', 'new', 'free', 'form', 'trip', 'away', 'weather', 'level', 'snow', 'bike'];
const FORM_KEY = { fit: 'Your form fits', rest: 'Rest day today', easy: 'Too much for an easy day', long: 'Very long for a normal day' };

/**
 * The short reasons of a route: [{ k, tone: 'ok' | 'warn', text }] for the row's line «Why this fits». why: the rows of whyOf();
 * t: the translator; hoursText: hours → «3 h 40»; best: bestDay() or null; dayText: date → «Saturday».
 * At most MAX_CHIPS, the good ones first so the line reads as a reason, the warnings after them.
 */
export function reasonChips(why = [], { t, hoursText, best = null, dayText = (d) => d } = {}) {
  const out = [];
  for (const r of why) {
    if (r.k === 'time') out.push({ k: 'time', tone: r.tone, text: r.mine ? t('{time} at your pace', { time: hoursText(r.hours) }) : t('{time} at the standard pace', { time: hoursText(r.hours) }) });
    else if (r.k === 'new') out.push({ k: 'new', tone: 'ok', text: t('{n} % new for you', { n: r.share }) });
    else if (r.k === 'free') out.push({ k: 'free', tone: r.tone, text: r.tone === 'ok' ? t('Fits your free time today') : t('Longer than your free time today') });
    else if (r.k === 'form') out.push({ k: 'form', tone: r.tone, text: t(FORM_KEY[r.key] ?? FORM_KEY.fit) });
    else if (r.k === 'trip') out.push({ k: 'trip', tone: r.tone, text: t('Journey about {min} min', { min: r.out }) });
    else if (r.k === 'away') out.push({ k: 'away', tone: 'ok', text: r.zurich ? t('{km} km from Zurich', { km: r.km }) : t('{km} km from home', { km: r.km }) });
    else if (r.k === 'level' && r.tone === 'warn') out.push({ k: 'level', tone: 'warn', text: t('Difficult') });
    else if (r.k === 'snow' && r.tone === 'warn') out.push({ k: 'snow', tone: 'warn', text: t('Snow possible up high') });
    else if (r.k === 'bike' && r.tone === 'warn') out.push({ k: 'bike', tone: 'warn', text: t('No mountain bike yet') });
  }
  if (best?.date) out.push({ k: 'weather', tone: best.level === 'good' ? 'ok' : 'warn', text: t('Best day: {day}', { day: dayText(best.date) }) });
  out.sort((a, b) => ORDER.indexOf(a.k) - ORDER.indexOf(b.k));
  const good = out.filter((c) => c.tone === 'ok');
  const warn = out.filter((c) => c.tone !== 'ok');
  return [...good, ...warn].slice(0, MAX_CHIPS);
}
