/**
 * Durchklick Etappe 2, Frage 5a (Noah 05.11.2026): a page whose code is still loading shows its name at once, above the
 * placeholder. The name is the one of the path line: the tab when the page has one, else the place («Vorrat», «Touren»).
 * Pure; LazyPage.svelte uses it. Returns '' when the address belongs to no place.
 */
import { pageOf, placeOf, tabOf, subOf, ALL_PLACES, PLACE_TABS } from '../nav.js';
import { placeLabel, tabLabel } from '../anpassen.svelte.js';

export function waitTitle(hash = '') {
  const page = pageOf(hash);
  const place = placeOf(page, hash);
  const p = ALL_PLACES.find((x) => x.key === place);
  if (!p) return '';
  const tab = (PLACE_TABS[place] ?? []).find((x) => x.key === tabOf(place, hash));
  // the chip when the page is one («Diese Woche» under «Übersicht»): two tabs may share a word («Übersicht» in Woche and in Touren), two pages never do
  const sub = tab?.chips !== false ? subOf(place, hash) : null;
  return sub && tabLabel(place, sub) !== tabLabel(place, tab) ? tabLabel(place, sub) : tab ? tabLabel(place, tab) : placeLabel(p);
}
