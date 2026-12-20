/**
 * «Kursblick» Leitsatz (Noah «1a» 19.12.2026, Paket «Leitsatz» mit den Ideen 30, 33 und 37 des Befunds «Kursblick mit vielen neuen
 * Ideen ausbauen»): Kursblick learns what the person wants from the prices. Pure helpers, tested in tests/kurse-leitsatz.test.js.
 *
 * PRIVATE like the journal: two settings, only on the devices (backup file, sealed sync); the price service hears nothing of them.
 *   `kurse.notizen`     { [titelId]: { text, tag } }: «Why I watch this» per title (gold, smi or the id of a title of «Märkte»),
 *                        tag = the day it was written or last confirmed (Idee 30).
 *   `kurse.wunschkasse` { kassen: [{ id, name, quelle, href, ziel, gespart }] }: money set aside for one wish of «Träume und
 *                        Wünsche» (Idee 33); quelle = the id of the row of lib/ideen/uebersicht.js, name a copy of its text.
 * The sentence «why» of a buy or a sale (Idee 37) lives on the entry in `kurse.journal` (journal.js, `warum`).
 */
import { addMonths } from './rechnen.js';
import { zahlEin } from './bestand.js';

export const NOTIZEN_KEY = 'kurse.notizen';
export const KASSE_KEY = 'kurse.wunschkasse';
export const NOTIZ_MAX = 300;
/** After this many months Kursblick asks quietly whether the reason still holds. */
export const NOTIZ_MONATE = 12;

const text = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const dayOk = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);
const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);

// ---- Idee 30: «Why I watch this»

/** What was saved → { [id]: { text, tag } }; broken notes are left out. */
export function liesNotizen(v) {
  const out = {};
  if (!v || typeof v !== 'object' || Array.isArray(v)) return out;
  for (const id of Object.keys(v)) {
    const n = v[id];
    const tx = text(n?.text, NOTIZ_MAX);
    if (!text(id, 40) || !tx) continue;
    out[id] = { text: tx, tag: dayOk(n.tag) ? n.tag : '' };
  }
  return out;
}

/** Write (or with an empty text remove) the note of one title; `tag` is today. */
export function setzeNotiz(state, id, tx, tag) {
  const next = { ...state };
  const t = text(tx, NOTIZ_MAX);
  if (t) next[id] = { text: t, tag };
  else delete next[id];
  return next;
}

/** «Still true»: the note stays, its day becomes today, so the question comes again in a year. */
export const bestaetigeNotiz = (state, id, tag) => (state[id] ? { ...state, [id]: { ...state[id], tag } } : state);

/** Does the note ask «Does your reason still hold?»: written or confirmed NOTIZ_MONATE months ago or longer. */
export const notizFaellig = (n, heute) => !!(n?.tag && heute && addMonths(n.tag, NOTIZ_MONATE) <= heute);

// ---- Idee 37: «What happened after» a buy or a sale with a reason

/**
 * The close of the title 3 and 12 months after the entry against the price of the entry. preisAm(titel, tag) → francs per piece
 * (per gram for gold) or null; heute: today. → { drei, zwoelf } with each { tag, pct } (pct null while the day lies ahead or
 * no price is known, `offen` true while it lies ahead).
 */
export function danach(e, preisAm, heute) {
  const out = {};
  for (const [key, m] of [['drei', 3], ['zwoelf', 12]]) {
    const tag = addMonths(e.tag, m);
    if (tag > heute) {
      out[key] = { tag, pct: null, offen: true };
      continue;
    }
    const p = preisAm(e.titel, tag);
    out[key] = { tag, pct: p > 0 && e.preis > 0 ? (p / e.preis - 1) * 100 : null, offen: false };
  }
  return out;
}

/** The buys and sales with a reason, the newest first. */
export const mitWarum = (eintraege) =>
  (eintraege ?? []).filter((e) => (e.art === 'kauf' || e.art === 'verkauf') && e.warum).sort((a, b) => (a.tag < b.tag ? 1 : a.tag > b.tag ? -1 : 0));

// ---- Idee 33: «Wish fund»

/** What was saved → { kassen }; broken ones are left out. */
export function liesKasse(v) {
  const out = { kassen: [] };
  if (!v || !Array.isArray(v.kassen)) return out;
  const seen = new Set();
  for (const k of v.kassen) {
    const id = text(k?.id, 40);
    const name = text(k?.name, 120);
    const ziel = num(k?.ziel);
    if (!id || seen.has(id) || !name || !(ziel > 0)) continue;
    seen.add(id);
    const x = { id, name, ziel, gespart: num(k.gespart) > 0 ? k.gespart : 0 };
    const q = text(k.quelle, 60);
    if (q) x.quelle = q;
    const href = text(k.href, 120);
    if (href.startsWith('#/')) x.href = href;
    out.kassen.push(x);
  }
  return out;
}

/** A fund as typed ({ name, ziel, gespart, quelle?, href? }) → { kasse } or { error: 'name' | 'ziel' | 'gespart' }. */
export function pruefeKasse(d) {
  const name = text(d?.name, 120);
  if (!name) return { error: 'name' };
  const ziel = zahlEin(d.ziel);
  if (!(ziel > 0)) return { error: 'ziel' };
  const g = d.gespart === '' || d.gespart == null ? 0 : zahlEin(d.gespart);
  if (g == null || g < 0) return { error: 'gespart' };
  const kasse = { name, ziel, gespart: g };
  const q = text(d.quelle, 60);
  if (q) kasse.quelle = q;
  const href = text(d.href, 120);
  if (href.startsWith('#/')) kasse.href = href;
  return { kasse };
}

export function neueKasse(state, d, id) {
  const r = pruefeKasse(d);
  if (r.error) return r;
  return { state: { kassen: [...state.kassen, { id, ...r.kasse }] } };
}

export function aendereKasse(state, id, d) {
  const old = state.kassen.find((k) => k.id === id);
  if (!old) return { error: 'gone' };
  const r = pruefeKasse({ ...old, ...d });
  if (r.error) return r;
  return { state: { kassen: state.kassen.map((k) => (k.id === id ? { id, ...r.kasse } : k)) } };
}

export const loescheKasse = (state, id) => ({ kassen: state.kassen.filter((k) => k.id !== id) });

/** How far a fund is: → { pct (0–100), fehlt (francs still missing, 0 when reached), erreicht }. */
export function stand(k) {
  const pct = k.ziel > 0 ? Math.min(100, (k.gespart / k.ziel) * 100) : 0;
  return { pct, fehlt: Math.max(0, k.ziel - k.gespart), erreicht: k.gespart >= k.ziel };
}

/** The wishes a fund can be for: the dreams and the wish list of «Träume und Wünsche» (overview of lib/ideen), each once. */
export const wunschWahl = (ov) => [...(ov?.dreams?.rows ?? []), ...(ov?.wishes?.rows ?? [])].map((r) => ({ id: r.id, text: r.text, href: r.href, from: r.from }));
