#!/usr/bin/env node
/**
 * «Neuland» Seen (Noah «1a» 23.12.2026, Thread «Seen-Challenge und Sammeln in der App»): builds
 * src/lib/neuland/data/lakes-osm.js, the named lakes, reservoirs and ponds of Switzerland from OpenStreetMap.
 * Runs by hand, never in the app build; the output file is committed (about 1100 places, a small own chunk).
 *
 *   node scripts/neuland/build-seen.mjs <scratch folder>
 *
 * The scratch folder keeps the raw answers (osm.json, heights.json), so a second run needs no network.
 * Sources: OpenStreetMap (ODbL, © OpenStreetMap-Mitwirkende) through the Overpass server of OSM Switzerland;
 * heights without an `ele` tag from the height service of swisstopo (free, no key).
 * What it does: one row per lake [name, lat, lon, r, canton, ele, osmId, minor]; places that the 22 shapes and the 39 hand
 * made points of Neuland already hold are left out (same name, inside a shape, or a hand made point nearby), parts of the
 * same lake count once, and `r` is the radius of a circle around the middle that matches the lake (a route within r + 300 m
 * counts as «passed by»). `minor` = 1 for the small ones (under 0.1 km² and not in Wikipedia/Wikidata): shown only on request.
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { decodeRing, bboxOf, inRings, gridOf, areaAt, km, ringsKm } from '../../src/lib/neuland/geo.js';

const scratch = process.argv[2];
if (!scratch) {
  console.error('usage: node scripts/neuland/build-seen.mjs <scratch folder>');
  process.exit(1);
}
mkdirSync(scratch, { recursive: true });
const HERE = dirname(fileURLToPath(import.meta.url));
const DATA = join(HERE, '../../src/lib/neuland/data');
const OUT = join(DATA, 'lakes-osm.js');
const SERVERS = ['https://overpass.osm.ch/api/interpreter', 'https://overpass-api.de/api/interpreter'];

const QUERY = `[out:json][timeout:150];
area["ISO3166-1"="CH"][admin_level="2"]->.a;
(
  nwr(area.a)["natural"="water"]["water"~"^(lake|reservoir)$"]["name"];
  nwr(area.a)["natural"="water"][!"water"]["name"~"(see$|See$|[Ss]ee |^Lac |^Lago |^Lai |^Lej |^Laghetto|^Lagh|weiher$|Weiher$)"];
);
out tags bb;`;

async function askOsm() {
  const file = join(scratch, 'osm.json');
  if (existsSync(file)) return JSON.parse(readFileSync(file, 'utf8'));
  for (const url of SERVERS) {
    try {
      const res = await fetch(url, { method: 'POST', body: new URLSearchParams({ data: QUERY }) });
      if (!res.ok) throw new Error(String(res.status));
      const json = await res.json();
      writeFileSync(file, JSON.stringify(json));
      return json;
    } catch (err) {
      console.error(url, String(err));
    }
  }
  throw new Error('no Overpass server answered');
}

/** WGS84 → LV95 (the approximate formulas of swisstopo, good to about a metre). */
function lv95(lat, lon) {
  const p = (lat * 3600 - 169028.66) / 10000;
  const l = (lon * 3600 - 26782.5) / 10000;
  const e = 2600072.37 + 211455.93 * l - 10938.51 * l * p - 0.36 * l * p * p - 44.54 * l ** 3;
  const n = 1200147.07 + 308807.95 * p + 3745.25 * l * l + 76.63 * p * p - 194.56 * l * l * p + 119.79 * p ** 3;
  return [e, n];
}

async function heights(list) {
  const file = join(scratch, 'heights.json');
  const have = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {};
  const todo = list.filter((x) => have[x.key] == null);
  let next = 0;
  async function worker() {
    while (next < todo.length) {
      const x = todo[next++];
      const [e, n] = lv95(x.lat, x.lon);
      for (let tries = 0; tries < 3; tries++) {
        try {
          const res = await fetch(`https://api3.geo.admin.ch/rest/services/height?easting=${e.toFixed(1)}&northing=${n.toFixed(1)}&sr=2056`);
          const h = Number((await res.json()).height);
          have[x.key] = Number.isFinite(h) ? Math.round(h) : 0;
          break;
        } catch {
          have[x.key] = 0;
        }
      }
    }
  }
  await Promise.all(Array.from({ length: 6 }, worker));
  writeFileSync(file, JSON.stringify(have));
  return have;
}

// the same writing as slug() in src/lib/neuland/neuland.js (that file needs the app's text helper, so it is not imported here)
const slug = (s) =>
  String(s ?? '')
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
const norm = (s) => slug(s).replace(/-/g, '');
// technical basins and tanks are no lakes to visit
const TECHNICAL = /becken|bassin|acquedotto|l[öo]schwasser|reservoir(?!.*(lac|see))|r[ée]servoir d|pumpspeicher|kl[äa]r|r[üu]ckhalte|vasca|depurat|wasserreservoir|^[\d'’ ]+\s*(l|m3|m³)$|^\d/i;
// big lakes that the shapes of Neuland hold under another name or only for the Swiss part
const ALIASES = new Set(['lagodilugano', 'leleman', 'lacleman', 'lakeconstance']);
const GENERIC = /^(r[ée]servoir|bassin|bacino|speicher|weiher|see|lac|lago|teich|etang|étang|pond|grundle)$/i;

async function main() {
  const osm = await askOsm();
  const cantons = decodeAreas(await load('cantons.js'));
  const cGrid = gridOf(cantons, 0.1);
  const shapes = decodeAreas(await load('lakes-shapes.js'));
  const small = (await load('lakes-points.js')).default; // [name, lat, lon, r, canton]
  const builtNames = new Set([...shapes.map((s) => norm(s.name)), ...small.map((p) => norm(p[0]))]);

  // one candidate per element
  const rows = [];
  for (const el of osm.elements) {
    const tags = el.tags ?? {};
    const name = String(tags.name ?? '').trim().replace(/\s+/g, ' ');
    // a way or a relation has a box (its middle is the middle of the box); a single point (a node) has none, its size stays small
    const b = el.bounds;
    const c = Number.isFinite(el.lat) ? { lat: el.lat, lon: el.lon } : b ? { lat: (b.minlat + b.maxlat) / 2, lon: (b.minlon + b.maxlon) / 2 } : null; // the middle of the box
    if (!name || GENERIC.test(name) || TECHNICAL.test(name) || !c) continue;
    const w = b ? (b.maxlon - b.minlon) * 111.2 * Math.cos((c.lat * Math.PI) / 180) : 0;
    const h = b ? (b.maxlat - b.minlat) * 111.2 : 0;
    rows.push({
      key: `${el.type[0]}${el.id}`,
      name,
      lat: c.lat,
      lon: c.lon,
      w,
      h,
      area: ((w * h * Math.PI) / 4) * 0.9, // the lake fills about 70 % of its box: a rough size is enough for «small»
      wiki: !!(tags.wikidata || tags.wikipedia),
      ele: Number.isFinite(parseFloat(tags.ele)) ? Math.round(parseFloat(tags.ele)) : null,
    });
  }

  // leave out what Neuland already has
  const keep = rows.filter((r) => {
    if (builtNames.has(norm(r.name)) || ALIASES.has(norm(r.name))) return false;
    if (shapes.some((s) => areaAt(r.lon, r.lat, [s], () => [0]) === 0)) return false;
    if (small.some((p) => km([r.lat, r.lon], [p[1], p[2]]) < 1.2)) return false;
    return true;
  });

  // parts of one lake count once: the same name within 2 km, the biggest part stays
  keep.sort((a, b) => b.area - a.area);
  const out = [];
  for (const r of keep) {
    if (out.some((o) => norm(o.name) === norm(r.name) && km([o.lat, o.lon], [r.lat, r.lon]) < 2)) continue;
    out.push(r);
  }

  const hs = await heights(out.filter((r) => r.ele == null));
  const lines = out
    .map((r) => {
      const ele = r.ele ?? hs[r.key] ?? 0;
      const rad = Math.min(3, Math.max(0.1, Math.sqrt(Math.max(r.w, 0.05) * Math.max(r.h, 0.05)) / 2));
      let kt = areaAt(r.lon, r.lat, cantons, cGrid);
      if (kt < 0) {
        let best = 0;
        let bd = Infinity;
        cantons.forEach((cn, i) => {
          const d = ringsKm([r.lat, r.lon], cn.rings);
          if (d < bd) ((bd = d), (best = i));
        });
        kt = best;
      }
      const minor = r.area < 0.1 && !r.wiki ? 1 : 0;
      return [r.name, Math.round(r.lat * 1e4) / 1e4, Math.round(r.lon * 1e4) / 1e4, Math.round(rad * 100) / 100, cantons[kt].id, ele, r.key, minor];
    })
    .sort((a, b) => a[0].localeCompare(b[0], 'de') || a[6].localeCompare(b[6]));

  const major = lines.filter((l) => !l[7]).length;
  const body = lines.map((l) => `  ${JSON.stringify(l)}`).join(',\n');
  writeFileSync(
    OUT,
    `/*
 * «Neuland» Seen: the named lakes, reservoirs and ponds of Switzerland that the 22 shapes (lakes-shapes.js) and the hand made
 * points (lakes-points.js) do not hold. Generated by scripts/neuland/build-seen.mjs; do not edit by hand.
 * Source: © OpenStreetMap-Mitwirkende (ODbL); heights without an ele tag: swisstopo height service. Full sources: ./QUELLEN.md
 * Format: [name, lat, lon, radius km, canton, height m (0: unknown), OpenStreetMap id, minor (1: under 0.1 km², not in Wikipedia)].
 * The item id is 'lo-' + the OpenStreetMap id (lo-w4245438), so it stays the same when a name or a position is corrected.
 * ${lines.length} places, ${major} of them not minor.
 */
export default [
${body}
];
`,
  );
  console.log(`${lines.length} lakes, ${major} not minor, ${lines.filter((l) => l[5] >= 1500).length} from 1500 m`);
}

async function load(file) {
  return import(join(DATA, file));
}
function decodeAreas(mod) {
  const d = mod.default;
  return d.items.map((it) => {
    const rings = it.rings.map((r) => decodeRing(r, d.q));
    return { id: it.id, name: it.name, rings, bbox: bboxOf(rings) };
  });
}
main().catch((err) => {
  console.error(err);
  process.exit(1);
});
