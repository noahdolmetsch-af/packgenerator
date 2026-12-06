/**
 * «Vorschläge der App» on Inspiration (Noah 05.12.2026 «1a 2a 3a 4a 5b», thread «Interessante Links für die App sammeln»):
 * a short list of links the app picked itself, sorted by theme, next to your own links. Only links: nothing is fetched,
 * no text or picture from the pages is copied (as for your own links). Every link can be read for free, one is partly
 * paid and says so (`cost: 'part'`). `lang` is the language of the page: 'en' gets a small «EN», and «Only German» hides it.
 *
 * - Where it shows: Inspiration › chip «Suggestions of the app» (all links, a chip per theme) and, as one quiet row, in the «?»
 *   window of the pages that fit a theme (themeOfHash, row `VorschlagZeile.svelte`).
 * - What you can do: open a link, keep it as your own link («Keep as my link», the dialog of Inspiration opens with it), or
 *   «Not for me» (hides it, with Undo). The choice «Only German» and the hidden links live in settings 'inspoApp' (in the backup).
 * - The list is curated by hand and checked in the browser before it goes in; a page that moves is changed here, nothing else.
 * Pure functions, tested in tests/appvorschlaege.test.js. Texts are English keys for t(), German in i18n/de/appvorschlaege.js.
 */

export const APP_KEY = 'inspoApp';
/** The default of the settings value. */
export const APP_DEFAULT = { onlyDe: false, hidden: [] };

/** The themes, in the order of the chips. `name|vs` is the English key (German in i18n/de/appvorschlaege.js). */
export const THEMES = [
  { key: 'bikepacking', name: 'Bikepacking|vs' },
  { key: 'races', name: 'Races|vs' },
  { key: 'tours', name: 'Tours in Switzerland|vs' },
  { key: 'ski', name: 'Ski tours and avalanches|vs' },
  { key: 'training', name: 'Training and recovery|vs' },
  { key: 'meditation', name: 'Meditation|vs' },
  { key: 'tennis', name: 'Tennis|vs' },
  { key: 'cooking', name: 'Cooking|vs' },
  { key: 'repair', name: 'Mend your bike|vs' },
];
export const THEME = Object.fromEntries(THEMES.map((x) => [x.key, x]));

/** The links. title/why: English keys for t(); lang: language of the page; cost: 'part' = partly paid. */
export const SUGGESTIONS = [
  { id: 'bp-routes', theme: 'bikepacking', url: 'https://bikepacking.com/routes/', title: 'Bikepacking.com: routes|vs', why: 'Carefully described routes from all over the world, with a map and stages.', lang: 'en' },
  { id: 'bp-setups', theme: 'bikepacking', url: 'https://bikepacking.com/bikepacking-101/setups/', title: 'Bikepacking.com: setups|vs', why: 'How others load their bike. It fits «which item goes in which bag».', lang: 'en' },
  { id: 'bp-meals', theme: 'bikepacking', url: 'https://bikepacking.com/plan/9-bikepacking-meal-ideas-and-tips/', title: '9 bikepacking meal ideas|vs', why: 'Meal ideas and tips for the road.', lang: 'en' },
  { id: 'bp-cold', theme: 'bikepacking', url: 'https://bikepacking.com/plan/ultralight-bikepacking-gear-list-for-cold-weather/', title: 'Packing list for cold weather|vs', why: 'A finished list with weights to compare with your own (the article is older).', lang: 'en' },
  { id: 'bp-weekend', theme: 'bikepacking', url: 'https://www.bike-x.de/alle-radarten/gravelbike/bikepacking-wochenende-tipps/', title: '5 tips for a bikepacking weekend|vs', why: 'Short tips for getting started, in German.', lang: 'de' },
  { id: 'lighterpack', theme: 'bikepacking', url: 'https://lighterpack.com/welcome', title: 'LighterPack|vs', why: 'A free tool for packing lists with weights, which you can share.', lang: 'en' },
  { id: 'td-rules', theme: 'races', url: 'https://tourdivide.org/the_rules', title: 'Tour Divide: rules|vs', why: 'The rules of the original race: alone and without outside help.', lang: 'en' },
  { id: 'td-about', theme: 'races', url: 'https://tourdivide.org/about', title: 'Tour Divide: background|vs', why: 'Background and route of the best-known divide race.', lang: 'en' },
  { id: 'amr', theme: 'races', url: 'https://www.atlasmountainrace.com/therace', title: 'Atlas Mountain Race|vs', why: 'The official page: route, checkpoints and duties such as helmet and insurance.', lang: 'en' },
  { id: 'tcr', theme: 'races', url: 'https://reportage.transcontinental.cc/?page_id=126', title: 'Transcontinental: rules|vs', why: 'The rules of the TCR: control points and no outside help.', lang: 'en' },
  { id: 'gtj', theme: 'races', url: 'https://www.myswitzerland.com/de-ch/erlebnisse/veranstaltungen/gravel-trans-jura/', title: 'Gravel Trans Jura|vs', why: 'A bikepacking event in Switzerland (about 400 km, Baden to Nyon), not a race.', lang: 'de' },
  { id: 'tog', theme: 'races', url: 'https://www.myswitzerland.com/de-ch/erlebnisse/veranstaltungen/triangle-of-gravel/', title: 'Triangle of Gravel|vs', why: 'Four days from St. Moritz through the Engadin, Bergell and Valtellina. Check the next edition.', lang: 'de' },
  { id: 'passes', theme: 'tours', url: 'https://alpen-paesse.ch/en', title: 'Alpine passes|vs', why: 'Shows which passes are open or closed. The status changes every day.', lang: 'en' },
  { id: 'hikr-ski', theme: 'tours', url: 'https://www.hikr.org/comm/bikenhike/ski/', title: 'hikr.org: bike and ski|vs', why: 'Reports of tours with bike and skis: ideas for combined tours.', lang: 'de' },
  { id: 'hikr', theme: 'tours', url: 'https://www.hikr.org/tour/', title: 'hikr.org: tour reports|vs', why: 'Reports from hikers, ski tourers and bikers, by mountain or place.', lang: 'de' },
  { id: 'gipfelbuch', theme: 'tours', url: 'https://www.gipfelbuch.ch/routen/uebersicht', title: 'gipfelbuch.ch: routes|vs', why: 'About 19,500 route descriptions with grade and time.', lang: 'de' },
  { id: 'sac-portal', theme: 'tours', url: 'https://www.sac-cas.ch/de/huetten-und-touren/sac-tourenportal/', title: 'SAC tour portal|vs', why: 'Official tour suggestions, also from hut to hut.', lang: 'de' },
  { id: 'gravel-hotels', theme: 'tours', url: 'https://www.myswitzerland.com/en-us/accommodations/best-of-swiss-hotels/gravel-biking-through-switzerland-where-to-stay-along-the-way/', title: 'Gravel hotels in Switzerland|vs', why: 'Places to sleep with bike storage and a repair station.', lang: 'en' },
  { id: 'trailforks', theme: 'tours', url: 'https://www.trailforks.com/region/zurich/', title: 'Trailforks: Zurich|vs', why: 'Trails and condition reports. Look at the live page before you ride; a sign-in may be needed.', lang: 'en' },
  { id: 'sg-3x3', theme: 'ski', url: 'https://info.skitourenguru.ch/index.php/3x3', title: 'Skitourenguru: the 3x3 rule|vs', why: 'Explains the 3x3 method for planning a tour.', lang: 'de' },
  { id: 'sg-reliable', theme: 'ski', url: 'https://info.skitourenguru.ch/index.php/fragen-und-antworten/21-zuverlaessigkeit', title: 'Skitourenguru: how reliable is it?|vs', why: 'What the risk tool can do and what it cannot.', lang: 'de' },
  { id: 'sac-lawinen', theme: 'ski', url: 'https://www.sac-cas.ch/de/lawinen/', title: 'SAC: avalanches|vs', why: 'Avalanche knowledge and courses.', lang: 'de' },
  { id: 'sac-kurs', theme: 'ski', url: 'https://www.sac-cas.ch/de/ausbildung-und-sicherheit/kurse-und-touren/kurse/winter/lawinen/', title: 'SAC: avalanche course|vs', why: 'Basic courses. Signing up runs from December to February.', lang: 'de' },
  { id: 'whiterisk', theme: 'ski', url: 'https://www.slf.ch/de/services-und-produkte/white-risk-portal/', title: 'White Risk (SLF and Suva)|vs', why: 'Lessons and tour planning. Partly paid: only one lesson is free.', lang: 'de', cost: 'part' },
  { id: 'bfu-sitipp', theme: 'ski', url: 'https://www.bfu.ch/media/jabjnswd/sitipp_abseits-piste_2503_de.pdf', title: 'bfu: tip for off-piste|vs', why: 'A short safety leaflet (PDF).', lang: 'de' },
  { id: 'zone2', theme: 'training', url: 'https://www.cyclingnews.com/cycling-culture/training/the-magic-zone-a-deep-dive-into-zone-2-and-how-taking-it-steady-has-become-the-worldtours-go-to-training-strategy/', title: 'Zone 2 with the pros|vs', why: 'Why easy training works, with the rise of the heart rate at the same power as a measure.', lang: 'en' },
  { id: 'polarised', theme: 'training', url: 'https://highnorthperformance.squarespace.com/articles/polarised-training-cycling', title: 'Polarised training explained|vs', why: 'How the split between easy and hard is meant.', lang: 'en' },
  { id: 'lactate', theme: 'training', url: 'https://www.trainingpeaks.com/blog/how-proper-training-affects-lactate-threshold-heart-rate/', title: 'Lactate threshold and training|vs', why: 'How training changes your threshold heart rate.', lang: 'en' },
  { id: 'hrv-plan', theme: 'training', url: 'https://marcoaltini.substack.com/p/how-to-include-heart-rate-variability', title: 'Using HRV in your training|vs', why: 'How to compare HRV with your own usual value. It fits «Your body today».', lang: 'en' },
  { id: 'hrv-guided', theme: 'training', url: 'https://www.hrv4training.com/blog2/training-prescription-guided-by-heart-rate-variability', title: 'HRV-guided training|vs', why: 'When to go easier and when harder.', lang: 'en' },
  { id: 'azm', theme: 'training', url: 'https://support.google.com/fitbit/answer/14236509?hl=en', title: 'Active Zone Minutes at Fitbit|vs', why: 'The official explanation of how they are counted.', lang: 'en' },
  { id: 'sleep', theme: 'training', url: 'https://www.sleepfoundation.org/physical-activity/athletic-performance-and-sleep', title: 'Sleep and sport|vs', why: 'How sleep affects performance.', lang: 'en' },
  { id: 'insight', theme: 'meditation', url: 'https://insighttimer.com/de/gefuehrte-meditation', title: 'Insight Timer: guided meditations|vs', why: 'A big free collection with many German-speaking teachers. A sign-up was not checked.', lang: 'de' },
  { id: 'ucla', theme: 'meditation', url: 'https://www.uclahealth.org/uclamindful/guided-meditations', title: 'UCLA Mindful: guided meditations|vs', why: 'Eight free exercises of 3 to 19 minutes, without ads. Other languages according to UCLA.', lang: 'en' },
  { id: 'mindful', theme: 'meditation', url: 'https://www.mindful.org/audio-resources-for-mindfulness-meditation/', title: 'Mindful.org: audio exercises|vs', why: 'A collection of free audio guides.', lang: 'en' },
  { id: 'swisstennis', theme: 'tennis', url: 'https://www.swisstennis.ch/schlagarten-und-techniken', title: 'Swiss Tennis: strokes and techniques|vs', why: 'The official description of forehand, backhand and serve.', lang: 'de' },
  { id: 'essential-bh', theme: 'tennis', url: 'https://www.essentialtennis.com/topspin-backhands-heres-done/', title: 'Essential Tennis: topspin backhand|vs', why: 'A practical guide to the technique.', lang: 'en' },
  { id: 'sm-30', theme: 'cooking', url: 'https://www.swissmilk.ch/de/rezepte-kochideen/max-30-minuten/', title: 'Swissmilk: up to 30 minutes|vs', why: 'Quick recipes for every day.', lang: 'de' },
  { id: 'sm-today', theme: 'cooking', url: 'https://www.swissmilk.ch/de/rezepte-kochideen/was-koche-ich-heute/', title: 'Swissmilk: what shall I cook today?|vs', why: 'Ideas at the push of a button.', lang: 'de' },
  { id: 'sm-prep', theme: 'cooking', url: 'https://www.swissmilk.ch/de/ernaehrung/essen-alltag/meal-prep-ein-wochenbeispiel-zum-nachkochen/', title: 'Swissmilk: a meal-prep week|vs', why: 'A week of cooking ahead, to cook after.', lang: 'de' },
  { id: 'pt-repair', theme: 'repair', url: 'https://www.parktool.com/en-us/blog/repair-help', title: 'Park Tool: repair help|vs', why: 'Step-by-step guides.', lang: 'en' },
  { id: 'sheldon', theme: 'repair', url: 'https://sheldonbrown.com/repairs.html', title: 'Sheldon Brown: repairs|vs', why: 'The classic, in detail.', lang: 'en' },
  { id: 'bikeradar', theme: 'repair', url: 'https://www.bikeradar.com/advice/workshop/trailside-repairs', title: 'BikeRadar: trailside repairs|vs', why: 'Seven emergency repairs for the trail.', lang: 'en' },
];

/** The settings value, cleaned: { onlyDe: boolean, hidden: [ids that exist] }. */
export function appState(v) {
  const known = new Set(SUGGESTIONS.map((x) => x.id));
  return {
    onlyDe: !!v?.onlyDe,
    hidden: Array.isArray(v?.hidden) ? [...new Set(v.hidden.filter((id) => known.has(id)))] : [],
  };
}

/**
 * The links to show: of one theme ('all' for every theme), without the hidden ones, and without English pages when
 * «Only German» is on. Order as in SUGGESTIONS.
 */
export function suggestionsOf({ theme = 'all', onlyDe = false, hidden = [] } = {}) {
  return SUGGESTIONS.filter((x) => (theme === 'all' || x.theme === theme) && !(onlyDe && x.lang !== 'de') && !hidden.includes(x.id));
}

/** How many links a theme chip shows under the current choice ('all' = all themes). */
export const countOf = (theme, state = {}) => suggestionsOf({ ...state, theme }).length;

/** Put a link away («Not for me») or bring it back; returns the new settings value. */
export function setHidden(state, id, away) {
  const s = appState(state);
  const hidden = away ? [...new Set([...s.hidden, id])] : s.hidden.filter((x) => x !== id);
  return { ...s, hidden };
}

/** Which theme fits the page of a hash (the «?» window shows one quiet row for it), or null. First fit wins. */
const FITS = [
  ['ski', /^#\/ski(\/|\?|$)/],
  ['meditation', /^#\/flow\/act\/meditation/],
  ['tennis', /^#\/flow\/sport\/act%3Atennis/],
  ['training', /^#\/flow\/(training|wochenplan|form|stats\/hr)(\/|\?|$)/],
  ['races', /^#\/(race|racecheck)(\/|\?|$)/],
  ['cooking', /^#\/(me\/alltag\/einkauf|trips\/fuel)(\/|\?|$)/],
  ['repair', /^#\/bikes\?(.*&)?tab=care(&|$)/],
  ['bikepacking', /^#\/pack(\/|\?|$)/],
  ['tours', /^#\/(trips\/(dreams|vorschlaege|abenteuer|gemeinden)|mountain|ride)(\/|\?|$)/],
];
export function themeOfHash(hash = '') {
  const h = `${hash}`;
  return FITS.find(([, re]) => re.test(h))?.[0] ?? null;
}

/** The address of Inspiration with a theme chip chosen: '#/inspiration?thema=ski'. */
export const themeHref = (theme) => `#/inspiration?thema=${theme}`;

/** The theme a hash of Inspiration asks for ('#/inspiration?thema=ski'), or null. */
export function themeFromHash(hash = '') {
  const m = /[?&]thema=([a-z]+)/.exec(`${hash}`);
  return m && THEME[m[1]] ? m[1] : null;
}
