/**
 * «Menü klarer machen» (Noah «1-5a» 07.12.2026): a page that got a new name is still found by its old one. The search reads only the
 * present labels (nav/seiten.js), so every renamed page lists its old names here; `tests/alte-namen.test.js` checks that each old
 * and each new name finds the page. A new rename adds a line (never remove one: people type what they knew).
 * { href, alt: the old names (German, as typed), neu: the present German name }
 */
export const ALTE_NAMEN = [
  { href: '#/week', alt: ['Woche'], neu: 'Diese Woche' },
  { href: '#/auswerten', alt: ['Heute'], neu: 'Stand' },
  { href: '#/auswerten/woche', alt: ['Woche', 'Wochenrückblick'], neu: 'Wochenblick' },
  { href: '#/bikes', alt: ['Velos'], neu: 'Meine Velos' },
  { href: '#/pack/templates', alt: ['Set', 'Sets', 'Packset', 'Packsets', 'Mitnehmen'], neu: 'Vorlagen' }, // «Packvorlagen auffindbar» (Noah «1a» 18.12.2026): the tab «Sets» became «Mitnehmen» on 01.12.2026; the saved packing list is still looked for as a set
  { href: '#/flow/milestones', alt: ['Meilensteine'], neu: 'Erreicht' },
  { href: '#/me/agenda', alt: ['Termine und Aufgaben'], neu: 'Termine' },
  { href: '#/flow/ziele', alt: ['Ziele im Blick'], neu: 'Ziele' },
  { href: '#/flow/wochenplan', alt: ['Plan anpassen'], neu: 'Wochenplan' },
  { href: '#/me/compass', alt: ['Mein Kompass'], neu: 'Kompass' },
  { href: '#/trips/abenteuer/naechstes', alt: ['Nächstes Abenteuer', 'Als Nächstes'], neu: 'Für heute' }, // «Vorschläge unter einem Dach» (Noah «1-5a» 02.01.2027): «Als Nächstes» is «Für heute», one switch of Vorschläge
  { href: '#/auswerten/fragen', alt: ['Frag deine Daten'], neu: 'Fragen' },
  { href: '#/trips/rides', alt: ['Fahrten aus Strava', 'Fahrten', 'Wochenfahrten'], neu: 'Strava-Fahrten' }, // «Touren neu ordnen» (Noah «3» 12.12.2026): the tab «Fahrten» in Touren took the name «Wochenfahrten»; «Strava-Fahrten» since 29.12.2026 (Noah «alle befunde lösen», Frage 5b)
  { href: '#/debrief', alt: ['Rückblick'], neu: 'Fahrten' },
  { href: '#/flow/auswertung', alt: ['Deine Antworten ausgewertet'], neu: 'Antworten ausgewertet' },
  { href: '#/me/weiss', alt: ['Was die App über dich weiss'], neu: 'Was die App weiss' },
];

const path = (h) => String(h ?? '').split('?')[0];

/** The old names of the page at an address, as one string of words for the search ('' when it has none). */
/** The old names of a page as a list (to find the one that equals the search exactly). */
export const altList = (href) => ALTE_NAMEN.filter((e) => path(e.href) === path(href)).flatMap((e) => e.alt);
/** The present name(s) of a renamed page: typing it names the page exactly (N-6: «Stand» is the first page of Auswerten, whose row is called «Auswerten»). */
export const neuList = (href) => ALTE_NAMEN.filter((e) => path(e.href) === path(href)).map((e) => e.neu);
export const altWords = (href) => ALTE_NAMEN.filter((e) => path(e.href) === path(href)).flatMap((e) => e.alt).join(' ');
