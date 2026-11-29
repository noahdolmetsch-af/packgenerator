// Heute in Bausteine (Noah 29.11.2026 «a»): the one place where Heute hands its shared state to the blocks.
// Home.svelte calls setHeute({ get today() { … }, … }) once; a block calls heute() and reads what it needs
// (getters, so a block always sees the current value and re-renders on its own). Read-only: a block that has to
// change something calls one of the functions in the object (for example closeBanner), never sets a value.
import { getContext, setContext } from 'svelte';

const KEY = Symbol('heute');

/** Home.svelte: give the blocks the shared state of Heute. */
export const setHeute = (h) => setContext(KEY, h);

/** A block: the shared state of Heute (today, now, ready, loaded, editing, night, trips, …; see Home.svelte). */
export const heute = () => getContext(KEY);
