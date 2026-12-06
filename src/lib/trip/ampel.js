/**
 * «Tour-Ampel» (Noah 05.11.2026, Touren 3a): before a trip, one small card on Pack: is it packed, does the
 * weather fit the list, is the bike in order, are the devices charged. Each line has a calm tone and a
 * tap to the place that fixes it. Observation only: nothing is blocked, nothing is mandatory.
 *
 * Pure functions, tested in tests/ampel.test.js. Texts are English keys for t().
 *
 * tone: 'ok' (green), 'wait' (yellow, still to do), 'stop' (red, soon and still open), 'none' (grey, no data),
 * 'tip' (grey, a suggestion that does not change the headline).
 */

/** Whole days between two YYYY-MM-DD days (calendar arithmetic, no 864e5 on timestamps). */
export function daysBetween(from, to) {
  const a = Date.UTC(+from.slice(0, 4), +from.slice(5, 7) - 1, +from.slice(8, 10));
  const b = Date.UTC(+to.slice(0, 4), +to.slice(5, 7) - 1, +to.slice(8, 10));
  return Math.round((b - a) / 864e5);
}

/** Does the card show for this trip? A planned trip that has not started and has something on its list. */
export function ampelShows(trip, stats, today) {
  if (!trip || trip.skipped || trip.finished || trip.status === 'done') return false;
  if (typeof trip.startDate !== 'string' || trip.startDate.slice(0, 10) < today) return false;
  return !!stats?.count;
}

/**
 * The lines. in: { trip, stats, today, forecast: bool (has a forecast for the trip days), wxGap: bool,
 * care: { due, late, nodata, open } | null (null = no bike trip), charged: { done, total } | null,
 * dazu: { n, name } | null (things missing that belong with something on the list, `name` the first one; pack/dazu.js) }.
 * griff: { n, name } | null (things you reach for on the way that lie deep in a bag, `name` the first one; pack/griff.js).
 * tasche: { n, name } | null (things you keep putting into another bag than their usual one, `name` the first one; pack/taschelernen.js).
 * wear: { n, name, now } | null (parts of the bike that reach the end of their life before or on the trip, `name` the first one, `now`: it is already
 *   at the end; wear.js wearForTrip, «Verschleiss»; a part without a known life says nothing). Never red: it is a hint to plan the change.
 * → [{ key, tone, text, vars, act }]  act = what a tap does ('pack' | 'weather' | 'place' | 'bike' | 'power' | 'dazu' | 'griff' | 'tasche' | 'wear' | null)
 */
export function ampelRows({ trip, stats, today, forecast = false, wxGap = false, care = null, charged = null, dazu = null, griff = null, tasche = null, wear = null }) {
  const rows = [];
  const left = daysBetween(today, trip.startDate.slice(0, 10));

  // 1. packed
  const total = stats.count;
  const pct = Math.floor((stats.packed / total) * 100);
  const packTone = pct >= 100 ? 'ok' : pct >= 70 || left > 2 ? 'wait' : 'stop';
  rows.push({ key: 'pack', tone: packTone, text: pct >= 100 ? 'Everything is packed' : 'Packed {n} %', vars: { n: pct }, act: pct >= 100 ? null : 'pack' });

  // 2. weather
  if (!forecast) rows.push({ key: 'weather', tone: 'none', text: 'No forecast for these days yet', vars: {}, act: 'place' });
  else if (wxGap) rows.push({ key: 'weather', tone: 'wait', text: 'The forecast differs from your list', vars: {}, act: 'weather' });
  else rows.push({ key: 'weather', tone: 'ok', text: 'The weather fits your list', vars: {}, act: null });

  // 3. bike (only a trip with a bike)
  if (care) {
    const n = (care.due ?? 0) + (care.open ?? 0);
    if (n > 0) rows.push({ key: 'bike', tone: care.late ? 'stop' : 'wait', text: n === 1 ? 'Bike: 1 thing to do' : 'Bike: {n} things to do', vars: { n }, act: 'bike' });
    else if (care.nodata) rows.push({ key: 'bike', tone: 'none', text: 'Bike: no check recorded yet', vars: {}, act: 'bike' });
    else rows.push({ key: 'bike', tone: 'ok', text: 'Bike: nothing due', vars: {}, act: null });
  }

  // 3b. «Verschleiss» (Noah 06.12.2026 «1-4a», ChatGPT-Ideen): a part that wears out before or on the trip; only when there is one
  if (care && wear?.n > 0) {
    if (wear.n === 1) rows.push({ key: 'wear', tone: 'wait', text: wear.now ? 'Wear: {name} is at the end of its life' : 'Wear: {name} runs out on this trip', vars: { name: wear.name }, act: 'wear' });
    else rows.push({ key: 'wear', tone: 'wait', text: 'Wear: {n} parts run out before or on this trip', vars: { n: wear.n }, act: 'wear' });
  }

  // 4. devices
  if (charged?.total) {
    const full = charged.done >= charged.total;
    rows.push({ key: 'power', tone: full ? 'ok' : 'wait', text: full ? 'Devices charged' : 'Charged {done} of {total} devices', vars: { done: charged.done, total: charged.total }, act: full ? null : 'power' });
  }

  // 5. «Dazu nötig» (Noah 23.11.2026 «G1»): the small thing that belongs with something on the list; only when one is missing
  if (dazu?.n > 0) rows.push({ key: 'dazu', tone: 'wait', text: dazu.n === 1 ? 'Needed with it: {name} is missing' : 'Needed with it: {n} things are missing', vars: { n: dazu.n, name: dazu.name }, act: 'dazu' });

  // 6. «Griffbereit» (Noah 23.11.2026 «G3»): food, rain gear or a marked thing that lies out of reach on the bike; only when there is one
  if (griff?.n > 0) rows.push({ key: 'griff', tone: 'wait', text: griff.n === 1 ? 'Within reach: {name} lies deep in a bag' : 'Within reach: {n} things lie deep in a bag', vars: { n: griff.n, name: griff.name }, act: 'griff' });

  // 7. «Tasche lernen» (Noah 23.11.2026 «3a»): an item you keep putting into another bag than its usual one; only when there is one
  if (tasche?.n > 0) rows.push({ key: 'tasche', tone: 'tip', text: tasche.n === 1 ? 'Usual bag: you often pack {name} elsewhere' : 'Usual bag: {n} things you often pack elsewhere', vars: { n: tasche.n, name: tasche.name }, act: 'tasche' });
  return rows;
}

/** The headline of the card from its lines (English key). */
export function ampelHead(rows) {
  if (rows.some((r) => r.tone === 'stop')) return 'Not ready yet';
  if (rows.some((r) => r.tone === 'wait')) return 'Almost ready';
  return 'Ready to go';
}
