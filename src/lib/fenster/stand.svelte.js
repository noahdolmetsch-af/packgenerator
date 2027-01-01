// «Fenster der Woche»: what the card tells the rest of Heute, shared with the small card «Best day to ride» (wetter/HeuteKarten.svelte). Jede Sache nur einmal (Noah 07.12.2026):
// while the line «Window of the week» names a day (or is about to: `pending` from the moment the block stands until the week is read), the card «Best day to ride»
// stays away, so Heute never names two different best days. With «Not this week», without a good window or without a home place or a bike the small card stands as before.
export const fensterStand = $state({ day: null, pending: false });
