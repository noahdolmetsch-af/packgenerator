/**
 * «Ski von Anfang an» (Klicktest A1): the empty packing list opens the suggestion list of the sport.
 * The sheet lives in StarterList.svelte (rendered by Pack.svelte); a counter tells it to open.
 */
export const starterAsk = $state({ n: 0 });
export const askStarters = () => { starterAsk.n += 1; };
