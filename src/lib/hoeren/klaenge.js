/**
 * «Ruhe-Klänge» on Hören › Exercises (Noah 20.12.2026 «5a»): rain, a mountain stream, a forest in the morning. Free recordings from the
 * Internet Archive (CC0, no account, nothing to pay); the player of Hören plays them in a loop, also with the screen locked, and the sleep timer
 * makes them quiet at the end. Pure rules, tested in tests/hoeren-klaenge.test.js; the card is KlaengeCard.svelte.
 *
 * - A sound is a player item with `loop: true`: no bar, no jumps, no speed, no place remembered, never marked heard (player.svelte.js).
 * - The length you chose (15, 30, 60 minutes or «until I stop») stays on the device (db.meta CALM_KEY) and starts the sleep timer.
 */

export const CALM_KEY = 'hoeren.calm';
export const CALM_MINUTES = [15, 30, 60, 0]; // 0 = until I stop
export const CALM_DEFAULT = 30;
/** The last seconds of a calm sound go down softly (a minute; an episode only a few seconds). */
export const CALM_FADE_SEC = 60;

const AR = 'https://archive.org';
const file = (item, name) => `${AR}/download/${item}/${encodeURIComponent(name)}`;

/** The sounds. name and for: English keys for t(); icon: a name in KlaengeCard.svelte. All CC0 (public domain dedication). */
export const SOUNDS = [
  { id: 'regen', name: 'Rain on the tent', for: 'Soft rain, steady and even', icon: 'rain', item: 'relaxingrainsounds', audio: file('relaxingrainsounds', 'Light Gentle Rain Part 1.mp3'), min: 32 },
  { id: 'bach', name: 'Mountain stream', for: 'Trickling water and a few birds', icon: 'water', item: 'naturesounds-soundtheraphy', audio: file('naturesounds-soundtheraphy', 'Relaxing Nature Sounds - Trickling Stream Sounds & Birds.mp3'), min: 27 },
  { id: 'wald', name: 'Forest in the morning', for: 'Birdsong, nothing else', icon: 'tree', item: 'naturesounds-soundtheraphy', audio: file('naturesounds-soundtheraphy', 'Relaxing Nature Sounds - Birdsong Sound.mp3'), min: 10 },
];

export const soundOf = (id) => SOUNDS.find((s) => s.id === id) ?? null;
export const SOUND_PREFIX = 'klang-';
/** Is this player item a calm sound? */
export const isCalm = (e) => !!e?.loop && String(e.id ?? '').startsWith(SOUND_PREFIX);

/** The player item of a sound. tr: t() of the page (the item keeps its words in the language of the moment). */
export const soundItem = (s, tr = (x) => x) => ({ id: SOUND_PREFIX + s.id, title: tr(s.name), show: tr('Calm sound'), audio: s.audio, link: `${AR}/details/${s.item}`, loop: true, min: s.min });

/** The length kept on the device: one of CALM_MINUTES, else the default. */
export const calmMinutes = (v) => (CALM_MINUTES.includes(Number(v)) ? Number(v) : CALM_DEFAULT);
