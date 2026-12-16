/**
 * «Routenbuch» as a book (Noah 13.12.2026 «1a danach b 2a 3a»): the finished book data of a race (height line, climbs and
 * every place by kilometre, with opening hours and comfort level) is loaded once from a file and kept on this device
 * (`bookstore.js`). This file is the pure part: it checks the file, and from a kilometre it works out the next food, water,
 * beds, workshops, comfort hotels and stations. The calculation is the one of the first book (HTML), ported without change
 * so the app shows what the book showed. Tested in tests/routenbuch-book.test.js.
 */

export const KINDS = ['food', 'water', 'sleep', 'bike', 'other', 'depot'];
export const SLOTS = ['egal', 'wf', 'wm', 'wa', 'sp', 'nt', 'sa', 'so', 'sf'];
/** How near places are put into one stop (km): one stop is one place to go to. */
const GAP = { food: 1.5, sleep: 2.0, water: 0.3, bike: 1.5 };
/** Weight of the kind of shop or restaurant for the ranking inside a stop. */
const TW = { Supermarkt: 3, Laden: 3, Dorfladen: 3, Bäckerei: 3, Konditorei: 2.5, Restaurant: 2, Café: 2, 'Berggasthaus/Alpwirtschaft': 2.5, Tankstelle: 2, 'Tankstelle/Shop': 2.5, Kiosk: 1.8, Imbiss: 1.8, Hofladen: 1.5, Metzgerei: 2, 'Beiz/Pub': 1.5, Einkaufszentrum: 3, Warenhaus: 3, 'Milch/Käse': 1.2, Käse: 1.2, Schoggi: 1, Süsses: 1, 'Gemüse/Obst': 1.5, Feinkost: 1.5 };
const STR = { ok: 1, part: 0.6, '?': 0.4, x: 0.5, no: -1 };
const num = (x) => (Number.isFinite(Number(x)) ? Number(x) : null);
const str = (x) => (typeof x === 'string' ? x : '');

/** Checks the loaded file and makes it a book, or null when it is not one. Unknown fields are dropped. */
export function bookOf(raw, { empty = false } = {}) {
  if (!raw || typeof raw !== 'object') return null;
  const ele = Array.isArray(raw.ele) ? raw.ele.map(Number) : [];
  const cum = Array.isArray(raw.cum) ? raw.cum.map(Number) : [];
  const step = num(raw.step);
  const k0 = num(raw.k0);
  const k1 = num(raw.k1);
  if (ele.length < 2 || ele.length !== cum.length || !step || step <= 0 || k0 === null || k1 === null || k1 <= k0) return null;
  if (ele.some((x) => !Number.isFinite(x)) || cum.some((x) => !Number.isFinite(x)) || !Array.isArray(raw.pois)) return null;
  const pois = [];
  raw.pois.forEach((p, i) => {
    if (!p || !KINDS.includes(p.kind) || num(p.km) === null || num(p.lat) === null || num(p.lon) === null) return;
    const q = {
      id: `rb${num(p.n) ?? i}`,
      kind: p.kind,
      sub: str(p.sub),
      name: str(p.name),
      lat: num(p.lat),
      lon: num(p.lon),
      km: num(p.km),
      off: Math.max(0, num(p.off) ?? 0),
      phone: str(p.phone),
      conf: str(p.conf) || 'ok',
      src: str(p.src) || 'osm',
    };
    if (str(p.hours)) q.hours = str(p.hours);
    if (str(p.extra)) q.extra = str(p.extra);
    if (str(p.webs)) q.webs = str(p.webs);
    if (str(p.call)) q.call = str(p.call);
    if (p.w) q.w = 1;
    if (p.spa) q.spa = 1;
    if (num(p.st)) q.st = num(p.st);
    if (num(p.lx)) q.lx = num(p.lx);
    if (num(p.top)) q.top = num(p.top);
    if (p.oh && typeof p.oh === 'object') {
      q.oh = {};
      for (const k of ['wf', 'wm', 'wa', 'sa', 'so', 'sf', 'nt', 'sp', 'h24']) q.oh[k] = num(p.oh[k]) ?? 0;
    }
    pois.push(q);
  });
  if (!pois.length && !empty) return null;
  const climbs = (Array.isArray(raw.climbs) ? raw.climbs : []).filter((c) => c && num(c.k0) !== null && num(c.k1) !== null).map((c) => ({ k0: num(c.k0), k1: num(c.k1), gain: num(c.gain) ?? 0, e0: num(c.e0) ?? 0, e1: num(c.e1) ?? 0, avg: num(c.avg) ?? 0, max: num(c.max) ?? 0, name: str(c.name) }));
  const meta = raw.meta && typeof raw.meta === 'object' ? { title: str(raw.meta.title), sectors: Array.isArray(raw.meta.sectors) ? raw.meta.sectors.filter((s) => num(s?.n) !== null && num(s?.a) !== null && num(s?.b) !== null) : [] } : { title: '', sectors: [] };
  // a book the app made itself says how far its places are loaded: { len, total, done: [section numbers], at, km, n } (km and n: the route it was made from)
  const au = raw.meta?.auto;
  if (au && typeof au === 'object' && num(au.total) > 0) meta.auto = { len: num(au.len) ?? 40, total: num(au.total), done: (Array.isArray(au.done) ? au.done : []).map(Number).filter(Number.isInteger), at: str(au.at), km: num(au.km) ?? 0, n: num(au.n) ?? 0 };
  // the line of the route (lat, lon every `rtStep` km): only for the light of the time plan; a book without it just has no light column
  const rtStep = num(raw.rtStep);
  const rt = rtStep && rtStep > 0 && Array.isArray(raw.rt) ? raw.rt.filter((x) => Array.isArray(x) && Number.isFinite(Number(x[0])) && Number.isFinite(Number(x[1]))).map((x) => [Number(x[0]), Number(x[1])]) : [];
  return { k0, k1, g0: num(raw.g0) ?? k0, step, ele, cum, climbs, pois, meta, ...(rt.length > 1 ? { rt, rtStep } : {}) };
}

const at = (arr, book, km) => {
  const i = (km - book.g0) / book.step;
  const a = Math.max(0, Math.min(arr.length - 1, Math.floor(i)));
  const b = Math.min(arr.length - 1, a + 1);
  return arr[a] + (arr[b] - arr[a]) * (i - a);
};
export const eleAt = (book, km) => at(book.ele, book, km);
/** Metres climbed from the start up to a kilometre; the difference of two kilometres is the climb between them. */
export const gainAt = (book, km) => at(book.cum, book, km);

/** Is the place open at that time? 'ok' open, 'part' open on some days, 'no' closed, '?' not known, 'x' no time asked. */
export function statusOf(p, slot) {
  if (slot === 'egal') return 'x';
  if (p.kind === 'water') return 'ok';
  const o = p.oh;
  if (!o) return '?';
  if (slot === 'nt' || slot === 'sp') return o[slot] ? 'ok' : 'no';
  if (slot === 'wf' || slot === 'wm' || slot === 'wa') return o[slot] >= 4 ? 'ok' : o[slot] >= 1 ? 'part' : 'no';
  return o[slot] ? 'ok' : 'no';
}
export function scoreOf(p, slot) {
  let s = (TW[p.sub] || 1) + (STR[statusOf(p, slot)] || 0) * 3 - p.off / 1000;
  if (p.hours) s += 0.3;
  if (p.conf === 'low') s -= 1;
  if (p.conf === 'mid') s -= 0.3;
  return s;
}

const memo = new WeakMap();
/** The stops of one kind (places near each other are one stop, the best one leads), by kilometre. */
export function stopsOf(book, kind, slot, wide, filter, key = '') {
  let m = memo.get(book);
  if (!m) memo.set(book, (m = new Map()));
  const k = `${kind}|${slot}|${wide ? 'W' : ''}|${key}`;
  if (m.has(k)) return m.get(k);
  const list = book.pois.filter((p) => p.kind === kind && (wide || !p.w) && (!filter || filter(p))).sort((a, b) => a.km - b.km);
  const out = [];
  let cur = null;
  for (const p of list) {
    if (cur && p.km - cur.last <= GAP[kind]) {
      cur.m.push(p);
      cur.last = p.km;
    } else {
      cur = { m: [p], last: p.km };
      out.push(cur);
    }
  }
  for (const c of out) {
    c.m.sort((a, b) => scoreOf(b, slot) - scoreOf(a, slot));
    c.lead = c.m[0];
    c.km = Math.min(...c.m.map((x) => x.km));
    const sts = c.m.map((x) => statusOf(x, slot));
    c.st = sts.includes('ok') ? 'ok' : sts.includes('part') ? 'part' : sts.includes('?') || sts.includes('x') ? (slot === 'egal' ? 'x' : '?') : 'no';
  }
  m.set(k, out);
  return out;
}

/** The next `n` stops of a kind from a kilometre on; at a given time of day the ones that are surely closed stay out. */
export function ahead(book, kind, km, n, slot, wide, shelter = false) {
  const C = kind === 'sleep' ? (shelter ? stopsOf(book, 'sleep', slot, wide, (p) => p.sub === 'Unterstand', 'sh') : stopsOf(book, 'sleep', slot, wide, (p) => p.sub !== 'Unterstand', 'ns')) : stopsOf(book, kind, slot, wide);
  const res = [];
  for (const c of C) {
    if (c.km < km - 0.05) continue;
    if (slot !== 'egal' && c.st === 'no') continue;
    res.push(c);
    if (res.length >= n) break;
  }
  return res;
}

/** The first climb that ends after the kilometre, or null. */
export const nextClimb = (book, km) => book.climbs.find((c) => c.k1 > km) ?? null;

const lux = (book, wide) => book.pois.filter((p) => p.lx >= 2 && (wide || !p.w)).sort((a, b) => a.km - b.km);
/** The next comfort hotels; when fewer than 3 lie within 40 km, simpler ones fill up to 3 (marked «lx 1»). */
export function comfortAhead(book, km, n, wide) {
  const a = lux(book, wide).filter((p) => p.km >= km - 0.05).slice(0, n);
  const near = a.filter((p) => p.km <= km + 40).length;
  if (near >= 3) return a;
  const fill = book.pois.filter((p) => p.lx === 1 && (wide || !p.w) && p.km >= km - 0.05 && p.km <= km + 40).sort((x, y) => x.km - y.km).slice(0, 3 - near);
  return a.concat(fill).sort((x, y) => x.km - y.km);
}

/** The two railway stations nearest to the kilometre (the way out), by kilometre. */
export const stationsNear = (book, km, n = 2) => book.pois.filter((p) => p.sub === 'Bahnhof (Ausstieg)').sort((a, b) => Math.abs(a.km - km) - Math.abs(b.km - km)).slice(0, n).sort((a, b) => a.km - b.km);

/** The next shop or restaurant where a bottle can be filled when no fountain is near: the first food stop with such a place. */
export const refillAt = (book, km) => stopsOf(book, 'food', 'egal', true).find((c) => c.km >= km && c.m.some((m) => /Laden|markt|Tankstelle|Bäckerei|Kiosk|Hofladen|Restaurant|Café/.test(m.sub))) ?? null;

/** What to warn about for a list of stops: nothing, «none until the end» or «the first is far away». */
export function warnOf(list, km, limit, end) {
  if (!list.length) return { none: true, end };
  const d = list[0].lead.km - km;
  return d > limit ? { far: d } : null;
}

/** The opening times of a place as small facts; the view turns them into words. */
export function hoursOf(p) {
  if (p.kind === 'water') return { water: p.conf === 'ok' ? 'sure' : p.sub === 'Brunnen' || p.sub === 'Quelle' || p.sub === 'Wasserstelle' ? 'unsure' : '' };
  if (p.oh?.h24) return { h24: true };
  if (p.oh) {
    const f = (c) => (c >= 4 ? '●' : c >= 1 ? '◐' : '○');
    return { week: { wf: f(p.oh.wf), wm: f(p.oh.wm), wa: f(p.oh.wa), sa: p.oh.sa ? '●' : '○', so: p.oh.so ? '●' : '○', sp: !!p.oh.sp, nt: !!p.oh.nt } };
  }
  if (p.hours) return { text: p.hours.slice(0, 60) };
  return { unknown: true };
}

/** The place as the star list keeps it. */
export const starPlace = (p) => ({ id: p.id, name: p.name || p.sub, kind: p.kind, sub: p.sub, lat: p.lat, lon: p.lon, phone: p.phone });

/** Places that count for a gap: «shop» = a shop or bakery to stock up, «any» = any food or water. At most 1 km beside the route; at a time of day the ones that are surely closed do not count. */
const SHOP = /Laden|markt|Bäckerei|Konditorei|Metzgerei|Einkaufszentrum|Warenhaus|Tankstelle\/Shop|Käse|Milch|Gemüse|Feinkost/;
const supplyAt = (book, which, slot) => book.pois.filter((p) => p.off <= 1000 && (which === 'shop' ? p.kind === 'food' && SHOP.test(p.sub) : p.kind === 'food' || p.kind === 'water') && (slot === 'egal' || statusOf(p, slot) !== 'no'));

/**
 * The stretches without supply, longest first: { from, to, dist, up, a, b, closed }. `a` and `b` are the places at both ends (null at the
 * start and the end of the route), `up` the metres climbed, `closed` how many places inside would be shut at that time of day.
 */
export function gapsOf(book, which = 'shop', slot = 'egal', limit = 5) {
  const list = supplyAt(book, which, slot).sort((x, y) => x.km - y.km);
  const shut = slot === 'egal' ? [] : book.pois.filter((p) => p.off <= 1000 && (which === 'shop' ? p.kind === 'food' && SHOP.test(p.sub) : p.kind === 'food' || p.kind === 'water') && statusOf(p, slot) === 'no');
  const pts = [{ km: book.k0, p: null }, ...list.map((p) => ({ km: p.km, p })), { km: book.k1, p: null }];
  const out = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const from = pts[i].km;
    const to = pts[i + 1].km;
    const dist = to - from;
    if (dist <= 0) continue;
    out.push({ from, to, dist, up: Math.max(0, gainAt(book, to) - gainAt(book, from)), a: pts[i].p, b: pts[i + 1].p, closed: shut.filter((p) => p.km > from && p.km < to).length });
  }
  return out.sort((x, y) => y.dist - x.dist).slice(0, limit);
}

/** The next long stretch that begins within `ahead` km from here (the warning on the way), or null. */
export function nextGap(book, km, slot = 'egal', ahead = 40) {
  const pick = (which, min) =>
    gapsOf(book, which, slot, 1000)
      .filter((g) => g.dist >= min && g.from >= km - 0.05 && g.from - km <= ahead && g.a)
      .sort((x, y) => x.from - y.from)[0];
  const any = pick('any', 25);
  if (any) return { ...any, which: 'any' };
  const shop = pick('shop', 40);
  return shop ? { ...shop, which: 'shop' } : null;
}

/**
 * The climbs of the book, with what helps before and after: the last food stop before the foot (at most 0.3 km behind it, so a stop at the
 * foot counts) and the first one after the top. `by` is 'km' (route order), 'gain' (most metres first) or 'steep' (steepest kilometre first).
 */
export function climbsOf(book, by = 'km') {
  const food = stopsOf(book, 'food', 'egal', true);
  const rows = book.climbs.map((c, i) => {
    const before = [...food].reverse().find((s) => s.km <= c.k0 + 0.3) ?? null;
    const after = food.find((s) => s.km >= c.k1 - 0.3) ?? null;
    return { ...c, i, len: c.k1 - c.k0, before, after };
  });
  if (by === 'gain') rows.sort((a, b) => b.gain - a.gain);
  else if (by === 'steep') rows.sort((a, b) => b.max - a.max);
  else rows.sort((a, b) => a.k0 - b.k0);
  return rows;
}

/** The most important calls (places that carry a reason to call), by kilometre. */
export const callsOf = (book) => book.pois.filter((p) => p.call).sort((a, b) => a.km - b.km);

/**
 * The key stops to call (Noah 13.12.2026 «Anrufliste»): food stops with 15 km or more without food before or after, beds from your own list,
 * huts and campsites or with few other beds within 25 km, and the top hotels. `why` = { k, n }: 'after' / 'before' (km without food), 'own', 'few', 'sub' (the kind) or 'top' (the number).
 */
export function keyStops(book) {
  const F = stopsOf(book, 'food', 'egal', true);
  const S = stopsOf(book, 'sleep', 'egal', true, (p) => p.sub !== 'Unterstand', 'ns');
  const rows = [];
  F.forEach((c, i) => {
    const pv = i ? c.km - F[i - 1].km : 0;
    const nx = i < F.length - 1 ? F[i + 1].km - c.km : 0;
    if (pv >= 15 || nx >= 15) rows.push({ km: c.km, p: c.lead, more: c.m.slice(1), why: nx >= 15 ? { k: 'after', n: nx } : { k: 'before', n: pv } });
  });
  const few = (c) => S.filter((x) => Math.abs(x.km - c.km) <= 25).length <= 2;
  for (const c of S) {
    if (c.lead.src !== 'osm' || /Berg|Hütte|Camping/.test(c.lead.sub) || few(c)) rows.push({ km: c.km, p: c.lead, more: c.m.slice(1), why: c.lead.src !== 'osm' ? { k: 'own' } : few(c) ? { k: 'few' } : { k: 'sub' } });
  }
  for (const p of book.pois) {
    if (!p.top) continue;
    const same = rows.find((r) => r.p.id === p.id); // a top hotel that is also a key bed counts once, with the top reason
    if (same) same.why = { k: 'top', n: p.top };
    else rows.push({ km: p.km, p, more: [], why: { k: 'top', n: p.top } });
  }
  rows.sort((a, b) => a.km - b.km);
  return rows.map((r) => ({ ...r, id: `${r.p.name || r.p.sub}|${Math.round(r.km)}` }));
}

/**
 * «Book» rows (Noah 13.12.2026): every `step` km the position, the height and the next stops in driving direction, as in the first book:
 * five food stops, three water stops and three beds, each as «+km from there» (food and beds with the name; more places at the same stop in brackets).
 */
export function bookRows(book, step = 5) {
  const out = [];
  const sectors = book.meta.sectors;
  const list = (kind, km, n) => ahead(book, kind, km, n, 'egal', true).map((c) => ({ d: c.km - km, name: c.lead.name || c.lead.sub, more: c.m.length - 1 }));
  for (let km = Math.ceil(book.k0 / step) * step; km <= book.k1; km += step) {
    const sector = sectors.find((s) => km >= s.a && km < s.b && Math.abs(km - s.a) < step / 2) ?? null;
    out.push({ km, ele: Math.round(eleAt(book, km)), sector, food: list('food', km, 5), water: list('water', km, 3), sleep: list('sleep', km, 3) });
  }
  return out;
}

/** The list of all stops (the directory): food, water and sleeping stops with their leading place, plus workshops, depots and other places, by kilometre. */
export function directory(book, kind = 'all') {
  const rows = [];
  for (const [k, label] of [['food', 'food'], ['water', 'water'], ['sleep', 'sleep']]) {
    if (kind !== 'all' && kind !== k) continue;
    for (const c of stopsOf(book, k, 'egal', true, k === 'sleep' ? (p) => p.sub !== 'Unterstand' : undefined, k === 'sleep' ? 'ns' : '')) rows.push({ km: c.km, kind: label, p: c.lead, more: c.m.slice(1) });
  }
  for (const p of book.pois) {
    const k = p.kind === 'bike' ? 'bike' : p.kind === 'depot' ? 'depot' : p.kind === 'other' ? 'other' : '';
    if (k && (kind === 'all' || kind === k)) rows.push({ km: p.km, kind: k, p, more: [] });
  }
  return rows.sort((a, b) => a.km - b.km);
}
