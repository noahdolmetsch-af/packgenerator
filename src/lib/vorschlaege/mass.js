/**
 * «Mehr Filter» of the tour suggestions (Noah «1a und b» 17.12.2026, sketch «Beste Tourenplanung», building block C): the size of the tour,
 * the metres up, the metres up per km, the highest point, the climbs and the ground, each group with a few clear steps and ONE choice at a time
 * (a second tap on the same step takes it back). They only narrow down, they never sort or hide anything for good; all of them are measured on
 * data that is on every tour (km, up, max, single, unpaved, paved and the climbs of anstiege.js). Pure, tests in tests/vorschlaege-mass.test.js.
 * The choices are kept with the other filters on the device (`flt.mass` = { group: step }).
 */
import { anstiegeOfTour } from './anstiege.js';

const climbCache = new WeakMap();
/** The climbs of a tour without your pace (the filter does not need the time), measured once per tour. */
const climbsOf = (t) => {
  let c = climbCache.get(t);
  if (!c) climbCache.set(t, (c = anstiegeOfTour(t)));
  return c;
};
const perKm = (t) => (t.km > 0 ? (t.up ?? 0) / t.km : 0);

/**
 * The groups and their steps. `name` and the step names are English keys for t(). `test(tour)` says whether the tour has the step.
 * Order = the order on the page: first the size, then the climbs, then the ground.
 */
export const MASS = [
  {
    key: 'km',
    name: 'Length',
    steps: [
      { key: 'k20', name: 'Up to 20 km', test: (t) => t.km <= 20 },
      { key: 'k40', name: '20 to 40 km', test: (t) => t.km > 20 && t.km <= 40 },
      { key: 'k40p', name: 'Over 40 km', test: (t) => t.km > 40 },
    ],
  },
  {
    key: 'up',
    name: 'Metres up',
    steps: [
      { key: 'u500', name: 'Up to 500 m', test: (t) => (t.up ?? 0) <= 500 },
      { key: 'u1000', name: '500 to 1000 m', test: (t) => t.up > 500 && t.up <= 1000 },
      { key: 'u1000p', name: 'Over 1000 m', test: (t) => t.up > 1000 },
    ],
  },
  {
    key: 'perkm',
    name: 'Metres up per km',
    steps: [
      { key: 'flat', name: 'Flat (under 20 m per km)', test: (t) => perKm(t) < 20 },
      { key: 'rolling', name: 'Rolling (20 to 40 m per km)', test: (t) => perKm(t) >= 20 && perKm(t) <= 40 },
      { key: 'steep', name: 'Steep (over 40 m per km)', test: (t) => perKm(t) > 40 },
    ],
  },
  {
    key: 'high',
    name: 'Highest point',
    steps: [
      { key: 'h1000', name: 'Up to 1000 m', test: (t) => t.max <= 1000 },
      { key: 'h1500', name: 'Up to 1500 m', test: (t) => t.max <= 1500 },
      { key: 'h2000', name: 'Up to 2000 m', test: (t) => t.max <= 2000 },
      { key: 'h2000p', name: 'Over 2000 m', test: (t) => t.max > 2000 },
    ],
  },
  {
    key: 'climbs',
    name: 'Climbs',
    steps: [
      { key: 'gentle', name: 'No climb steeper than 12 %', test: (t) => climbsOf(t).every((c) => c.max <= 12) },
      { key: 'short', name: 'Longest climb up to 3 km', test: (t) => climbsOf(t).every((c) => c.lengthKm <= 3) },
      { key: 'long', name: 'A climb of over 5 km', test: (t) => climbsOf(t).some((c) => c.lengthKm > 5) },
    ],
  },
  {
    key: 'ground',
    name: 'Ground',
    steps: [
      { key: 'trail', name: 'A lot of single trail (half or more)', test: (t) => (t.single ?? 0) >= 50 },
      { key: 'lowpaved', name: 'Little asphalt (20 % at most)', test: (t) => (t.paved ?? 0) <= 20 },
      { key: 'gravel', name: 'Mostly gravel and paths (70 % or more)', test: (t) => (t.unpaved ?? 0) >= 70 },
    ],
  },
];

const stepOf = (group, key) => MASS.find((g) => g.key === group)?.steps.find((s) => s.key === key) ?? null;

/** The choices as they are kept: only known groups with a known step (anything else is ignored). */
export function massOf(value) {
  const out = {};
  if (!value || typeof value !== 'object' || Array.isArray(value)) return out;
  for (const g of MASS) if (typeof value[g.key] === 'string' && stepOf(g.key, value[g.key])) out[g.key] = value[g.key];
  return out;
}

/** Take a step (or take it back with a second tap): a new object. */
export const withStep = (mass, group, key) => {
  const cur = massOf(mass);
  if (cur[group] === key) delete cur[group];
  else if (stepOf(group, key)) cur[group] = key;
  return cur;
};

/** How many groups have a choice. */
export const massCount = (mass) => Object.keys(massOf(mass)).length;

/** The test for the filters: true when the tour has every chosen step, or null when nothing is chosen (so the page adds no test). */
export function massFn(mass) {
  const chosen = Object.entries(massOf(mass)).map(([g, k]) => stepOf(g, k));
  return chosen.length ? (tour) => chosen.every((s) => s.test(tour)) : null;
}

/** For each step the number of tours that have it (so the page can show only steps that lead somewhere). */
export function massCounts(tours = []) {
  const out = {};
  for (const g of MASS) for (const s of g.steps) out[`${g.key}.${s.key}`] = tours.filter((t) => s.test(t)).length;
  return out;
}

/** The names of the chosen steps in the order of the page, as English keys (for the line over the list). */
export const massNames = (mass) => Object.entries(massOf(mass)).map(([g, k]) => stepOf(g, k).name);
