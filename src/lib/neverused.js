/**
 * v0.144.0 RE «Nie gebraucht überall gleich» (Noah 14.10.2026 «2a»): an item counts as «never used»
 * everywhere only from 3 trips on (taken at least this often, never used). One number for Material
 * («Nie gebraucht»), the year review («Ballast»), the ballast card and badges in Packen («3× nicht
 * gebraucht») and the debrief («zuhause lassen», the template learning). No imports on purpose.
 */
export const NEVER_USED_MIN = 3;

/**
 * «Hast du alles gebraucht?» (Noah «1a» 19.12.2026, `docs/decisions/alles-gebraucht-frage.md`): only an answered debrief
 * teaches the app what was used. Answered = the answer «Ja, alles» (gearAnswer 'all'), «Nein, ich tippe an» ('tapped'),
 * or at least one mark (not used, broken) from the debrief, the evening view or a voice note. A debrief without any of
 * them says nothing about the gear: it is skipped like a trip without its weather, never «everything used».
 */
export const gearKnown = (d) => !!d && (d.gearAnswer === 'all' || d.gearAnswer === 'tapped' || Object.keys(d.items ?? {}).length > 0);

/** What a debrief says about one item that was on the trip: 'used' | 'unused' | 'broken' | null (not answered). */
export const gearState = (d, itemId) => (!gearKnown(d) ? null : d.items?.[itemId] === 'unused' ? 'unused' : d.items?.[itemId] === 'broken' ? 'broken' : 'used');
