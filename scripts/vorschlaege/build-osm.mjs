// «Tourenvorschläge» (Noah 29.11.2026 «1a» first Thurgau, «2a» fitness level estimated): tours from OpenStreetMap route relations (route=mtb)
// whose start lies in the canton, as src/lib/vorschlaege/data/osm.js. Heights: swisstopo (api3 profile service). Run when needed:
//   NODE_USE_ENV_PROXY=1 node scripts/vorschlaege/build-osm.mjs <canton, e.g. TG> <relation id> [more ids …]
// Data © OpenStreetMap contributors (ODbL), heights © swisstopo.
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { stitch, lengthM, resample, climbOf, surfaceClass, condEstimate, waysOf, nearestWay } from '../../src/lib/vorschlaege/osmtour.js';
import { pointAtKm } from '../../src/lib/spur/kmmarks.js';
import { lv95 } from '../../src/lib/vorschlaege/karte.js';
import { crowKm, ZURICH_HB } from '../../src/lib/vorschlaege/anreise.js';

const OVERPASS = ['https://overpass.osm.ch/api/interpreter', 'https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter'];
const OUT = new URL('../../src/lib/vorschlaege/data/osm.js', import.meta.url);
const [canton = 'TG', ...ids] = process.argv.slice(2);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function overpass(q) {
  let last;
  for (let round = 0; round < 6; round++) {
    for (const url of OVERPASS) {
      try {
        const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: `data=${encodeURIComponent(q)}`, signal: AbortSignal.timeout(100000) });
        if (!res.ok) throw new Error(`${url} ${res.status}`);
        return await res.json();
      } catch (e) { last = e; await sleep(2000); }
    }
    await sleep(15000 * (round + 1));
  }
  throw last;
}
async function cantonOf([lat, lon]) {
  const [E, N] = lv95(lat, lon);
  const u = `https://api3.geo.admin.ch/rest/services/api/MapServer/identify?geometryType=esriGeometryPoint&geometry=${E},${N}&imageDisplay=100,100,96&mapExtent=${E - 50},${N - 50},${E + 50},${N + 50}&tolerance=2&layers=all:ch.swisstopo.swissboundaries3d-kanton-flaeche.fill&sr=2056&returnGeometry=false`;
  const j = await (await fetch(u)).json();
  return j.results?.[0]?.attributes?.ak ?? null;
}
async function heights(line, ds = 100) {
  const total = lengthM(line);
  const n = Math.floor(total / ds) + 1;
  const pts = Array.from({ length: n }, (_, i) => pointAtKm(line.map((p) => [p.lat, p.lon]), (i * ds) / 1000));
  const out = [];
  for (let from = 0; from < n; from += 90) {
    const part = pts.slice(Math.max(0, from - 1), from + 90);
    const geom = JSON.stringify({ type: 'LineString', coordinates: part.map(([la, lo]) => lv95(la, lo).map(Math.round)) });
    const body = new URLSearchParams({ geom, sr: '2056', nb_points: String(part.length), distinct_points: 'true' });
    const res = await fetch(`https://api3.geo.admin.ch/rest/services/profile.json?${body}`);
    if (!res.ok) throw new Error(`profile ${res.status}`);
    const prof = (await res.json()).map((p) => ({ d: p.dist, a: p.alts.COMB ?? p.alts.DTM25 }));
    // the sampled points are the vertices: take the height at each vertex' distance (0 for the first)
    let run = 0;
    const dists = part.map(([la, lo], i) => (i ? (run += crowKm(part[i - 1], [la, lo]) * 1000) : 0));
    const at = (d) => {
      let k = prof.findIndex((p) => p.d >= d);
      if (k <= 0) return prof[0].a;
      const a = prof[k - 1], b = prof[k];
      return b.d === a.d ? b.a : a.a + ((b.a - a.a) * (d - a.d)) / (b.d - a.d);
    };
    const vals = dists.map(at).map((v) => Math.round(v));
    out.push(...(from ? vals.slice(1) : vals));
    await sleep(300);
  }
  return out;
}

const have = {};
if (existsSync(OUT)) {
  const m = readFileSync(OUT, 'utf8').match(/export default (\[[\s\S]*\]);/);
  if (m) for (const t of JSON.parse(m[1])) have[t.id] = t;
}
for (const id of ids) {
  const j = await overpass(`[out:json][timeout:90];relation(${id});out geom;`);
  const rel = j.elements[0];
  const { line, used, total, how } = stitch(rel.members);
  const lenM = Math.round(lengthM(line));
  const tag = parseFloat(String(rel.tags.distance ?? '').replace(',', '.'));
  console.log(id, rel.tags.name, `pieces ${used}/${total} ${how}`, `${(lenM / 1000).toFixed(1)} km`, `tag ${tag || '?'}`);
  const ll = line.map((p) => [p.lat, p.lon]);
  // the canton of the route: the canton of most of 12 points along it; it is taken in when `canton` has at least a quarter of them
  const seen = {};
  for (let i = 0; i < 12; i++) {
    const c = await cantonOf(pointAtKm(ll, (lenM / 1000) * (i / 11)));
    if (c) seen[c] = (seen[c] ?? 0) + 1;
  }
  const home = Object.entries(seen).sort((x, y) => y[1] - x[1])[0]?.[0];
  console.log('  cantons', JSON.stringify(seen));
  if ((seen[canton] ?? 0) < 3) { console.log('  skipped: not in', canton); continue; }
  const ele = await heights(line);
  const { up, down } = climbOf(ele);
  // the ground: ways within 30 m of the line (one question, about 300 points), nearest piece per sample
  const dense = resample(line, 300);
  const wq = `[out:json][timeout:90];way(around:30,${dense.map((p) => p.join(',')).join(',')})["highway"];out tags geom;`;
  const ways = waysOf(await overpass(wq));
  let cls = '';
  for (let i = 0; i < ele.length; i++) {
    const p = pointAtKm(ll, (i * 100) / 1000);
    const w = nearestWay(ways, p, 40);
    cls += w ? surfaceClass(w.tags) : 'p';
  }
  const share = (c) => Math.round((100 * cls.split(c).length - 100) / cls.length);
  const km = Math.round(lenM / 100) / 10;
  const closed = crowKm(ll[0], ll.at(-1)) < 1.5;
  const stageNr = /Etappe\s*(\d+)/i.exec(rel.tags.name ?? '')?.[1];
  have[`osm-${id}`] = {
    id: `osm-${id}`, src: 'osm', rel: Number(id),
    title: (rel.tags.name ?? `Route ${id}`).replace(/\s+-\s+/, ', '),
    region: home.toLowerCase(), kind: closed ? 'loop' : 'oneway', km, up, down,
    cond: condEstimate(km, up), est: true, tech: null, lenM, max: Math.max(...ele), min: Math.min(...ele),
    dz: Math.round(crowKm(ll[0], [ZURICH_HB.lat, ZURICH_HB.lon])),
    single: share('s'), unpaved: share('u'), paved: share('p'),
    line: resample(line, 140), ele, cls,
    ...(rel.tags.operator ? { by: rel.tags.operator } : {}),
    ...(stageNr ? { stage: Number(stageNr) } : {}),
  };
  console.log('  ->', have[`osm-${id}`].title, km, 'km', up, 'm', have[`osm-${id}`].cond, `s${share('s')} u${share('u')} p${share('p')}`);
}
const list = Object.values(have).sort((a, b) => a.dz - b.dz || a.id.localeCompare(b.id));
writeFileSync(OUT, `// Written by scripts/vorschlaege/build-osm.mjs: tours from OpenStreetMap route relations (© OpenStreetMap contributors, ODbL; heights © swisstopo).\n// Same fields as netz.js, plus src: 'osm', rel (the relation), est: true (the fitness level is estimated), no official «tech».\nexport default ${JSON.stringify(list)};\n`);
console.log('written', list.length);
