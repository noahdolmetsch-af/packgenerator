// Gesamttest: gemeinsame Teile der Zahlen-Wächter (zahlen-waechter.spec.js, zahlen-waechter-seiten.spec.js).
// Bereich: Ganze App
// Eine Prüfung `same(key, label, { Ort: Wert, … })`: der erste Wert ist die Erwartung (von Hand aus den Rohdaten gezählt oder die gemeinsame Stelle),
// jeder weitere Ort muss denselben Wert zeigen. Ein bekannter, noch nicht behobener Widerspruch steht in KNOWN des Tests mit seinem Grund und wird
// dann als «bekannt» gemeldet (der Test bleibt grün, bis jemand den Eintrag streicht; test.fail würde sonst den Reparatur-PR rot machen).
// Nie gelockert: ein Eintrag in KNOWN braucht einen Grund und den Thread, der ihn behebt.
import { test, expect } from '@playwright/test';

/** Montag der Woche von `today` (Kalendertage, nie «jetzt + n × 24 h»). */
export const mondayOf = (today) => {
  const d = new Date(`${today}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
};
export const addDays = (dayStr, n) => {
  const d = new Date(`${dayStr}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
/** «6,6 h» / «1’234 km» / «3 Tage aktiv» → die erste Zahl darin. */
export const first = (s) => {
  const m = String(s ?? '').replace(/[’'  ]/g, '').match(/\d+(?:[.,]\d+)?/);
  return m ? Number(m[0].replace(',', '.')) : NaN;
};
export const round1 = (n) => Math.round(n * 10) / 10;
/** Stunden aus «6,6 h», «6:36 h» oder «14 h 43» → Stunden als Zahl (eine Stelle unter 10, sonst ganz, wie die App sie zeigt). */
export const hoursOf = (s) => {
  const t = String(s ?? '');
  const m = t.match(/(\d+):(\d{2})/) ?? t.match(/(\d+)\s*h\s*(\d{1,2})\b/);
  if (!m) return first(t);
  const h = Number(m[1]) + Number(m[2]) / 60;
  return h < 10 ? round1(h) : Math.round(h);
};
/** Minuten aus der gleichen Schreibweise (genau, ohne Runden): «15:30 Std», «14 h 43», «0:00 Std» → 930, 883, 0. */
export const minsOf = (s) => {
  const t = String(s ?? '');
  const m = t.match(/(\d+):(\d{2})/) ?? t.match(/(\d+)\s*h\s*(\d{1,2})\b/);
  if (m) return Number(m[1]) * 60 + Number(m[2]);
  const mi = t.match(/^\s*(\d+)\s*min\b/);
  if (mi) return Number(mi[1]);
  const h = t.match(/(\d+(?:[.,]\d+)?)\s*(?:h|Std)/);
  return h ? Math.round(Number(h[1].replace(',', '.')) * 60) : NaN;
};
/** Stunden so, wie die App sie zeigt (unter 10 eine Stelle, sonst ganz). */
export const hoursShown = (mins) => {
  const h = mins / 60;
  return h < 10 ? round1(h) : Math.round(h);
};

/**
 * Richtet die Prüfung für einen Testdatei-Satz ein: `same` sammelt Widersprüche, ein `afterEach` meldet sie alle auf einmal.
 * known: Schlüssel → Grund (leer = alles muss stimmen).
 */
export function zahlenWaechter(known = {}) {
  const found = [];
  /** Eine Prüfung: bei Abweichung mit Zahl, Orten und Werten melden (oder als «bekannt» durchlassen). */
  function same(key, label, values) {
    const list = Object.entries(values);
    const [, want] = list[0];
    const bad = list.filter(([, v]) => !(typeof want === 'number' && typeof v === 'number' ? Math.abs(v - want) < 1e-9 : v === want));
    if (!bad.length) return;
    const line = `${label}: ${list.map(([where, v]) => `${where} = ${v}`).join(' · ')}`;
    if (known[key]) {
      test.info().annotations.push({ type: 'bekannt', description: `${key}: ${known[key]} (${line})` });
      return;
    }
    found.push(`[${key}] ${line}`);
  }
  test.beforeEach(() => {
    found.length = 0;
  });
  test.afterEach(() => {
    expect(found, `Zahlen-Wächter: dieselbe Zahl ist an zwei Orten verschieden\n${found.join('\n')}`).toEqual([]);
  });
  return { same, found };
}
