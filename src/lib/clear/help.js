/**
 * Paket Q Zusatz 2 «Hilfe-Suche in Alltagssprache» (Noah 19.10.2026 «1-3 alle a»): a question like
 * «Wo stelle ich das Backup-Passwort ein?» finds the function that answers it. The search's own rule
 * (every word must fit) finds nothing for a whole question; here the small words are left out and each
 * function counts how many of the other words fit its title, text, words and «So geht's» steps (English
 * and the shown language). The best three, with their first step as the line under the title.
 * Pure (tr is t()), tested in tests/help.test.js.
 */
import { FEATURES, FEATURE_GROUPS } from '../features.js';
import { termsOf, fitScore, fitsForm } from '../suche/verstehen.js';

// «Start kleiner» (19.12.2026, size-guard at 100 %): the «So geht's» steps (know/howto.js, about 72 KB) are no longer part of the start;
// they load with the first question in the search (loadHowto). Until then a function is found by its title, text and words alone.
let HOWTO = {};
let howtoLoad = null;
/** Load the steps once (the search calls it when you start typing); resolves to true, or false when the file cannot be loaded now. */
export const loadHowto = () =>
  (howtoLoad ??= import('../know/howto.js').then(
    (m) => {
      HOWTO = m.HOWTO;
      return true;
    },
    // offline before the file was kept (or a new version on the server): no error, the search works without the steps and asks again next time
    () => {
      howtoLoad = null;
      return false;
    },
  ));
/** Are the steps there? */
export const howtoReady = () => howtoLoad !== null && Object.keys(HOWTO).length > 0;

const fold = (s) =>
  String(s ?? '')
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, ' ');

/** Small words of a question (German and English, folded) that say nothing about the topic. */
export const STOP = new Set(
  (
    'wo wie was wann warum wer welche welcher welches kann koennen ich du man mein meine meinen mir mich dich dein deine ' +
    'das der die den dem des ein eine einen einem einer und oder mit fuer von zu zum zur im in an am auf aus bei ist sind ' +
    'wird werden gibt es sich ein ein mal noch auch nicht kein keine bitte so da dort hier finde finden stelle stellen ' +
    'mache machen tue tun geht gehen sehe sehen will moechte soll muss brauche einstellen ein aendern ' +
    'where how what when why who which can could i you my me the a an and or with for of to in on at is are it do does ' +
    'find set change make see want need please'
  ).split(' '),
);

/** The words of a question that carry its topic (folded, without the small words, at least 3 letters). */
export const topicWords = (q) => [...new Set(fold(q).split(' ').filter((w) => w.length >= 3 && !STOP.has(w)))];

/** Does a question look like a question (a «?», or four words or more)? */
export const isQuestion = (q) => /\?\s*$/.test(String(q ?? '')) || String(q ?? '').trim().split(/\s+/).length >= 4;

/** A word fits the text: as it is, or its start (5 letters) for longer words («passworts», «sicherungen»). */
const fits = (hay, w) => hay.includes(w) || (w.length >= 7 && hay.includes(w.slice(0, 5)));

/**
 * The functions that answer a question, best first: [{ id, featureId, title, sub, score }].
 * At least half of the topic words (one at least) must fit.
 */
export function helpAnswers(q, tr = (s) => s, max = 3) {
  // «Suche versteht Sätze» (Noah «1b» 19.12.2026): each topic word with its forms (stem, a split verb joined, the app's word for an everyday word)
  const words = termsOf(q).terms.filter((x) => x.word.length >= 3 && !STOP.has(x.word));
  if (!words.length) return [];
  const need = Math.max(1, Math.ceil(words.length / 2));
  const texts = FEATURES.map((f) => {
    const steps = HOWTO[f.id] ?? [];
    return { f, steps, head: fold([f.title, tr(f.title), f.words].join(' ')), body: fold([f.text, tr(f.text), ...steps, ...steps.map((s) => tr(s))].join(' ')) };
  });
  // a form of the word fits like in the top search; the loose start (7+ letters) only for the typed word, never for a word of the same meaning («datensicherung» is no «daten»)
  const hit = (hay, w) => w.alts.some((a) => fitsForm(hay, a)) || fits(hay, w.word);
  // a rare word says more than a common one («sichern» more than «Daten», «Englisch» more than «App»)
  const weight = new Map(words.map((w) => [w, Math.log(1 + texts.length / (1 + texts.filter((x) => hit(` ${x.head} ${x.body} `, w)).length))]));
  return texts.map(({ f, steps, head, body }) => {
    let score = 0;
    let n = 0;
    for (const w of words) {
      // the typed word before a word of the same meaning, the start of a word before its inside (suche/verstehen.js fitScore)
      const inHead = hit(` ${head} `, w) ? 2 * Math.max(0.25, fitScore(` ${head} `, w)) : 0;
      const inBody = hit(` ${body} `, w) ? Math.max(0.25, fitScore(` ${body} `, w)) : 0;
      if (inHead || inBody) (score += Math.max(inHead, inBody) * weight.get(w)), n++;
    }
    return { f, steps, score, n };
  })
    .filter((x) => x.n >= need)
    .sort((a, b) => b.score - a.score || b.n - a.n)
    .slice(0, max)
    .map(({ f, steps, score, n }) => ({
      id: `help-${f.id}`,
      n,
      of: words.length,
      featureId: f.id,
      title: tr(f.title),
      sub: steps[0] ? tr(steps[0]) : tr(FEATURE_GROUPS.find((g) => g.key === f.group)?.label ?? ''),
      score,
    }));
}
