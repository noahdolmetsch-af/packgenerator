/**
 * «Einordnung» und «Rekord» des ruhigen Tiefpunkts (Noah «2c» 21.12.2026, «tiefster Puls intelligenter», Schritt 2): where the quiet low point of one session
 * lies among YOUR other sessions, and whether it was your quietest in weeks. Only your own sessions, in words, never «good» or «bad».
 * Pure helpers over the pulse rows (flow/medpuls.js readRows); tests/medpulsort.test.js.
 */
import { tiefOf } from './pulstief.js';

/** Sessions with a pulse needed before a session is placed among them. */
export const PLACE_MIN = 10;
/** Earlier sessions needed before a record is named, and the weeks without an equally low point for «quietest in N weeks». */
export const RECORD_MIN = 6;
export const RECORD_WEEKS = 3;
/** The share of your other sessions on one side that makes the lowest / highest fifth. */
const FIFTH = 0.8;

const stamp = (r) => String(r?.at ?? r?.day ?? '');
const daysBetween = (a, b) => Math.round((Date.parse(`${String(b).slice(0, 10)}T12:00:00Z`) - Date.parse(`${String(a).slice(0, 10)}T12:00:00Z`)) / 864e5);

/**
 * Where the quiet low point of session `id` lies among all: { place: 'deep' (lower than 4 of 5 of your other sessions) | 'mid' | 'high' (higher than 4 of 5), n }
 * or null under PLACE_MIN sessions.
 */
export function placeOf(rows = [], id) {
  const all = rows.filter((r) => tiefOf(r) != null);
  const me = all.find((r) => r.id === id);
  if (!me || all.length < PLACE_MIN) return null;
  const others = all.filter((r) => r.id !== id);
  const v = tiefOf(me);
  const higher = others.filter((r) => tiefOf(r) > v).length / others.length;
  const lower = others.filter((r) => tiefOf(r) < v).length / others.length;
  return { place: higher >= FIFTH ? 'deep' : lower >= FIFTH ? 'high' : 'mid', n: all.length };
}

/**
 * Whether session `id` had the lowest quiet low point of all earlier sessions: { kind: 'best' } (lower than every earlier one) or { kind: 'since', weeks }
 * (no earlier session was as low for RECORD_WEEKS weeks or more); null otherwise or under RECORD_MIN earlier sessions.
 */
export function recordOf(rows = [], id) {
  const all = rows.filter((r) => tiefOf(r) != null);
  const me = all.find((r) => r.id === id);
  if (!me) return null;
  const earlier = all.filter((r) => r.id !== id && stamp(r) < stamp(me));
  if (earlier.length < RECORD_MIN) return null;
  const v = tiefOf(me);
  const asLow = earlier.filter((r) => tiefOf(r) <= v).sort((a, b) => stamp(b).localeCompare(stamp(a)));
  if (!asLow.length) return { kind: 'best' };
  const weeks = Math.floor(daysBetween(asLow[0].day ?? stamp(asLow[0]), me.day ?? stamp(me)) / 7);
  return weeks >= RECORD_WEEKS ? { kind: 'since', weeks } : null;
}
