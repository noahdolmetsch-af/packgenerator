/**
 * «Rundgang» (Noah 15.10.2026 12:36: «1a» highlight on the real pages, «2» in the playground with the
 * example trip or with your own data, «3» short plus a small tour per place, «4a» a line in «First steps»
 * and Me › Handbook, «5a» only watch, «Next»). A tour is a list of steps; each step opens a page, lights
 * up one part of it (the first selector of `target` that is on the page) and marks the place in the
 * navigation. A step whose part is missing (own data without a trip, say) still shows its card, in the
 * middle. Nothing is ever required: «End tour» stops at once and the tour does not come back by itself.
 *
 * TOURS.app is the tour through the whole app (six places and an end card); TOURS.aktiv, .touren,
 * .material and .velos are the small tours of one place (the «Einstieg» on top of the place offers them).
 * The running tour lives in localStorage (RUN_KEY), so it carries over the reload that starts the
 * playground; a closed private tab simply has no tour. Texts are English keys for t() (German in
 * i18n/de/rundgang.js). Pure apart from the small storage helpers at the end; tested in tests/tour.test.js.
 */

export const RUN_KEY = 'tour.run';

/**
 * A step: { href, target, place, title, text, prep? }. target: CSS selectors, the first one found is lit.
 * place: the key in the navigation that is marked ('today', 'trips', 'bikes', 'active', 'me').
 * prep: 'playTrip' makes the example trip the open trip first (only in the playground).
 */
export const TOURS = {
  app: [
    { href: '#/', place: 'today', target: ['[data-tile="trip"]', '.first', 'main h1'], title: 'Today|place', text: 'What is on now: your next trip, the weather and what is still open. New every day.' },
    { href: '#/trips', place: 'trips', target: ['section.band', '.trips header.ph'], title: 'Trips|place', text: 'All trips in one place: planned, completed, rated. Tap a trip to open it.' },
    { href: '#/pack', place: 'trips', prep: 'playTrip', target: ['.bag-groups', '.calm-pack', 'main h1'], title: 'Packing|tour', text: 'A tap means packed. What you do not need, you leave out: everything is only a suggestion.' },
    { href: '#/gear', place: 'bikes', target: ['section.vhead', '.gear header'], title: 'Gear|place', text: 'Enter what you own once. After that the app suggests it for every trip that fits.' },
    { href: '#/bikes?tab=care', place: 'bikes', target: ['section[aria-labelledby="due-h"]', 'main h1'], title: 'Bikes|place', text: 'Km and care for every bike. The app tells you when the chain, brakes or tyres are due.' },
    { href: '#/flow', place: 'week', target: ['section[aria-labelledby="tick-h"]', '.flow header.ph'], title: 'Active|place', text: 'For everyday life: meditation, training, recovery. One tap ticks off, a long press enters the duration.' },
    { href: '#/', place: 'me', end: true, target: [], title: 'Done. Well done!', text: 'You always find help under Me › Handbook. You can start the tour again there.' },
  ],
  // «Rundgang der Stärken» (Noah 23.11.2026 «1-5a»; Noah 07.12.2026 «1a»: the five favourite functions): five stations, each a question of a
  // rider. A station is an `ask` card (the question, one sentence: «Show me ›» or «Skip») and a `show` step that lights the real part of the app.
  staerken: [
    { station: 1, ask: true, href: '#/', place: 'trips', target: [], title: 'What do I pack?', text: 'The list comes from your trip and your gear, with the weight of every bag. Everything is only a suggestion.' },
    { station: 1, href: '#/pack', place: 'trips', prep: 'raceSample', target: ['.bag-groups', '.calm-pack', 'main h1'], title: 'The packing list|race', text: 'This is the packing list of the sample race, made from your own gear. Every bag shows its weight.' },
    { station: 2, ask: true, href: '#/trips/vorschlaege', place: 'trips', target: [], title: 'Where can I stop on the way?', text: 'The app suggests tours that fit you and looks for huts and restaurants along the way.' },
    { station: 2, href: '#/trips/vorschlaege', place: 'trips', target: ['main h1'], title: 'Tour suggestions', text: 'Open a tour: the places for a stop, with «Open when you get there», and a short and a long variant as GPX.' },
    { station: 3, ask: true, href: '#/race/race-sample', place: 'trips', target: [], title: 'Am I ready for the race?', text: 'The sample race plans ten days from your own experience. Every number says where it comes from.' },
    { station: 3, href: '#/race/race-sample/planung', place: 'trips', target: ['[data-race-box="planung"]', 'main h1'], title: 'Race planning', text: 'The tab «Race planning» lists 21 points from registration to training and shows what is done and what comes next.' },
    { station: 4, ask: true, href: '#/', place: 'week', target: [], title: 'Do I have to tick every workout of my watch?', text: 'With a connected watch the app counts a clear workout by itself and only asks about doubtful ones.' },
    { station: 4, href: '#/flow', place: 'week', target: ['section[aria-labelledby="tick-h"]', '.flow header.ph'], title: 'Workouts of the watch', text: 'A workout of the watch counts without a tick, with its pulse curve. Connect the watch under Me › Connections; the app counts nothing twice.' },
    { station: 5, ask: true, href: '#/', place: 'week', target: [], title: 'Do I reach my daily goal?', text: 'A challenge like «Outdoors» counts the days, works out whether you reach the goal by the end of the year, and reminds you at a good time.' },
    { station: 5, href: '#/flow/challenges', place: 'week', target: ['[data-challenges-page]', 'main h1'], title: 'Challenges|page', text: 'Start a challenge here. The card shows the days, the outlook and the reminder; everything can be changed or stopped.' },
    { href: '#/race/race-sample', place: 'trips', end: true, target: [], title: 'Done. Well done!', text: 'The sample race stays under Trips › Races, marked as a sample. «Delete the sample» there takes it away. You find this tour in Me › Handbook.' },
  ],
  aktiv: [
    { href: '#/flow', place: 'week', target: ['section[aria-labelledby="tick-h"]'], title: 'Tick off today', text: 'One tile per sport. A tap ticks it off, a long press enters the duration, place or stopwatch.' },
    { href: '#/flow', place: 'week', target: ['section[aria-labelledby="rings-h"]', '.lay .side', '.lay'], title: 'Your week', text: 'The rings count the last 7 days: move, mindful and recovery. A rest day does not cost everything at once.' },
    { href: '#/flow/sports', place: 'week', target: ['.flow .tools', '.flow header.ph'], title: 'Activities|flow', text: 'A goal like «cycling 2× a week». You see what is on track, with its own window and season.' },
    { href: '#/flow', place: 'week', target: ['[data-pagemore]', 'details.pm', '.lay'], title: 'More in Active', text: 'Meditation, timer, stopwatch and milestones are one tap away, under the tabs on top.' },
  ],
  touren: [
    { href: '#/trips', place: 'trips', target: ['section.band', '.trips header.ph'], title: 'Your trips', text: 'Planned trips on top, then the completed and rated ones. Tap a trip to plan or pack it.' },
    { href: '#/trips', place: 'trips', target: ['.trips header.ph a', '.trips header.ph'], title: 'Upload a ride', text: 'A ride from Strava or a GPX file goes here. The km count on the bike you rode.' },
    { href: '#/pack/templates', place: 'trips', target: ['main h1'], title: 'Templates', text: 'A good trip becomes a template. The next weekend then starts with the right list.' },
    { href: '#/debrief', place: 'trips', target: ['main h1'], title: 'Rides|trips', text: 'After the trip: what was too much, what was missing. The next list gets better by itself.' },
  ],
  material: [
    { href: '#/gear', place: 'bikes', target: ['section.vhead', '.gear header'], title: 'Your gear', text: 'Number of items and the known weight. Items without weight are counted, so you can weigh them later.' },
    { href: '#/gear', place: 'bikes', target: ['.gear .tools', '.gear .toolbar', '.gear header'], title: 'Add and find', text: 'Search by name, brand or bag. «+ Item» enters something new.' },
    { href: '#/wardrobe', place: 'bikes', target: ['main h1'], title: 'Clothes|tab', text: 'Clothes by temperature. The app suggests layers for the weather of the trip.' },
    { href: '#/blocks', place: 'bikes', target: ['main h1'], title: 'Building blocks', text: 'A block is a ready package for a situation, like «Rain». One tap adds the whole package to a trip.' },
  ],
  // Paket U › Muster-Rennen (Noah «6a»): the sample race step by step
  race: [
    { href: '#/race/race-sample/prepare', place: 'trips', target: ['[data-race-box="prep-route"]', 'main h1'], title: 'The route|race', text: 'The route comes from your GPX files, one per sector. The sample has 11 sectors and made-up stops along the way.' },
    { href: '#/race/race-sample/plan', place: 'trips', target: ['[data-race-box="plan-assume"]', 'main h1'], title: 'The assumptions|race', text: 'Every number behind the plan, with its source. Change one and the whole plan recalculates.' },
    { href: '#/race/race-sample/plan', place: 'trips', target: ['[data-race-box="dayplan"]', 'main h1'], title: 'The day plan', text: 'Day by day: km, metres up, riding time, arrival and the bed. Sundays are marked.' },
    { href: '#/race/race-sample/plan', place: 'trips', target: ['[data-race-box="plan-ways"]', 'main h1'], title: 'Hotel, mixed or tent?', text: 'The three ways side by side with a recommendation. You choose; the plan follows.' },
    { href: '#/race/race-sample/plan', place: 'trips', target: ['[data-race-box="summary"]', 'main h1'], title: 'The gaps', text: 'Where there is no shop for a long time, and which days are Sundays: buy before.' },
    { href: '#/pack', place: 'trips', prep: 'raceSample', target: ['.bag-groups', '.calm-pack', 'main h1'], title: 'The packing list|race', text: 'The race is a trip: its packing list comes from your own gear, as for every tour.' },
    { href: '#/race/race-sample/ride', place: 'trips', target: ['[data-race-box="ride-bags"]', 'main h1'], title: 'What lies where', text: 'Every bag with its photo, label and weight. Tap a bag: race mode shows what lies where while you ride.' },
    { href: '#/race/race-sample/ride', place: 'trips', target: ['[data-race-box="ride-next"]', 'main h1'], title: 'On the way|race', text: 'Race mode shows only what you need on the bike: next shop, next bed, ride on or sleep.' },
    { href: '#/race/race-sample/after', place: 'trips', target: ['[data-race-box="after-sections"]', 'main h1'], title: 'After the race', text: 'Plan against what happened, per sector, your stops, recovery and the report.' },
    { href: '#/race/race-sample/plan', place: 'trips', end: true, target: ['[data-race-box="tasks"]'], title: 'Now you try', text: 'The tasks on top tick themselves. Reset makes the sample new again, Delete removes it.' },
  ],
  // «Quick Links» (Noah 28.10.2026, idea 19): pin on a card, find it in Quick Links, make it yours
  quick: [
    { href: '#/', place: 'today', target: ['[data-pinmark]', 'main h1'], title: 'Pin what you like', text: 'The small pin at the top right of a card puts it into your Quick Links. A second tap takes it out again.' },
    { href: '#/quick', place: 'quick', target: ['[data-quick-group]', 'main h1'], title: 'Your Quick Links', text: 'Everything you pinned, in groups. A tap goes straight to the spot in the app.' },
    { href: '#/quick', place: 'quick', end: true, target: ['[data-quick-editbtn]', 'main h1'], title: 'Make it yours', text: '«Edit» renames, adds a note, moves and unpins. Phone and computer keep their own pins.' },
  ],
  velos: [
    { href: '#/bikes', place: 'bikes', target: ['section.draw', '.setup', 'main h1'], title: 'Your bike|intro', text: 'The drawing shows where each bag sits on the bike. Tap a place to change it.' },
    { href: '#/bikes', place: 'bikes', target: ['section.std', '.setup'], title: 'Bags|tour', text: 'These bags come along on every new trip with this bike, with their weight.' },
    { href: '#/bikes?tab=care', place: 'bikes', target: ['section[aria-labelledby="due-h"]', '.care', 'main h1'], title: 'Care|tab', text: 'What is due: chain, brakes, tyres. A tap enters what you did, the km start again.' },
    { href: '#/bikes?tab=compare', place: 'bikes', target: ['main h1'], title: 'Equipment|intro', text: 'Every part of the bike in groups, with weight and date. «Compare» shows two bikes side by side.' },
  ],
};

/** The tour's name for buttons and the Handbook. */
export const TOUR_NAMES = { staerken: 'Tour of the strengths', app: 'Tour of the app', aktiv: 'Tour of Active', touren: 'Tour of Trips', material: 'Tour of Gear', velos: 'Tour of Bikes', race: 'Tour of the sample race', quick: 'Tour of Quick Links' };

/** How many steps a tour shows with «Step n of m» (the end card does not count). */
export const stepCount = (id) => {
  const steps = (TOURS[id] ?? []).filter((s) => !s.end);
  return steps.some((s) => s.station) ? new Set(steps.map((s) => s.station)).size : steps.length;
};

/** The number shown as «Step n of m»: the station of a tour with stations, else the step. */
export const stepNo = (id, i) => {
  const s = stepAt(id, i);
  return s?.station ?? i + 1;
};

/** The step `i` of tour `id`, or null past the end or for an unknown tour. */
export const stepAt = (id, i) => (Number.isInteger(i) && i >= 0 ? (TOURS[id]?.[i] ?? null) : null);

/** A stored run made whole: { id, step, play } or null when there is none or it does not fit any tour. */
export function runOf(v) {
  if (!v || typeof v !== 'object' || !TOURS[v.id]) return null;
  const step = Number.isInteger(v.step) && v.step >= 0 && v.step < TOURS[v.id].length ? v.step : 0;
  return { id: v.id, step, play: !!v.play };
}

/** The next run after «Next» (null after the last step) and after «Back» (never before the first). */
export const nextRun = (run) => (run && run.step + 1 < TOURS[run.id].length ? { ...run, step: run.step + 1 } : null);
export const backRun = (run) => (run ? { ...run, step: Math.max(0, run.step - 1) } : null);
/** «Skip» on a station card: on to the first step of the next station (the end card after the last one). */
export function skipRun(run) {
  if (!run) return null;
  const steps = TOURS[run.id];
  const here = steps[run.step]?.station;
  const at = steps.findIndex((s, i) => i > run.step && s.station !== here);
  return at < 0 ? null : { ...run, step: at };
}

/** The navigation link of a place, on the phone (bottom bar) and on the computer (side bar), and Me. */
export const navSelector = (place) => (place === 'me' ? 'a.me' : `nav.bottom a[data-place="${place}"], nav.places li[data-place="${place}"] > a`);

/**
 * Where the card goes: on the phone always at the bottom above the bar; on the computer under the lit part
 * when it fits, else above it; without a part (or the end card) in the middle. Numbers in CSS pixels.
 */
export function cardSpot(rect, { width, height, phone, card = 240 }) {
  if (!rect) return { mode: 'middle' };
  if (phone) return { mode: 'bottom' };
  const below = rect.y + rect.height + 18;
  if (below + card < height) return { mode: 'below', top: below, left: Math.min(Math.max(rect.x, 16), width - 396) };
  return { mode: 'above', top: Math.max(16, rect.y - 18 - card), left: Math.min(Math.max(rect.x, 16), width - 396) };
}

/* ---------- storage (localStorage: carries the reload of the playground start) ---------- */
export function readRun() {
  try {
    return runOf(JSON.parse(localStorage.getItem(RUN_KEY) ?? 'null'));
  } catch {
    return null;
  }
}
export function writeRun(run) {
  try {
    if (run) localStorage.setItem(RUN_KEY, JSON.stringify(run));
    else localStorage.removeItem(RUN_KEY);
  } catch {
    /* private mode: the tour still runs until the next reload */
  }
}

/*
 * Einzelidee 30 «Rundgang weitermachen» (996 Ideen, Noah 25.10.2026): a tour ended before its last step is
 * kept as paused, one per tour: { [id]: { step, play, at } } in localStorage PAUSE_KEY. The next start of
 * that tour offers «Go on at step n». Reaching the end (or starting from the beginning) forgets it.
 */
export const PAUSE_KEY = 'tour.paused';
/** The paused record after ending `run` early, or null when there is nothing to go on with (first step, the end). */
export function pausedOf(run, at = new Date().toISOString()) {
  if (!run || !TOURS[run.id]) return null;
  const s = stepAt(run.id, run.step);
  if (!s || s.end || run.step === 0) return null;
  return { step: run.step, play: !!run.play, at };
}
/** The paused step of tour `id` (whole), or null. */
export function pauseFor(all, id) {
  const p = all && typeof all === 'object' ? all[id] : null;
  if (!p || !TOURS[id] || !Number.isInteger(p.step) || p.step <= 0) return null;
  const s = stepAt(id, p.step);
  return s && !s.end ? { step: p.step, play: !!p.play, at: typeof p.at === 'string' ? p.at : '' } : null;
}
export function readPaused() {
  try {
    const v = JSON.parse(localStorage.getItem(PAUSE_KEY) ?? 'null');
    return v && typeof v === 'object' ? v : {};
  } catch {
    return {};
  }
}
/** Keep (p) or forget (null) the pause of tour `id`. */
export function writePaused(id, p) {
  try {
    const all = readPaused();
    if (p) all[id] = p;
    else delete all[id];
    if (Object.keys(all).length) localStorage.setItem(PAUSE_KEY, JSON.stringify(all));
    else localStorage.removeItem(PAUSE_KEY);
  } catch {
    /* private mode: nothing kept */
  }
}
