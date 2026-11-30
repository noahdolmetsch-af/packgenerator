/**
 * «Heute erholen» / «Welcher Berg ruft?» (Noah 24.11.2026 «1-5», Leitfaden «Die App kennt meine Daten und schlägt vor»):
 * ONE quiet sentence under the greeting, counted from the answer of the day (form.js: form, sleep, HRV, resting pulse),
 * the zone minutes of the week (bodyhints.js loadHint) and the weather of today. Only a suggestion, never a diagnosis,
 * never a value judgement; it says what fits today and leads to the page that shows why. «Not today» puts it away for the day.
 * Pure; tests/tagessatz.test.js.
 */

/** localStorage key: the day (YYYY-MM-DD) the sentence was put away. */
export const NOT_TODAY_KEY = 'tagessatzNichtHeute';

/**
 * level: 'rest' | 'easy' | 'normal' | 'hard' (readiness().level, already the answer of the day) or null.
 * azm: loadHint() of bodyhints.js or null (zone minutes of the last 7 days far from your usual week).
 * hfv: true when the HRV of today is high (hfv-data.js loadHfvHint): a «normal» level then reads like «hard».
 * dry: true / false when the forecast of today is known (dayDry), null when unknown.
 * ruf: the mountain that calls (gipfelbuch-ruft.js: { text, href, kind }, text already in the user's language) or null.
 * → { kind, text, href, raw? } | null. `text` is an English key for t(), unless `raw` (then it is already translated); href is a hash address.
 */
export function tagesSatz({ level: given = null, azm = null, dry = null, ruf = null, hfv = false } = {}) {
  if (!given) return null;
  // «HFV in den Vordergrund» (Noah 29.11.2026 «4a»): a high HRV (hfv.js) makes a «normal» day a «hard» one: today works well, which mountain calls?
  const level = given === 'normal' && hfv ? 'hard' : given;
  const busyWeek = azm?.dir > 0;
  // «Für heute» (Noah 29.11.2026): every answer also has a title, a body and ONE main button (mainLabel → mainHref); `text` stays the one sentence
  if (level === 'rest') return { kind: 'rest', text: 'Rest today: your values say so quietly.', href: '#/flow/form', title: 'Rest today', body: 'A quiet half hour in the light is enough.', mainLabel: 'Tick off rest', mainHref: '#/flow/rest' };
  if (level === 'easy') return { kind: 'easy', text: 'An easy day: a calm ride or a walk fits.', href: '#/flow/form', title: 'An easy day', body: 'A calm ride or a walk fits.', mainLabel: 'Tour suggestions', mainHref: '#/trips/vorschlaege' };
  const calm = { kind: 'calm', text: 'A busy week behind you: today may be calm.', href: '#/flow/stats/azm', title: 'A calm day', body: 'A busy week is behind you: today may be calm.', mainLabel: 'Show the week', mainHref: '#/flow/stats/azm' };
  const berg = ruf && dry !== false ? bergOf(ruf) : null;
  if (level === 'normal') return busyWeek ? calm : berg;
  if (level === 'hard') {
    if (busyWeek) return calm;
    if (dry === false) return WET;
    if (berg) return berg;
    return { kind: 'berg', text: 'Today works well: which mountain calls?', href: '#/flow/gipfelbuch', title: 'Which mountain calls?', body: 'Today works well. The summit book shows where to go.', mainLabel: 'Open the summit book', mainHref: '#/flow/gipfelbuch' };
  }
  return null;
}

/** A wet day (Noah 29.11.2026 «4a»: on rain there is always something concrete): inside, or outside later. */
export const WET = { kind: 'wet', text: 'Today works well, but it rains: inside, or later.', href: '#/wetter', title: 'Inside today, outside later', body: 'It rains today: train inside or ride later.', mainLabel: 'Open the weather', mainHref: '#/wetter' };

/** The mountain that calls (gipfelbuch-ruft.js): with its name, height and distance the card says them; without, the ready sentence. */
function bergOf(ruf) {
  const out = { kind: 'berg', text: ruf.text, href: ruf.href, raw: true, mainLabel: 'See the mountain', mainHref: ruf.href };
  if (ruf.name) {
    out.title = 'Which mountain calls? {name}';
    out.body = '{m} m, {km} km from home. Not in your summit book yet.';
    out.vars = { name: ruf.name, m: ruf.m, km: ruf.km };
  }
  return out;
}

/** Is the sentence put away for this day? */
export const putAway = (stored, today) => !!stored && stored === today;
