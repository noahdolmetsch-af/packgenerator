/**
 * «Verlauf» (Noah 21.11.2026 «1a 2a 3a 4a 5a», Schritt D; Noah 29.12.2026 «4a»: the old «Log: everything that was done» is
 * part of it now): ONE timeline of a bike with everything that was done and what it cost: workshop visits and shop jobs
 * («service»), finished inspections («check»), the parts you replaced («part»), what you did yourself on the bike («care»: chain
 * lubed, bike washed, sealant, tyres, a check of a part, something else) and finished repairs («repair»). Everything is worked
 * out from data that exists already, nothing is stored.
 * The year sum adds up the same prices as «Costs» in «Auf einen Blick» (glance.js costGlance), so both agree.
 * Pure functions, tested in tests/verlauf.test.js.
 */
import { partName, taskBike } from '../care.js';
import { visitsOf, visitTotal } from '../workshop.js';

const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const round = (x) => Math.round(x * 100) / 100;
const isWork = (h) => (h.action === 'replace' || h.action === 'service') && h.result !== 'needed';

/** The kinds of rows, in the order of the filter chips (Noah 29.12.2026 «4a»: chain, wash, repairs, workshop, parts, checks). */
export const KINDS = ['care', 'repair', 'service', 'part', 'check'];

/** What a care row is about: the jobs of «Am Velo gemacht» by their part, so the title can say «Chain lubed». */
const careJob = (key, h) => (key === 'chain' && h.action === 'service' ? 'chain' : key === 'tyres' && h.action === 'service' ? 'sealant' : key === 'tyres' && h.action === 'check' ? 'pressure' : null);

/**
 * The timeline of one bike, newest first.
 * bike: the view with workshop jobs (withVisits) or as stored; visits: all visits; inspections: all finished or open
 * inspections (only finished ones count); tasks: all repair tasks (the finished ones of this bike count).
 * → [{ id, kind, day, km, chf, ... }] with
 *   service: { shop, jobs: [part names], visitId?, chf (null: no price known) }
 *   check:   { level, ok, watch, fix }
 *   part:    { name, action: 'replace', model, by, chf }
 *   care:    { job: 'chain'|'sealant'|'pressure'|'wash'|'other'|null, name, action: 'service'|'check', text?, product?, by, chf }
 *   repair:  { text, by }
 */
export function verlaufRows(bike, visits = [], inspections = [], tasks = []) {
  const rows = [];
  for (const v of visitsOf(visits, bike?.id)) {
    rows.push({
      id: `v-${v.id}`,
      kind: 'service',
      day: v.date,
      km: num(v.km),
      shop: v.shop || '',
      jobs: (v.parts ?? []).map((l) => partName({ key: l.part, name: l.name })).filter(Boolean),
      visitId: v.id,
      chf: visitTotal(v),
    });
  }
  // shop entries without a visit: one row per day (its prices, if any), like yearSummary counts them
  const shopDays = {};
  const own = [];
  const care = [];
  for (const p of bike?.parts ?? []) {
    for (const h of p.history ?? []) {
      if (h.visitId || h.inspectionId) continue; // a workshop visit and an inspection have their own row
      if (isWork(h) && h.by === 'shop') (shopDays[h.date] ??= []).push({ p, h });
      else if (isWork(h) && h.action === 'replace') own.push({ p, h });
      else if (h.action === 'service' || h.action === 'check') care.push({ p, h });
    }
  }
  for (const [day, list] of Object.entries(shopDays)) {
    const priced = list.filter((x) => typeof x.h.chf === 'number');
    rows.push({
      id: `s-${day}`,
      kind: 'service',
      day,
      km: num(list.find((x) => num(x.h.km) != null)?.h.km),
      shop: '',
      jobs: list.map((x) => partName(x.p)),
      visitId: null,
      chf: priced.length ? round(priced.reduce((s, x) => s + x.h.chf, 0)) : null,
    });
  }
  own.forEach(({ p, h }, n) =>
    rows.push({
      id: `p-${p.key}-${h.date}-${n}`,
      kind: 'part',
      day: h.date,
      km: num(h.km),
      name: partName(p),
      action: h.action,
      model: h.model || p.model || '',
      by: h.by ?? null,
      chf: typeof h.chf === 'number' && h.chf > 0 ? h.chf : null,
    }),
  );
  care.forEach(({ p, h }, n) =>
    rows.push({
      id: `c-${p.key}-${h.date}-${n}`,
      kind: 'care',
      day: h.date,
      km: num(h.km),
      job: careJob(p.key, h),
      name: partName(p),
      action: h.action,
      worn: h.action === 'check' && h.result === 'needed',
      product: h.product || '',
      waxed: p.key === 'chain' && /wax/i.test(p.service ?? ''), // the bike's own chain part says «wax» (set by the user, not the default): the row says so too (Impeccable Velopflege 01.01.2027)
      by: h.by ?? null,
      chf: typeof h.chf === 'number' && h.chf > 0 ? h.chf : null,
    }),
  );
  (bike?.washes ?? []).forEach((w, n) => rows.push({ id: `w-${w.date}-${n}`, kind: 'care', day: w.date, km: num(w.km), job: 'wash', name: '', action: 'service', worn: false, product: '', by: w.by ?? 'self', chf: null }));
  (bike?.jobs ?? []).forEach((j, n) => rows.push({ id: `j-${j.date}-${n}`, kind: 'care', day: j.date, km: num(j.km), job: 'other', name: '', text: j.text ?? '', action: 'service', worn: false, product: '', by: j.by ?? 'self', chf: null }));
  for (const t of tasks) {
    if (taskBike(t) !== bike?.id || t.status !== 'done' || !t.statusDate) continue;
    rows.push({ id: `r-${t.id ?? t.task}-${t.statusDate}`, kind: 'repair', day: t.statusDate, km: null, text: t.task ?? '', by: t.by ?? null, chf: null });
  }
  for (const x of inspections) {
    if (x?.bikeId !== bike?.id || !x.done) continue;
    const n = (s) => (x.results ?? []).filter((r) => r.state === s).length;
    rows.push({ id: `i-${x.id ?? x.date}-${x.level}`, kind: 'check', day: x.date, km: num(x.km), level: x.level, ok: n('ok'), watch: n('watch'), fix: n('fix') + n('shop'), chf: null });
  }
  // the same day: the big things first (a check, the workshop), the small care last
  const rank = (r) => ['check', 'service', 'repair', 'part', 'care'].indexOf(r.kind);
  return rows.filter((r) => r.day).sort((a, b) => String(b.day).localeCompare(String(a.day)) || (b.km ?? 0) - (a.km ?? 0) || rank(a) - rank(b) || a.id.localeCompare(b.id));
}

/** The years that have rows, newest first. */
export const yearsOf = (rows) => [...new Set(rows.map((r) => String(r.day).slice(0, 4)))].sort().reverse();

/** Narrow the rows to a kind ('all' = every kind) and a year ('' = every year). */
export const filterRows = (rows, kind = 'all', year = '') => rows.filter((r) => (kind === 'all' || r.kind === kind) && (!year || String(r.day).startsWith(year)));

/** What the rows cost: { chf, unknown } (unknown: service rows without a price). Checks and unpriced parts cost nothing. */
export function sumRows(rows) {
  let chf = 0;
  let unknown = 0;
  for (const r of rows) {
    if (typeof r.chf === 'number') chf += r.chf;
    else if (r.kind === 'service') unknown += 1;
  }
  return { chf: round(chf), unknown };
}
