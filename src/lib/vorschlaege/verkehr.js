/**
 * «Verkehr und Radweg» (Noah 27.12.2026 «A und c»): the legend and the runs of the second strip of the tour page (Technik.svelte).
 * The letters come from technik.js (`trafficLetter`).
 */

/** The key of the strip: [letter, English text]. */
export const TRAFFIC_KEY = [
  ['r', 'Cycle way|verkehr'],
  ['w', 'Path or track without cars|verkehr'],
  ['l', 'Road with a bike lane|verkehr'],
  ['q', 'Quiet road|verkehr'],
  ['v', 'Road for cars|verkehr'],
];

/** The runs of equal letters of a string of cuts: [{ c, from, to }] (index of the cut). */
export function trafficRuns(str = '') {
  const out = [];
  const s = String(str ?? '');
  for (let i = 0; i < s.length; i++) {
    const last = out[out.length - 1];
    if (last && last.c === s[i]) last.to = i + 1;
    else out.push({ c: s[i], from: i, to: i + 1 });
  }
  return out;
}
