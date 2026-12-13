/**
 * «Sanduhr genauer» (Noah «5a» 13.12.2026): the sand of the hourglass follows the VOLUME of the glass, not a straight line.
 * Every glass is a profile: the half width w(d) of a chamber at the distance d from the neck (0 … CH). The two chambers are mirror
 * images, the neck sits at y = 100 of the drawing (viewBox 0 0 124 200, centre x = 62). The sand a glass holds is a fixed volume V;
 * at the fraction f of the time (0 … 1) the top has V·(1-f), the bottom V·f. The top surface dips like a funnel while the sand runs,
 * the bottom piles up under the stream like a cone. Pure and tested (tests/medglass.test.js).
 */
export const NECK_Y = 100;
export const CX = 62;
/** the height of one chamber (neck to floor) */
export const CH = 88;
const STEPS = 220;

/** the half width of the chamber at the distance d from the neck, for each glass */
export const GLASS_SHAPES = {
  // the classic one: wide shoulders, a bulb that narrows to the neck
  classic: { max: 46, w: (d) => 4 + 42 * Math.pow(d / CH, 0.62) },
  // slim: narrower, straighter walls
  slim: { max: 34, w: (d) => 4 + 30 * Math.pow(d / CH, 0.8) },
  // two round bulbs
  round: { max: 46, w: (d) => 4 + 42 * Math.sqrt(Math.max(0, 1 - Math.pow((d - 44) / 44, 2))) },
};
export const GLASS_IDS = Object.keys(GLASS_SHAPES);

const tables = new Map();
/** cumulative volume V(d) (cross-section π·w², in drawing units), sampled; cached per shape */
function table(id) {
  if (tables.has(id)) return tables.get(id);
  const shape = GLASS_SHAPES[id] ?? GLASS_SHAPES.classic;
  const cum = [0];
  for (let i = 1; i <= STEPS; i++) {
    const d0 = ((i - 1) / STEPS) * CH;
    const d1 = (i / STEPS) * CH;
    const dm = (d0 + d1) / 2;
    cum.push(cum[i - 1] + Math.PI * shape.w(dm) ** 2 * (d1 - d0));
  }
  const t = { shape, cum, total: cum[STEPS] };
  tables.set(id, t);
  return t;
}
/** the volume between the neck and the distance d */
function volTo(t, d) {
  const x = Math.min(CH, Math.max(0, d)) / CH * STEPS;
  const i = Math.min(STEPS - 1, Math.floor(x));
  return t.cum[i] + (t.cum[i + 1] - t.cum[i]) * (x - i);
}
/** the distance d at which the volume from the neck is v (bisection, the volume only grows) */
function distFor(t, v) {
  let lo = 0;
  let hi = CH;
  for (let k = 0; k < 40; k++) {
    const mid = (lo + hi) / 2;
    if (volTo(t, mid) < v) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

/** The share of the chamber the sand fills at the start (a little air at the top, like a real glass). */
export const FILL = 0.9;

/** The outline of a glass as a closed path: top left down to the neck and the floor, along the floor, up the right wall. */
export function glassOutline(id = 'classic') {
  const { shape } = table(id);
  const n = 48;
  const ds = Array.from({ length: n + 1 }, (_, i) => (i / n) * CH);
  const pts = [
    ...ds.slice().reverse().map((d) => [CX - shape.w(d), NECK_Y - d]), // top left … neck
    ...ds.slice(1).map((d) => [CX - shape.w(d), NECK_Y + d]), // neck … bottom left
    ...ds.slice().reverse().map((d) => [CX + shape.w(d), NECK_Y + d]), // bottom right … neck
    ...ds.slice(1).map((d) => [CX + shape.w(d), NECK_Y - d]), // neck … top right
  ];
  return `M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L')} Z`;
}

/**
 * The sand at the fraction f of the time. Returns the numbers the drawing needs:
 *  top: { y, dip }  — the surface of the top sand at the wall (y) and how deep the funnel dips in the middle
 *  bottom: { y, peak } — the surface of the bottom sand at the wall (y) and how high the cone stands in the middle
 *  volTop, volBottom — the sand volumes (for the tests), their sum is constant
 */
export function sandLevels(id, f) {
  const t = table(id);
  const fr = Math.min(1, Math.max(0, Number(f) || 0));
  const V = t.total * FILL;
  const vTop = V * (1 - fr);
  const vBot = V * fr;
  // the funnel dip and the cone: they grow after the start and fade at the end
  const ease = (x) => Math.min(1, Math.max(0, x));
  // top: the flat-equivalent level d (volume from the neck up to d equals vTop plus the volume the dip takes away)
  let dip = 0;
  let dTop = distFor(t, vTop);
  if (vTop > 0) {
    for (let k = 0; k < 4; k++) {
      const w = t.shape.w(dTop);
      dip = Math.min(9, w * 0.4) * ease(fr / 0.2) * ease((1 - fr) / 0.15);
      const lost = (Math.PI * w * w * dip) / 3; // a cone-shaped hollow
      dTop = distFor(t, vTop + lost);
    }
  } else dTop = 0;
  // bottom: the flat-equivalent level from the floor up; the cone stands on it
  const dBot = distFor(t, t.total - vBot); // the sand lies from d = dBot out to the floor (CH)
  const wb = t.shape.w(dBot);
  const peak = Math.min(10, wb * 0.45) * ease(fr / 0.05) * ease((1 - fr) / 0.1 + 0.15);
  return {
    top: { y: NECK_Y - dTop, dip },
    bottom: { y: NECK_Y + dBot, peak },
    volTop: vTop,
    volBottom: vBot,
    total: V,
    // the flat level of the top sand without the dip (for the tests: the volume is exact)
    flatTop: distFor(t, vTop),
    flatBottom: dBot,
    volume: (d0, d1) => volTo(t, d1) - volTo(t, d0),
  };
}

/** The drawing of the sand: two paths for the top and the bottom sand, and where the stream ends. */
export function sandPaths(id, f) {
  const s = sandLevels(id, f);
  const x0 = -2;
  const x1 = 126;
  const top = s.volTop > 0 ? `M${x0} ${s.top.y.toFixed(2)} Q${CX} ${(s.top.y + 2 * s.top.dip).toFixed(2)} ${x1} ${s.top.y.toFixed(2)} L${x1} ${NECK_Y + 1} L${x0} ${NECK_Y + 1} Z` : '';
  const edge = s.bottom.y + s.bottom.peak / 2;
  const bottom = s.volBottom > 0 ? `M${x0} 202 L${x0} ${edge.toFixed(2)} Q${CX} ${(edge - 2 * s.bottom.peak).toFixed(2)} ${x1} ${edge.toFixed(2)} L${x1} 202 Z` : '';
  return { top, bottom, streamTo: edge - s.bottom.peak / 2 };
}
