/**
 * «Die Nacht ist noch nicht ganz da» (Noah 17.12.2026, Thread «Prüfen, warum keine Tour heute machbar ist»): am Morgen kann Fitbit eine Nacht
 * erst zum Teil geliefert haben (Fitbit 6 h 35, die App um 06:08 erst 2 h 54). Eine solche halbe Nacht löste «Ruhetag» aus und sperrte alle Touren.
 * Die eine Stelle dafür: der Schlaf von HEUTE zählt am Morgen nicht für Form, Hinweise und Bereit-Zeile, solange er kurz ist; ab 11 Uhr
 * oder sobald er 5 h erreicht, zählt er wie jeder andere. Gezeigt wird er immer, nur mit dem Satz, dass er vielleicht noch nicht ganz da ist.
 * Pure; tests/schlaf-vorlaeufig.test.js.
 */
import { localDay } from './localday.js';

/** Unter so vielen Minuten Schlaf sieht eine Nacht am Morgen vielleicht unvollständig aus. */
export const PENDING_BELOW_MIN = 300;
/** Vor dieser Stunde (Ortszeit) kann Fitbit noch nachliefern. */
export const PENDING_UNTIL_H = 11;

/** minutes: der Schlaf des Tages `day` (YYYY-MM-DD); true, wenn er heute am Morgen kurz ist und noch nicht zählen soll. */
export function sleepPending(minutes, day, now = Date.now()) {
  const m = Number(minutes);
  if (!Number.isFinite(m) || m <= 0 || m >= PENDING_BELOW_MIN) return false;
  const d = new Date(now);
  return day === localDay(d) && d.getHours() < PENDING_UNTIL_H;
}
