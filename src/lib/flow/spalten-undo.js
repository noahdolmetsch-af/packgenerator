// «Spalten wählen» (Alle Aktivitäten): after a change, Undo for 8 seconds. Kept apart from the sheet, which only draws the switches.
import { offerDone } from '../ui/rename.svelte.js';
import { t } from '../i18n.svelte.js';

export const offerColsUndo = (back) => offerDone(t('Columns changed.'), back);
