/**
 * German and English (v0.20.0). The app is written in English; `t('English text')` gives the
 * German text when the language is German. Texts with numbers or names use placeholders:
 * t('{n} items', { n: 3 }) → "3 Teile". A text without a German entry stays English, so nothing
 * ever goes missing. The German texts live in i18n/de/*.js, one file per part of the app.
 *
 * The language is remembered per device (localStorage "lang"). Without a choice yet (a first start)
 * the browser's language decides: German when it starts with "de", else English (v0.30.2, L9).
 * Learnings, notes and names you typed stay as you wrote them. Gear items show their German
 * name (item.nameDe) when there is one: use nameOf(item).
 */
import { setNameLang } from './stravanames.js';

// Kern verkleinern (Noah 30.10.2026 «1+2»): the German texts are about 3 MB, so they are a separate set of files, fetched by
// loadDe() before the first screen when the app is German. Until then DE is empty and t() gives the English text, so nothing ever breaks.
// «Grösse» (Noah «a» 06.12.2026): only the texts that the first screen needs («core», about a fifth) come before it (loadDeCore, called by
// main.js); the rest (`virtual:de-rest`, both written by the build, scripts/de-split.mjs) comes right after it (loadDe, called by start.js when
// the page is quiet) and before any other page opens (LazyPage waits for it). loadDe() is the whole dictionary, as it always was (tests, the
// small apps and the shops' German words use it). A text of the rest that was asked for before it came shows English for a moment and
// turns German by itself: t() reads `lang.rev`, which changes once when the rest arrives.
let DE = {};
let GEAR_DE = {};
let deLoad = null;
let restLoad = null;
let restDone = false;
let missed = false; // a text was asked for before the rest was there (it may be one of the rest)
/** Fetch the German texts of the first screen once (main.js, before the first screen). */
export const loadDeCore = () => (deLoad ??= Promise.all([import('virtual:de-core'), import('./i18n/de/gear.js')]).then(([m, g]) => { DE = m.default; GEAR_DE = g.default; }));
/** Fetch the whole German dictionary once: the first screen's texts and then the rest. Resolves when t() knows every text. */
export const loadDe = () =>
  (restLoad ??= loadDeCore()
    .then(() => import('virtual:de-rest'))
    .then((m) => {
      Object.assign(DE, m.default);
      restDone = true;
      if (missed) lang.rev++; // only when a text was shown in English meanwhile: no second drawing of the page otherwise
    }));
/** The German texts as far as they are loaded (for places that always need German, like the bike shop sheet: wait for loadDe() first). */
export const deTexts = () => DE;
/** The gear file's own German words (a few differ from the shared ones: «Velobekleidung»); the gear import reads both. */
export const deGearTexts = () => GEAR_DE;
// German texts that load later than the start, with the part that needs them (the «Good to know» tips, wissen/load.js)
let LATER = {};
/** Add German texts that were loaded after the start. */
export const addDe = (texts) => {
  LATER = { ...LATER, ...texts };
};

const KEY = 'lang';
/** The browser's own language: German for de, de-CH, de-DE …, else English. */
export const browserLang = (nav = typeof navigator === 'undefined' ? null : navigator) => (/^de\b/i.test(nav?.language ?? '') ? 'de' : 'en');
/** The saved choice wins; without one the browser's language. */
export const pickLang = (saved, nav) => (saved === 'de' || saved === 'en' ? saved : browserLang(nav));
const read = () => {
  let saved = null;
  try {
    saved = localStorage.getItem(KEY);
  } catch {
    /* private mode: no saved choice */
  }
  return pickLang(saved);
};

export const lang = $state({ v: typeof window === 'undefined' ? 'en' : read(), rev: 0 });
// stravanames.js reads the language through this (it must stay loadable without runes, see there)
setNameLang(() => lang.v);

export async function setLang(v) {
  if (v === 'de') await loadDe();
  lang.v = v === 'de' ? 'de' : 'en';
  try {
    localStorage.setItem(KEY, lang.v);
  } catch {
    /* private mode: only this visit */
  }
  document.documentElement.lang = lang.v;
}

// Klick-Rundgang 22.10.2026 H14: a value that ends with a dot («19. Okt.», «Sa 24.») before a sentence's own dot
// gives one dot, not «19. Okt..»
const fill = (text, vars) =>
  vars
    ? text.replace(/\{(\w+)\}(\.(?!\.))?/g, (m, k, dot) => {
        const v = vars[k];
        if (v == null) return m;
        return dot && /[^.]\.$/.test(String(v)) ? String(v) : `${v}${dot ?? ''}`;
      })
    : text;

/**
 * The text in the current language. vars fill {placeholders}. 'Done|task' is "Done" in English
 * with its own German word, for the few English words that need two German ones.
 */
export function t(en, vars) {
  if (typeof en !== 'string') return en ?? '';
  let de = null;
  if (lang.v === 'de') {
    void lang.rev;
    de = DE[en] ?? LATER[en];
    if (de === undefined && !restDone) missed = true;
  }
  return fill(de ?? en.replace(/\|[a-z]+$/, ''), vars);
}

/** One or many: tn(n, '{n} item', '{n} items'). Both forms need a German entry. */
export const tn = (n, one, many, vars = {}) => t(n === 1 ? one : many, { n, ...vars });

/** Is German on? For the few places that build a sentence differently. */
export const isDe = () => lang.v === 'de';

/** Locale for dates and numbers: Swiss German or British English. */
export const locale = () => (lang.v === 'de' ? 'de-CH' : 'en-GB');

/** A number with thousands separators in the current language (1’460 or 1,460). */
export const num = (n) => {
  if (n == null) return '';
  const s = Number(n).toLocaleString(lang.v === 'de' ? 'de-CH' : 'en');
  return /^[-−]0([.,]0+)?$/.test(s) ? s.replace(/^[-−]/, '') : s; // «−0» (a small minus that rounds to nothing) is shown as 0
};

/**
 * v0.30.2 (test P4.1/PL3.12): a bag's own name (stored as typed, often English like "Seat pack 14 L")
 * with its common words in German when German is on: "Satteltasche 14 L".
 */
const BAG_WORDS = [['Bottle cages', 'Flaschenhalter'], ['Bottle cage', 'Flaschenhalter'], ['Tool bag', 'Werkzeugtasche'], ['down tube', 'Unterrohr'], ['seat tube', 'Sitzrohr'], ['top tube', 'Oberrohr'], ['head tube', 'Steuerrohr'], ['Seat pack', 'Satteltasche'], ['Saddle bag', 'Satteltasche'], ['Frame bag', 'Rahmentasche'], ['Top tube bag', 'Oberrohrtasche'], ['Handlebar roll', 'Lenkerrolle'], ['Handlebar bag', 'Lenkertasche'], ['Stem bag', 'Vorbautasche'], ['Feed bag', 'Vorbautasche'], ['Fork cage', 'Gabelhalter'], ['Fork bag', 'Gabeltasche'], ['Downtube bag', 'Unterrohrtasche'], ['Backpack', 'Rucksack'], ['Hip bag', 'Hüfttasche'], ['Hip pack', 'Hüfttasche'], ['large', 'gross'], ['small', 'klein'], ['medium', 'mittel']];
export function bagName(name) {
  const s = String(name ?? '');
  if (lang.v !== 'de') return s;
  return BAG_WORDS.reduce((out, [en, de]) => out.replace(new RegExp(`\\b${en}\\b`, 'gi'), de), s);
}

/**
 * Velos aufräumen (Noah 23.11.2026): the notes and photo names that came in with the first import are English («Newly ordered (October 2026)»,
 * «Canyon (maker photo)»). With German on they are shown in German; only these known phrases and «Month Year» change, the stored text never does,
 * and a name Noah typed himself stays as it is.
 */
const IMPORT_WORDS = [['Newly ordered', 'Neu bestellt'], ['maker photo', 'Herstellerfoto'], ['maker\'s photo', 'Herstellerfoto']];
const MONTHS = { January: 'Januar', February: 'Februar', March: 'März', April: 'April', May: 'Mai', June: 'Juni', July: 'Juli', August: 'August', September: 'September', October: 'Oktober', November: 'November', December: 'Dezember' };
export function importText(text) {
  const s = String(text ?? '');
  if (lang.v !== 'de') return s;
  const known = IMPORT_WORDS.reduce((out, [en, de]) => out.replace(new RegExp(en.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), de), s);
  return known === s ? s : known.replace(new RegExp(`\\b(${Object.keys(MONTHS).join('|')})(?= \\d{4}\\b)`, 'g'), (m) => MONTHS[m]);
}

/** v0.30.2 (test V9.8/V9.12): a stored day ("2026-10-08") as people read it: "8. Okt. 2026" / "8 Oct 2026". */
export const dateOf = (iso) => {
  if (!iso || !/^\d{4}-\d{2}-\d{2}/.test(iso)) return iso ?? '';
  return new Date(`${iso.slice(0, 10)}T00:00:00Z`).toLocaleDateString(locale(), { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
};

/** A gear item's name: the German one when German is on and there is one. */
export const nameOf = (item) => (item ? (lang.v === 'de' && item.nameDe ? item.nameDe : item.name) : '');
