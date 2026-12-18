/**
 * «Doppel-Wächter» (Noah «a» 16.12.2026, Thread «Doppelte Einträge in Aktivitäten entfernen»): says whether the list of everything done
 * (abgeschlossen.js, the same rows as Training › Aktivitäten and the card «Letzte Aktivität») shows ONE session twice. It reads the rows only and
 * writes nothing; it is used by the test `tests/doppel-waechter.test.js` (every PR) and by `scripts/doppel-pruefung.mjs` (a backup of real data, by hand
 * or in the daily test). Pure.
 *
 * Strava against Strava is the job of `stravaDoppel` (doppelt-aufraeumen.js: the same ride recorded twice), and two ticks are two things the person
 * ticked (a gym session and a stretch at the same minute), so neither pair is looked at here. A workout of the watch twice is.
 *
 * Two rows are the same session when they are on the same day, their sport families fit (the same family; «other» only for a start at most 2 minutes
 * apart, so a gym session next to a ride is no double) and their times cover each other by at least half of the shorter one.
 */
const toMin = (hhmm) => {
  const m = /^(\d{1,2}):(\d{2})/.exec(String(hhmm ?? ''));
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
};
const source = (r) => (r.fromWatch ? 'w' : r.fromTick ? 't' : 's');
const lenOf = (r) => Math.max(1, Math.round((Number(r.elapsedS) || Number(r.movingS) || 0) / 60));

/** rows: from abgeschlossen(). → [{ day, a, b, why }] pairs of rows that are the same session. */
export function doppelteZeilen(rows = []) {
  const byDay = new Map();
  for (const r of rows) {
    if (!r?.day || toMin(r.time) == null) continue;
    if (!byDay.has(r.day)) byDay.set(r.day, []);
    byDay.get(r.day).push(r);
  }
  const out = [];
  for (const [day, list] of byDay) {
    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        const a = list[i];
        const b = list[j];
        if (source(a) === source(b) && source(a) !== 'w') continue;
        const sa = toMin(a.time);
        const sb = toMin(b.time);
        const same = a.kind === b.kind && a.kind !== 'other';
        const start = Math.abs(sa - sb) <= 2;
        if (!same && !start) continue;
        const ov = Math.min(sa + lenOf(a), sb + lenOf(b)) - Math.max(sa, sb);
        if (ov >= Math.min(lenOf(a), lenOf(b)) / 2 || start) out.push({ day, a, b, why: start ? 'gleicher Start' : 'Zeiten decken sich' });
      }
    }
  }
  return out;
}
