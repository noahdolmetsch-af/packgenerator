/**
 * «BewusstseinsSchule» (Noah 21.12.2026 «sinnvoll in meditations-bereich einbauen … und in hören bereich»): the video and audio school
 * of Robin Kaiser (robinkaiser.eu), whose guided meditations Noah uses. The app only LINKS to it: it loads nothing from the site, copies
 * nothing and keeps nothing about what he watched there (the site has its own sign-in, its own list «Meine Merkliste» and its own
 * audio version of every video that goes on with a locked screen). No account, no key, no cost.
 *
 * Where the links stand: Meditation (one row under the side column; the five areas under More › Links) and Hören › Exercises
 * (the two areas that are meant to be done, not read). One setting `med.bewusstseinsschule` { off: true } hides all of them; More › Links
 * brings them back. The names of the areas are the site's own German names (not translated); the notes are English keys for t().
 */
export const BS_KEY = 'med.bewusstseinsschule';
export const BS_HOME = 'https://robinkaiser.eu/bewusstseinsschule/';
export const BS_NAME = 'BewusstseinsSchule';

const area = (id, name, note) => ({ id, name, note, url: `${BS_HOME}?bereich=${id}` });

/** The areas of the site, in the order of its menu; `note` says in one line what is there. */
export const BS_AREAS = [
  area('meditationen', 'Meditationen', 'Long guided meditations, from 43 minutes'),
  area('soul', 'Soul Symphony', 'Short pieces with music and breathing, from 10 minutes'),
  area('reflexionen', 'Reflexionen', 'Talks about perception, time and decisions'),
  area('impulse1', 'Bewusstseinsimpulse', 'Talks about consciousness and being human'),
  area('physik', 'Physik und Metaphysik', 'Videos on physics and consciousness'),
];

/** The podcast of Robin Kaiser on radio.de (Noah 23.12.2026 «verlinken»): a link next to the areas, not an area of the school. */
export const BS_PODCAST = { id: 'podcast', name: 'Robin Kaiser Podcast', note: 'The podcast on radio.de', url: 'https://www.radio.de/podcast/robin-kaiser' };

/** The areas for these ids, in the order asked; an unknown id is left out. */
export const areasOf = (ids) => (ids ?? []).map((id) => [...BS_AREAS, BS_PODCAST].find((a) => a.id === id)).filter(Boolean);

/** Is the whole thing switched off (the stored setting)? */
export const bsOffOf = (v) => v?.off === true;
