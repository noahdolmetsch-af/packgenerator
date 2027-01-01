/**
 * «Suche am Ort» (Warteliste 1, V2; Noah 22.11.2026 «2a», «3b»): its own search field on top of Ich and Auswerten.
 * No sentence is taken apart (3b): a word field that finds the functions of the place. Touren has its own bar since 26.11.2026
 * (a field and four buttons that filter the list itself, `src/lib/touren/tourbar.js`).
 * Pure rules; SearchHere.svelte draws.
 */
import { FEATURES, findFeatures } from '../features.js';
import { placeOf, pageOf } from '../nav.js';

/** The pages that have the field: the exact address of the page, no sub-page. */
// Auswerten › Stand has no field since Noah «1a» 13.12.2026 (thread «Bereich Auswerten verbessern»): it starts with «Bereit»; the search at the top finds everything
const OF = { '#/me': 'me' };
export const hereKind = (hash = '') => OF[String(hash).split('?')[0].replace(/\/$/, '')] ?? null;

/** The place of a function (by its address). */
const placeOfFeature = (f) => placeOf(pageOf(String(f.href ?? '').split('?')[0]), f.href ?? '');
const IN_PLACE = { me: 'me', auswerten: 'analysis' };

/** The functions that belong to Ich or to Auswerten (their number is the «Searches n functions»). */
export const featuresOf = (kind) => FEATURES.filter((f) => f.href && !f.run && placeOfFeature(f) === IN_PLACE[kind]);

/**
 * «Ich: Suche findet die Zeilen der Seite» (Impeccable Ich 01.01.2027 F1, Noah «1a»): the field says «Find a setting», so the rows of the page
 * (Home place, Language, Appearance …) come first, each under the heading the page itself shows; the functions of the place follow.
 * `words` are extra words (German and English) a person may type for that row.
 */
export const PAGE_ROWS = {
  me: [
    { key: 'data', title: 'Data and backup', group: 'Data', href: '#/me/data', words: 'backup sichern sicherung restore wiederherstellen export import speichern datei daten' },
    { key: 'connections', title: 'Connections', group: 'Data', href: '#/me/connections', words: 'strava fitbit google see seetemperatur verbinden verbindung abgleich konto' },
    { key: 'docs', title: 'Documents', group: 'Data', href: '#/me/docs', words: 'dokument ausweis pass versicherung garantie pdf' },
    { key: 'trash', title: 'Recently deleted', group: 'Data', href: '#/me/trash', words: 'papierkorb geloescht gelöscht trash rückgängig zurückholen' },
    { key: 'reminders', title: 'Reminders and alerts', group: 'Reminders', href: '#/me/reminders', words: 'erinnerung hinweis mitteilung benachrichtigung push notification wetterwarnung news' },
    { key: 'look', title: 'Appearance and handling', group: 'Settings', href: '#/me/look', words: 'darstellung aussehen dunkel hell dark light farbe schrift schriftart grösse grosse text theme startseite start' },
    { key: 'werte', title: 'Own values', group: 'Settings', href: '#/me/werte', words: 'eigene werte zahlen grenzen schwelle packen schritt' },
    { key: 'lists', title: 'Lists and types', group: 'Settings', href: '#/me/lists', words: 'listen typen kategorien checks vorabend' },
    { key: 'place', title: 'Home place', group: 'Settings', href: '#/me?wohnort', words: 'wohnort zuhause heimat standort adresse stadt ort home' },
    { key: 'lang', title: 'Language', group: 'Settings', jump: '[data-row="lang"]', words: 'sprache deutsch english englisch language' },
    { key: 'search', title: 'Search|page', group: 'Settings', href: '#/me/suche', words: 'suche sprechen mikrofon antwort' },
    { key: 'calm', title: 'Calm and personal', group: 'Settings', href: '#/me/ruhig', words: 'ruhig persönlich weniger brief' },
    { key: 'assistant', title: 'Assistant', group: 'The app', href: '#/assistent', words: 'assistent gemini fragen ki hilfe' },
    { key: 'help', title: 'Help and functions', group: 'The app', href: '#/features', words: 'hilfe funktionen handbuch anleitung tastenkürzel' },
    { key: 'news', title: 'What is new', group: 'The app', href: '#/me/news', words: 'neu neuigkeiten release version' },
    { key: 'log', title: 'Improvement log', group: 'The app', href: '#/me/logbuch', words: 'logbuch verbesserung problem fehler wunsch' },
    { key: 'privacy', title: 'Privacy and terms', group: 'The app', href: '#/me/privacy', words: 'datenschutz nutzung privatsphäre bedingungen' },
  ],
};

/** The heading of the page a function of Ich sits under (for the line below a hit); what no heading holds is a «place». */
export function groupOfHref(href = '', title = '') {
  const h = String(href);
  if (/^#\/me\/(data|connections|fitbit|docs|trash)/.test(h)) return 'Data';
  if (/^#\/me\/(reminders|push|hinweise)/.test(h)) return 'Reminders';
  if (/^#\/me\/(look|werte|lists|checks|suche|ruhig)/.test(h)) return 'Settings';
  if (/^#\/(assistent|features)/.test(h) || /^#\/me\/(news|logbuch|privacy|karte|handbook|regeln)/.test(h)) return 'The app';
  if (h.split('?')[0] === '#/me') return /keyboard/i.test(title) ? 'The app' : 'Try out and tidy up';
  return 'Other places|list';
}

const low = (s) => String(s ?? '').toLowerCase();

/** The rows of the page and the functions of the place that fit the words: [{ id, title, sub, featureId | href | jump }]. */
export function placeRows(q, kind, tr = (s) => s) {
  const own = new Set(featuresOf(kind).map((f) => f.id));
  const words = low(q).trim().split(/\s+/).filter(Boolean);
  const fit = (PAGE_ROWS[kind] ?? []).filter((r) => {
    if (low(q).trim().length < 2) return false;
    const hay = low([r.title, tr(r.title), r.words].join(' '));
    return words.every((w) => hay.includes(w));
  });
  fit.sort((a, b) => Number(low(tr(b.title)).startsWith(words[0])) - Number(low(tr(a.title)).startsWith(words[0])));
  const rows = fit.map((r) => ({ id: `row-${r.key}`, rowKey: r.key, title: tr(r.title), sub: tr(r.group), href: r.href, jump: r.jump }));
  const seen = new Set(rows.map((r) => low(r.title)));
  // one title, one line: two functions with the same name («Lists and types» twice) show once
  const funcs = findFeatures(q, tr)
    .filter((r) => own.has(r.featureId) && !seen.has(low(r.title)) && seen.add(low(r.title)))
    .map((r) => {
      const f = FEATURES.find((x) => x.id === r.featureId);
      return { ...r, sub: tr(groupOfHref(f?.href, f?.title)) };
    });
  return [...rows, ...funcs];
}

/** How many things the field searches: functions plus the rows of the page. */
export const searchCount = (kind) => featuresOf(kind).length + (PAGE_ROWS[kind]?.length ?? 0);
