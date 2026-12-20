/**
 * Bedienung (Noah 13.10.2026 23:52 and 23:56, FE2 FE6 FE7 FE8 FE10 FE11 FE17 FE18): small helps for using
 * the app, each one a switch in Ich › Darstellung › Bedienung, only on this device (localStorage), never
 * mandatory.
 * - speak: the microphone button in note fields (FE10), on by default
 * - keys: keyboard shortcuts on a computer (FE6), on by default
 * - buzz: a short vibration when ticking off (FE7; since Noah 25.11.2026 «1a»: packing, «Tick off today», habits, to-dos, the challenge; «4a»: a longer double buzz for a finished moment), on by default
 * - quiet: night quiet on Today, 22–06 no tips (FE8), on by default
 * - search: the search offers go-to actions too (FE17), on by default
 * - path: the path line above every page (Noah 28.10.2026 «1a»), on by default
 * - explore: Explorer mode (Noah 28.10.2026 «1a»): a tap on a tile shows where it comes from instead of opening it, off by default
 * - nussgipfel: the kcal of a ride also in nut croissants (Noah 03.11.2026, Idee 26), on by default
 * - murmeltier: the little marmot on empty pages and beside tips (Noah 03.11.2026, Idee 28), on by default
 * - mundart: a short Swiss German weather saying under the weather line on Today (Noah 03.11.2026, Idee 27), on by default
 * - heutebild: the drawn landscape with the next trip on top of Today (Noah 03.11.2026, Paket G), on by default
 * - standzahlen: «Dein Stand in Zahlen» on top of an area (Noah 24.11.2026 «b»), on by default
 * - saetze: the one calm sentence about your own numbers after an activity, in «Letzte Aktivität» on Today (Noah «4a» 07.12.2026), on by default
 * - kuhglocke: the cow bells of the logo surprise ring out loud (Noah 03.11.2026, H1 aus dem Geheimmenü), off by default: the only sound that is never on by itself
 * - improve: the button «Verbessern» on every page (Noah 21.11.2026, Verbesserungs-Logbuch step 2), on by default; browser tests (webdriver) start with it off, unless a test turns it on
 * - areacolor: a colour per area (Noah 24.11.2026 «1b»): Plan ochre, Tours terracotta, Bikes and gear blue, Analysis plum, Weather sky blue; the action colour of the page follows, on by default
 * - contrast: high contrast for the sun outdoors (FE2), off by default
 * The pure part; bedienung.svelte.js holds the live state.
 */
export const OPS = [
  { key: 'speak', name: 'Speak instead of type', text: 'A microphone in note fields, where the browser can turn speech into text.', on: true },
  { key: 'keys', name: 'Keyboard shortcuts', text: 'On a computer: N new, / search, ? the list.', on: true },
  { key: 'buzz', name: 'Short vibration when ticking', text: 'A short buzz when you tick something off (packing, «Tick off today», to-dos, challenge), and a longer double buzz for a finished moment (new star, debrief, bike service), where the phone can.', on: true },
  { key: 'quiet', name: 'Night quiet', text: 'From 22:00 to 06:00 Today shows no tips.', on: true },
  { key: 'search', name: 'Search can act', text: 'The search also offers backup, settings, a quick note or a bike.', on: true },
  { key: 'path', name: 'Show the path on every page', text: 'A quiet line above the title, for example Plan › Week, so you see where you are. Pages with their own path keep it.', on: true },
  { key: 'dotplan', name: 'Dot on Plan: ticks still open today', text: 'A small dot on «Plan» in the menu while ticks are still open today.', on: true },
  { key: 'dottrips', name: 'Dot on Tours: packing list not full', text: 'A small dot on «Tours» in the menu when a tour starts within 3 days and something is not packed yet.', on: true },
  { key: 'explore', name: 'Explorer mode', text: 'A tap on a tile with an «i» shows where it comes from instead of opening it. Switch it off in the bar at the top.', on: false },
  { key: 'nussgipfel', name: 'Nut croissant sums', text: 'Next to the kcal of a ride: how many nut croissants that is.', on: true },
  { key: 'murmeltier', name: 'The marmot', text: 'A little drawn marmot on empty pages and beside tips; it sleeps at night.', on: true },
  { key: 'mundart', name: 'Weather sayings in dialect', text: 'A short Swiss German line about the weather under the weather on Today.', on: true },
  { key: 'heutebild', name: 'Picture on top of Today', text: 'A drawn landscape with your next trip and the days to go; the sky follows the time of day and the weather.', on: true },
  { key: 'standzahlen', name: 'Your standing in numbers', text: 'Three big numbers at the top of an area, for example this month\'s km, what is due and the last ride on Bikes and Material. Content, not help; every number leads to where it comes from.', on: true },
  { key: 'saetze', name: 'Sentences about your numbers', text: 'After an activity one calm sentence from your own numbers (your longest distance in 4 months, the 4th week in a row). Off: only the facts of the activity, no sentence.', on: true },
  { key: 'kuhglocke', name: 'Cow bells', text: 'Sound for the bell surprise behind the logo («PG», tapped five times). Off: only the picture, no sound.', on: false },
  { key: 'improve', name: 'Improve button', text: 'A button «Improve» on every page: tap it, tap a block, and write down what could be better. It goes into Me › Improvement log.', on: true },
  { key: 'areacolor', name: 'Colour per area', text: 'Each area has its own colour: the + button, chosen chips and the line under the tab follow it. Off: one green everywhere.', on: true },
  { key: 'contrast', name: 'High contrast (outdoors)', text: 'Darker text and stronger lines, easier to read in the sun.', on: false },
  // «Mutiger bedienen» (Noah «1-5a» 19.12.2026, docs/decisions/ux-mutiger.md): each new way first as a trial; after two weeks Noah decides whether it stays
  { key: 'stapel', name: 'Pack as a card stack', text: 'On the packing day a button shows the open items one card at a time: swipe right into the bag, left stays at home, up another bag.', on: true },
  { key: 'velogewicht', name: 'Weights on the bike drawing', text: 'On the packing day the drawn bike shows the weight under each bag and how the luggage splits between front and rear wheel.', on: true },
  { key: 'sagseinfach', name: 'Just say it', text: 'In the search a sentence like «tomorrow 80 km gravel Albis with the grey one» becomes a trip to check: day, kind, place, km, bike and nights, created with one tap.', on: true },
  { key: 'heutelebt', name: 'The picture knows', text: 'On Today a drawn picture takes the place of the date and weather line: the sky is the day\'s weather, the light is last night. The numbers come on a tap.', on: true },
  { key: 'wochengeschichte', name: 'Your week as a story', text: 'The week as five pictures to tap through: your numbers, outdoors, your trip, what does you good and what you take along. On Sunday evening one line in the week card on Today, any time in the week review.', on: true },
  { key: 'immerso', name: 'Always like this?', text: 'When you do the same thing three times (a bag, a care distance, a row you keep putting off), Today asks once whether it should always be like this. At most one question a day; your rules stand on «What the app learned».', on: true },
];
export const OPS_KEY = 'ops.';

/**
 * The switches in three groups (Noah «4a» 13.12.2026, thread «Lange Seiten einklappen»): 19 switches in a row were 4'900 px on a phone. On a phone every group is one line
 * with «n of m on»; every switch of OPS stands in exactly one group (tests/bedienung.test.js).
 * «To try out» (Noah «1-5a» 19.12.2026, docs/decisions/ux-mutiger.md): the new ways of handling, each a trial for two weeks.
 */
export const OPS_GROUPS = [
  { key: 'input', card: 'lk:eingabe', name: 'Typing and help', keys: ['speak', 'keys', 'buzz', 'search', 'explore', 'improve'] },
  { key: 'show', card: 'lk:anzeige', name: 'What the pages show', keys: ['path', 'dotplan', 'dottrips', 'standzahlen', 'heutebild', 'areacolor', 'contrast'] },
  { key: 'calm', card: 'lk:ruhe', name: 'Quiet and little extras', keys: ['quiet', 'nussgipfel', 'murmeltier', 'mundart', 'saetze', 'kuhglocke'] },
  { key: 'try', card: 'lk:probe', name: 'To try out', keys: ['stapel', 'velogewicht', 'sagseinfach', 'heutelebt', 'wochengeschichte', 'immerso'] },
];

/** The stored value ('1' | '0' | null) or the default of that switch. */
export function opOf(key, stored, nav = typeof navigator !== 'undefined' ? navigator : null) {
  if (stored === '1') return true;
  if (stored === '0') return false;
  if (key === 'improve' && nav?.webdriver) return false; // browser tests start without the floating button (as firststart.js)
  return !!OPS.find((o) => o.key === key)?.on;
}

/** The longer double buzz of a finished moment (Noah 25.11.2026 «4a»): a new star, a saved debrief, a done challenge day, a bike service. */
export const DONE_PATTERN = [35, 70, 55];

/** Vibrate shortly where the device can (FE7); never throws. */
export function buzzNow(nav = typeof navigator !== 'undefined' ? navigator : null, ms = 15) {
  try {
    if (typeof nav?.vibrate !== 'function') return false;
    return nav.vibrate(ms) !== false;
  } catch {
    return false;
  }
}

/* ---------- FE18 «Startort» and FE11 «Weitermachen, wo du warst» (Noah 13.10.2026 23:56) ----------
 * Where the app opens: Today (default), the packing list, Active, or the last place opened («Last place»
 * is FE11). Only when the app opens at its plain address: a link to a page, a shared text or an app
 * shortcut always wins. The last place is kept without its ?… part and never as a page that opens a
 * dialog or an in-between step, so a start never reopens a dialog.
 */
export const START_PLACES = [
  { key: 'today', name: 'Today|place', href: '#/' },
  { key: 'pack', name: 'Packing|start', href: '#/pack' },
  { key: 'active', name: 'Active|place', href: '#/flow' },
  { key: 'last', name: 'Last place', href: null },
];
export const DEFAULT_START = 'today';
export const START_KEY = 'ops.start';
export const LAST_KEY = 'ops.last';

export const startOf = (v) => (START_PLACES.some((p) => p.key === v) ? v : DEFAULT_START);

/** The address to keep as «last place», or null (a dialog, a shared list, an in-between step). */
export function lastOf(hash = '') {
  const h = String(hash ?? '').split('?')[0];
  if (!h.startsWith('#/')) return null;
  if (/^#\/(share|trip)\//.test(h) || /\/(new|edit)(\/|$)/.test(h)) return null;
  return h;
}

/* Regeln App-Start 1b (Noah 14.10.2026 19:59): a tab that opens again after a pause (a restored browser
 * tab, a tab woken up the next day) starts at the start place like a plain start; only a reload (F5) or a
 * fresh link right after using the app stays on its page. A pause is AWAY_MS without the app. */
export const SEEN_KEY = 'ops.seen';
export const AWAY_MS = 30 * 60 * 1000;

/**
 * The address to open at the start, or null to stay. hash and search: the address the app was opened
 * with; start: the choice; last: the kept last place; nav: how the page was opened ('reload' | 'navigate'
 * | 'back_forward', '' when the browser cannot tell: then no pause rule); seen and now: when the app was last used and now (ms), to tell a pause.
 */
export function startHash({ start = DEFAULT_START, last = null, hash = '', search = '', nav = '', seen = null, now = Date.now() } = {}) {
  if (new URLSearchParams(search).toString()) return null; // shared text, a Strava return …
  const s = startOf(start);
  const to = s === 'last' ? lastOf(last) : START_PLACES.find((p) => p.key === s).href;
  if (hash && hash !== '#/' && hash !== '#') {
    // a link to a page wins, unless the tab comes back after a pause (1b); shared lists always win
    const page = lastOf(hash);
    const pause = !!nav && nav !== 'reload' && Number(seen) > 0 && now - Number(seen) > AWAY_MS;
    if (!page || !pause) return null;
    const back = to ?? '#/';
    return back === page ? null : back;
  }
  return to && to !== '#/' ? to : null;
}
