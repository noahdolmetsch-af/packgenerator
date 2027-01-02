/**
 * «Setups vergleichen» (Noah «2a» 01.01.2027, Paket 2): two setups side by side: the total weight, the weight by area of «Bestes Material»
 * (bags differ from video to video, the eight areas do not) and which parts only one of them has. Parts count as the same when the name is
 * the same (folded). Pure. Tested in tests/rennsetup-mehr.test.js.
 */
import { fold } from '../gearimport.js';
import { BEREICHE, isBereich } from '../bestes/bereiche.js';
import { teileOf, gramsOf } from './teile.js';

/** → { a: {g, n}, b: {g, n}, areas: [{ area, ga, gb, na, nb }], onlyA: [teil], onlyB: [teil], both: n } */
export function vergleich(a, b) {
  const ta = teileOf(a);
  const tb = teileOf(b);
  const keys = (l) => new Set(l.map((x) => fold(x.name)));
  const ka = keys(ta);
  const kb = keys(tb);
  const sum = (l, area) => l.filter((x) => (isBereich(x.area) ? x.area : '') === area);
  const areas = [...BEREICHE.map((x) => x.key), '']
    .map((area) => {
      const la = sum(ta, area);
      const lb = sum(tb, area);
      return { area, ga: gramsOf(la).g, gb: gramsOf(lb).g, na: la.length, nb: lb.length };
    })
    .filter((r) => r.na || r.nb);
  return {
    a: { ...gramsOf(ta), n: ta.length },
    b: { ...gramsOf(tb), n: tb.length },
    areas,
    onlyA: ta.filter((x) => !kb.has(fold(x.name))),
    onlyB: tb.filter((x) => !ka.has(fold(x.name))),
    both: ta.filter((x) => kb.has(fold(x.name))).length,
  };
}

/** The setups that can be compared: those with at least one part. */
export const comparable = (links) => (links ?? []).filter((l) => teileOf(l).length);
