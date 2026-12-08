/**
 * «Tour in der Seitenleiste» (Noah «1-5a» 07.12.2026): the tour you are in, shown under «Touren» in the sidebar of a
 * computer: «‹ Alle Touren», the tour's name and its five steps. The trip band (TripBand.svelte) tells the sidebar
 * which tour and step it shows while it is on the page (no page address carries the tour: #/pack reads the open one).
 */
export const tourSide = $state({ id: null, title: '', tab: null, steps: [] });

/** The band shows a tour: remember it for the sidebar; returns the function that forgets it again. */
export function showTourSide(trip, tab, steps) {
  tourSide.id = trip.id;
  tourSide.title = trip.title ?? '';
  tourSide.tab = tab;
  tourSide.steps = steps;
  return () => {
    if (tourSide.id === trip.id) (tourSide.id = null), (tourSide.tab = null), (tourSide.steps = []);
  };
}
