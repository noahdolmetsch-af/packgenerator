/**
 * «Kursblick» ruhiger Wochensatz on Heute (Noah «5b» 19.12.2026, thread «Kursblick mit ruhigem Wochensatz», `docs/decisions/kursblick-wochensatz.md`):
 * on a Saturday the day card carries the sentence of the week as one line. Loaded with import() only on a Saturday (Tempo: Heute imports
 * nothing of Kursblick at the start). It reads only the prices kept on this device (the Cache API of laden.js): Heute never asks the price
 * service, so the line shows once Kursblick has fetched prices at least once. Only the market sentence (the same as on top of Kursblick,
 * wochensatz.js); the person's own sentence stays in Kursblick. Tested in tests/kurse-heutesatz.test.js.
 */
import { cacheStore } from './laden.js';
import { goldChfKg } from './rechnen.js';
import { WOCHE_EXTRA, gemeinsamesEnde } from './woche.js';
import { wochenKette } from './wochensatz.js';
import { marktText, kopfText } from './satztext.js';

/** The series the line needs: gold and the dollar (for gold in francs), the SMI and the extra rows of the week. */
export const HEUTE_REIHEN = ['gold', 'usdchf', 'smi', ...WOCHE_EXTRA];

/** The kept answers { id: { points } | null } → the series as woche.js wants them (gold in francs per kg). */
export function punkteAus(antworten = {}) {
  const p = (id) => (Array.isArray(antworten[id]?.points) && antworten[id].points.length ? antworten[id].points : undefined);
  const gold = p('gold') && p('usdchf') ? goldChfKg(p('gold'), p('usdchf')) : [];
  const punkte = { smi: p('smi'), usdchf: p('usdchf'), gold: gold.length ? gold : undefined };
  for (const id of WOCHE_EXTRA) punkte[id] = p(id);
  return punkte;
}

/** The sentence of this week from the kept answers, as Kursblick shows it on top (the same rest of rules 2 and 3), or null. */
export function satzAus(antworten) {
  const punkte = punkteAus(antworten);
  const ende = gemeinsamesEnde(punkte);
  return ende ? (wochenKette(punkte, ende, 0)[0] ?? null) : null;
}

/** → { kopf, text, art, ende } from the prices kept on this device, or null (none kept yet). */
export async function heuteSatz({ store = cacheStore() } = {}) {
  const antworten = {};
  for (const id of HEUTE_REIHEN) antworten[id] = await store.get(id);
  const s = satzAus(antworten);
  return s ? { kopf: kopfText(s.ende), text: marktText(s), art: s.art, ende: s.ende } : null;
}
