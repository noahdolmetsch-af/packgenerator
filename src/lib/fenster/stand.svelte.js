// «Fenster der Woche»: what the card tells the rest of Heute, shared with the small card «Best day to ride» (wetter/HeuteKarten.svelte). Jede Sache nur einmal (Noah 07.12.2026):
// while the line «Window of the week» names a day (or is about to: `pending` from the moment the block stands until the week is read), the card «Best day to ride»
// stays away, so Heute never names two different best days. With «Not this week», without a good window or without a home place or a bike the small card stands as before.
// `level` is the answer of «Für heute» that the card has read with the week (rest, easy, normal, hard, or null without numbers): «Vorschlag des Tages» (vorschlag/) reads it, so the
// two cards speak of the same body and keep quiet on the same days (Noah «1-5a» 02.01.2027).
export const fensterStand = $state({ day: null, pending: false, level: null });
