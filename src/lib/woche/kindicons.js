/**
 * «Woche mit Symbolen» (Noah «1-5a» 13.12.2026, Idee 5): the small symbol of every kind of entry (kinds.js KINDS), used in the day rows
 * of Woche on the phone instead of the coloured dot. The colour stays the kind's colour (`--wk-*`), the word stays for screen readers.
 */
import { Dumbbell, CalendarDays, ListChecks, Palmtree, Wrench } from '@lucide/svelte';

export const KIND_ICON = { sport: Dumbbell, date: CalendarDays, todo: ListChecks, away: Palmtree, bike: Wrench };
/** At most this many symbols stand in a day row; more kinds are not shown, the number says how many entries there are. */
export const MAX_GLYPHS = 3;
