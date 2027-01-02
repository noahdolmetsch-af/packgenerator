// Zeiten schreiben (Noah «2a» 07.12.2026): überall «7 h 05» und «34 min», unter einer Stunde nur Minuten.
// Die gemeinsame Stelle für Dauern; eine neue Dauer wird hier geschrieben, nicht mit einer eigenen «h:mm»-Rechnung.
import { t, num } from './i18n.svelte.js';

/** Minuten → «7 h 05», «2 h», «34 min». */
export function dauer(min) {
  const m = Math.max(0, Math.round(Number(min) || 0));
  const h = Math.floor(m / 60);
  const r = m % 60;
  if (!h) return t('{n} min|dauer', { n: r });
  return r ? t('{h} h {m}|dauer', { h: num(h), m: String(r).padStart(2, '0') }) : t('{h} h|dauer', { h: num(h) });
}

/** Minuten mit Bruchteil (Ruhe nach 0.5 min) → «unter 1 min» oder wie dauer(): nie «0.5 min» (Noah «alle lösen» 02.01.2027, R3). */
export const dauerMin = (min) => (Number(min) < 1 ? t('under 1 min|dauer') : dauer(min));

/** Sekunden → dieselbe Schreibweise (die Wochenzahlen rechnen in Sekunden). */
export const dauerSek = (sec) => dauer((Number(sec) || 0) / 60);

/** Dieselbe Zeit in zwei kurzen Zeilen für eine schmale Spalte: [«7 h», «36»] oder [«34», «min»]. */
export function dauerZeilen(min) {
  const m = Math.max(0, Math.round(Number(min) || 0));
  const h = Math.floor(m / 60);
  const r = m % 60;
  if (!h) return [String(r), t('min|dauer')];
  return [t('{h} h|dauer', { h: num(h) }), r ? String(r).padStart(2, '0') : ''];
}
