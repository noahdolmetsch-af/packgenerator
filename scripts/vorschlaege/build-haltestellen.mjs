// «Tourenvorschläge» Fahrplan (Noah 29.11.2026 «5a»): the nearest stop at the start (and the end) of every tour, from transport.opendata.ch.
// Run once when the tours change:  node scripts/vorschlaege/build-haltestellen.mjs
// The app sends only the NAME of a stop to the timetable, never a coordinate; the names are looked up here, at build time, from the public
// coordinates of the tours. Key = «lat,lon» rounded to 4 decimals; value = [name, metres from the point, 't' train / 'o' other].
import { writeFileSync, existsSync, readFileSync } from 'node:fs';
import TOURS from '../../src/lib/vorschlaege/data/netz.js';
import MORE from '../../src/lib/vorschlaege/data/netz-mehr.js';

const OUT = new URL('../../src/lib/vorschlaege/data/haltestellen.js', import.meta.url);
const key = (p) => `${p[0].toFixed(4)},${p[1].toFixed(4)}`;
const points = new Map();
for (const t of [...TOURS, ...MORE]) {
  const l = t.line ?? [];
  if (l.length) points.set(key(l[0]), l[0]);
  if (l.length && t.kind !== 'loop') points.set(key(l.at(-1)), l.at(-1));
}
const have = {};
if (existsSync(OUT)) {
  const m = readFileSync(OUT, 'utf8').match(/export default (\{[\s\S]*\});/);
  if (m) Object.assign(have, JSON.parse(m[1]));
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let n = 0;
for (const [k, p] of points) {
  if (have[k]) continue;
  for (let attempt = 0; attempt < 4 && !have[k]; attempt++) {
    try {
      const res = await fetch(`https://transport.opendata.ch/v1/locations?x=${p[0]}&y=${p[1]}&type=station`);
      if (!res.ok) throw new Error(res.status);
      const st = (await res.json()).stations.filter((s) => s.name && Number.isFinite(s.distance));
      const train = st.find((s) => s.icon === 'train' && s.distance <= 1500);
      const hit = train ?? st[0];
      if (hit) have[k] = [hit.name, Math.round(hit.distance), hit.icon === 'train' ? 't' : 'o'];
      else have[k] = null;
    } catch {
      await sleep(1500 * (attempt + 1));
    }
  }
  if (++n % 25 === 0) console.log(`${n}/${points.size}`);
  await sleep(250);
}
const body = Object.keys(have).sort().map((k) => `  ${JSON.stringify(k)}: ${JSON.stringify(have[k])}`).join(',\n');
writeFileSync(OUT, `// Written by scripts/vorschlaege/build-haltestellen.mjs: the nearest stop at the start (and at the end of a one-way tour) of every tour.\n// Key «lat,lon» (4 decimals) → [stop name, metres, 't' train | 'o' other] or null.\nexport default {\n${body}\n};\n`);
console.log('done', Object.keys(have).length);
