/**
 * The avalanche parts of «Tour planen» (Noah 18.12.2026 «1a 2a 3a 4a 5a», brochure «Achtung Lawinen 2026» of the Kern-Ausbildungsteam
 * «Lawinenprävention Schneesport», © 2026): the five avalanche problems as chips with a short tip in our own words, and six points «Before the tour».
 * The app never rates a slope or a day (no traffic light, no go/no-go): the person reads the bulletin and decides. Saved in trip.ski.plan
 * as `problems` (ids) and `pre` (ids), both only lists of ids.
 */
export const PROBLEMS = [
  { id: 'new', name: 'New snow', tip: 'New snow needs time to settle. Look at snowfall, wind and temperature of the last days.' },
  { id: 'drift', name: 'Drifted snow', tip: 'Snow moved by the wind lies on the side away from the wind, often behind ridges and in hollows. The bulletin names the slopes.' },
  { id: 'wet', name: 'Wet snow', tip: 'With warmth and sun the snow gets wet and heavy. An early start helps to be down in time.' },
  { id: 'old', name: 'Old snow', tip: 'Weak layers deep in the snowpack can react long after a snowfall. The bulletin says where they are.' },
  { id: 'glide', name: 'Gliding snow', tip: 'On steep, smooth ground such as grass or slabs the whole snowpack can glide. Cracks in the snow are a sign.' },
];

export const PRE_CHECKS = [
  { id: 'bulletin', name: 'Avalanche bulletin read' },
  { id: 'map', name: 'Route looked at on a map' },
  { id: 'keys', name: 'Key spots known' },
  { id: 'decide', name: 'Decision points and an alternative noted' },
  { id: 'time', name: 'Time needed and turnaround time worked out' },
  { id: 'head', name: 'Route in my head' },
];

export const SOURCE = 'After the leaflet «Achtung Lawinen 2026», Kern-Ausbildungsteam «Lawinenprävention Schneesport» (own short words).';

const ids = (all) => new Set(all.map((x) => x.id));

/** Toggles an id in a list; unknown ids are dropped, the order of the catalogue is kept. */
export function toggleId(list, id, all) {
  const known = ids(all);
  const set = new Set((list ?? []).filter((x) => known.has(x)));
  if (!known.has(id)) return [...set];
  if (set.has(id)) set.delete(id);
  else set.add(id);
  return all.map((x) => x.id).filter((x) => set.has(x));
}

/** How many of the six points are ticked: { done, total }. */
export function preCount(plan) {
  const known = ids(PRE_CHECKS);
  return { done: (plan?.pre ?? []).filter((x) => known.has(x)).length, total: PRE_CHECKS.length };
}

/** The problems of the plan with their text, in the order of the catalogue. */
export const problemsOf = (plan) => PROBLEMS.filter((p) => (plan?.problems ?? []).includes(p.id));

/** The eight aspects of the bulletin (the direction a slope faces), as a catalogue for toggleId. */
export const ASPECTS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'].map((id) => ({ id }));

/** The height from the bulletin as a whole number of metres, or null (empty, no number, under 0 or over 5000). */
export function zoneHeight(value) {
  const n = Number(String(value ?? '').replace(/[^\d]/g, ''));
  return String(value ?? '').trim() && Number.isFinite(n) && n > 0 && n <= 5000 ? Math.round(n) : null;
}
