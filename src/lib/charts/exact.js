import { dauer } from '../dauer.js';

/**
 * «Genaue Werte» (Noah 21.11.2026 «1a 2b 3a»): what a chart shows when you point or tap, and its table, is the exact
 * time in hours and minutes («34 h 24»), not a rounded «34». The short number on the bar itself stays short.
 */
export function hoursMin(mins) {
  return dauer(mins); // Noah «2a» 07.12.2026: «34 h 24», one writing for all durations (src/lib/dauer.js)
}
