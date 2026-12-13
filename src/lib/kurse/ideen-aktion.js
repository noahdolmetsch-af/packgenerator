/**
 * «Kursblick» Ideen: the note with «Undo» after «Follow» and «Into the example portfolio». Nothing is deleted on the page
 * (a followed firm is taken out again in «Markets», with the question and Undo there), so the page itself holds no delete code.
 */
import { offerDone } from '../ui/rename.svelte.js';

export const meldeMitRueckgaengig = (text, undo) => offerDone(text, undo);
