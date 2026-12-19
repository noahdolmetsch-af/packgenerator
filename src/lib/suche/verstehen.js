/**
 * «Suche versteht Sätze» (Noah «1b 2b 3a 4b 5a» 19.12.2026, `docs/decisions/suche-versteht.md`): the search reads a sentence the way
 * it is said. The small words go («wie lade ich eine route hoch» → «route hochladen»), a word counts by its stem («geschlafen»
 * finds «Schlaf», «müde» finds «Müdigkeit»), a split verb is put together again («lade … hoch» → «hochladen»), and the words of
 * everyday and Swiss German find the app's words («putzen» → «waschen», «Znüni» → «Verpflegung», «Pneu» → «Reifen»).
 * No AI and no data: pure rules, the same on every device. Tested in tests/suche-verstehen.test.js.
 *
 * termsOf(q) → { terms: [{ word, alts }], dropped: [words], said: 'route hochladen', changed }
 *   every term must fit (alts: the word, its stem and the words that mean the same, all folded); `said` is what the search looked for.
 */

/**
 * Lower case, umlauts as ae/oe/ue, ß as ss, only letters, digits and «_» (the same as search.js fold, plus the signs gone).
 * «_» stays inside a word: «test_data_sm_» is one typed word, not three.
 */
export const foldWord = (s) =>
  String(s ?? '')
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9_]+/g, ' ')
    .trim();

/** Small words that say nothing about the topic (folded; German, Swiss German and English). */
export const FILLER = new Set(
  (
    'wie was wo wann warum wieso weshalb wer welche welcher welches welchen wieviel ' +
    'ich du er sie es man wir mich mir dich dir mein meine meinen meinem meiner meines dein deine deinen ' +
    'der die das den dem des ein eine einen einem einer eines kein keine ' +
    'und oder aber mit ohne fuer fuers von vom zu zum zur im in ins an am auf aufs aus bei beim ueber unter nach vor ' +
    'ist sind bin bist war waren sein wird werden wurde habe hab hast hat haben hatte kann koennen konnte ' +
    'soll sollte muss muessen darf will moechte mag gibt geht gehts gibts tun tue mache machen ' +
    'noch schon auch mal nur so da dort hier jetzt bitte eigentlich denn doch gerne oft viel viele sehe sieht sehen finde findet zeigt ' +
    'isch hani hesch het gaht chan cha wo wie de d s es en e ' +
    'how what where when why who which i you my me the a an and or with for of to in on at is are am was do does did can could ' +
    'should would please'
  ).split(' '),
);

/** The particle of a split verb («lade … hoch», «stelle … um»), put in front of the verb again. */
const PARTICLES = new Set(['hoch', 'runter', 'herunter', 'an', 'ab', 'aus', 'ein', 'auf', 'um', 'zu', 'weg', 'nach', 'mit', 'vor', 'zurueck', 'los', 'fest']);

/**
 * Words that mean the same for the search (folded). Each group: everyday and Swiss words with the word the app uses.
 * Only words of 4 letters and more are searched as a part of a word; shorter ones must stand alone.
 */
export const EVERYDAY = [
  ['putzen', 'waschen', 'reinigen', 'gewaschen', 'sauber'],
  ['muede', 'muedigkeit', 'erschoepft', 'erholung', 'erholt', 'bereitschaft'],
  ['znueni', 'zvieri', 'verpflegung', 'zwischenverpflegung', 'snack', 'riegel', 'proviant'],
  ['helm', 'velohelm', 'fahrradhelm', 'velo helm'],
  ['handy', 'telefon', 'smartphone', 'phone'],
  ['akku', 'powerbank', 'batterie', 'strom', 'aufladen'],
  ['urlaub', 'ferien', 'abwesend', 'abwesenheit'],
  ['pneu', 'reifen', 'pneus', 'tyre', 'tire'],
  ['gepaeck', 'packliste', 'packen', 'gewicht'],
  ['dunkelmodus', 'nachtmodus', 'dunkel', 'farbwelt', 'dark mode'],
  ['velo', 'fahrrad', 'bike', 'velos', 'fahrraeder'],
  ['hochladen', 'upload', 'importieren'],
  ['route', 'strecke', 'gpx', 'track'],
  ['trainieren', 'training', 'trainiert'],
  ['schlafen', 'schlaf', 'geschlafen'],
  ['wochenbilanz', 'wochenblick', 'woche', 'diese woche'],
  ['englisch', 'sprache', 'english', 'language'],
  ['sichern', 'backup', 'sicherung', 'datensicherung'],
  ['service', 'wartung', 'werkstatt', 'pflege'],
  ['bremse', 'bremsen', 'bremsbelaege', 'belaege'],
  ['regen', 'regenjacke', 'nass', 'regenschutz'],
  ['kalt', 'kaelte', 'warm', 'anziehen', 'kleider'],
  ['paesse', 'gipfel', 'gipfelbuch'],
  ['ausflug', 'ausfahrt', 'tour', 'tagestour'],
  ['erinnerung', 'erinnere', 'merken', 'wecker'],
];
const SAME = new Map();
for (const g of EVERYDAY) for (const w of g) SAME.set(w, [...new Set([...(SAME.get(w) ?? []), ...g.filter((x) => x !== w)])]);

/** The first part of a joined word the app knows («fahrradhelm» → «helm», «kettenoel» → «kette» + «oel»). */
const FRONTS = ['fahrrad', 'ketten', 'winter', 'sommer', 'schlaf', 'handy', 'regen', 'trink', 'velo', 'berg'];

/**
 * The stem of a folded word: the endings of German go (plural, verbs, «ge…en» of the past), so «geschlafen» → «schlaf»,
 * «fahrten» → «fahrt». Short words stay as they are: the stem keeps at least 5 letters, so «reifen» never becomes «reif» (in «Streifen»)
 * and «sichern» never «sich».
 */
export function stemOf(word) {
  let w = String(word ?? '');
  if (w.length < 6) return w;
  if (/^ge[a-z]{4,}en$/.test(w)) w = w.slice(2); // geschlafen, gefahren, gewaschen
  for (const end of ['ungen', 'ern', 'en', 'er', 'es', 'em', 'st', 'e', 'n', 's', 't']) {
    if (w.endsWith(end) && w.length - end.length >= 5) return w.slice(0, -end.length);
  }
  return w;
}

/** All the forms one word is looked for in (folded): itself, its stem, the words that mean the same and their stems, the parts of a joined word. */
export function altsOf(word) {
  const w = foldWord(word);
  const out = new Set([w]);
  const add = (x) => {
    if (!x) return;
    out.add(x);
    const s = stemOf(x);
    if (s.length >= 5) out.add(s);
  };
  add(w);
  for (const x of SAME.get(w) ?? SAME.get(stemOf(w)) ?? []) add(x);
  const front = FRONTS.find((f) => w.startsWith(f) && w.length - f.length >= 3);
  if (front) {
    const rest = w.slice(front.length);
    out.add(rest); // «oel» of «kettenoel»: 3 letters fit only as a whole word
    for (const x of SAME.get(rest) ?? []) add(x);
  }
  // the same word as written by the app: «ue» for ü stays, and short forms of 3 letters stand alone (see fits)
  return [...out].filter((x) => x.length >= 3);
}

/**
 * Does one form fit the (folded, padded) text? Forms of 5+ letters fit as a part of a word, forms of 4 only at the start of a
 * word («velo» in «velotour», «akku» in «akkus», not «helm» in «velohelm»), shorter ones only as a whole word.
 */
export const fitsForm = (hay, a) => (a.length >= 5 ? hay.includes(a) : a.length === 4 ? hay.includes(` ${a}`) : hay.includes(` ${a} `));

/** Does a term (one of its forms) fit the text? hay: folded and padded with spaces (` text `). */
export const fitsTerm = (hay, term) => term.alts.some((a) => fitsForm(hay, a));

/** The folded text to look in: all fields joined, padded with spaces. */
export const hayOf = (...fields) => ` ${foldWord(fields.flat().filter(Boolean).join(' '))} `;

/**
 * The terms of a search. Small words go (unless nothing else is left), a split verb is joined («lade … hoch» → «hochlade»).
 * changed: the search looks for something other than the plain typed words (small words left out, a verb joined, or a word of EVERYDAY).
 */
export function termsOf(q) {
  const raw = foldWord(q).split(' ').filter(Boolean);
  if (!raw.length) return { terms: [], dropped: [], said: '', changed: false };
  let words = raw.filter((w) => !FILLER.has(w));
  const dropped = raw.filter((w) => FILLER.has(w));
  if (!words.length) words = raw; // «wie was» alone: keep it, there is nothing else
  let joined = false;
  // a particle at the end goes in front of the verb before it («lade route hoch» → «hochlade route»)
  const last = words.at(-1);
  if (words.length >= 2 && PARTICLES.has(last) && dropped.length) {
    const verb = words.findIndex((w) => w.length >= 3 && !PARTICLES.has(w));
    if (verb >= 0) {
      words = words.slice(0, -1).map((w, i) => (i === verb ? `${last}${w}` : w));
      joined = true;
    }
  }
  const terms = words.map((w) => ({ word: w, alts: altsOf(w) }));
  const said = words.map((w) => (joined && /^(hoch|runter|an|ab|aus|ein|auf|um|zu|weg)lad/.test(w) ? w.replace(/lade?$/, 'laden') : w)).join(' ');
  const everyday = words.some((w) => SAME.has(w) || SAME.has(stemOf(w)));
  return { terms, dropped: words === raw ? [] : dropped, said, changed: dropped.length > 0 || joined || everyday };
}

/**
 * How well a term fits a text, 0…1: the typed word itself counts more than a word of the same meaning or a stem, and a
 * form at the start of a word more than one inside a word («reifen» in «Reifendruck» before «reife» in «Streifen»).
 */
export function fitScore(hay, term) {
  let best = 0;
  for (const a of term.alts) {
    if (!fitsForm(hay, a)) continue;
    const q = (a === term.word ? 1 : 0.75) * (hay.includes(` ${a}`) ? 1 : 0.5);
    if (q > best) best = q;
  }
  return best;
}

/** The rank of a thing for the terms: each term by its best field (`parts`: [[text, weight]], e.g. title 3, words 2, text 1). */
export function rankOf(parts, terms) {
  const hays = parts.map(([text, w]) => [hayOf(text), w]);
  return terms.reduce((sum, term) => sum + Math.max(0, ...hays.map(([hay, w]) => w * fitScore(hay, term))), 0);
}

/** How many terms fit the text (for «Ähnliche Treffer»). */
export const countTerms = (hay, terms) => terms.filter((t) => fitsTerm(hay, t)).length;

/** Every term fits the text. */
export const allTerms = (hay, terms) => terms.length > 0 && terms.every((t) => fitsTerm(hay, t));

/** «Ähnliche Treffer» (Noah «2b» 19.12.2026) show when fewer results than this stand there. */
export const SIMILAR_BELOW = 3;
