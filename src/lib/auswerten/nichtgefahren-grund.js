/**
 * «Nicht gefahren» (Noah «3a» 29.12.2026): the answer «Why not?» of a cancelled tour, set from the list in Auswerten › Verlauf
 * (NichtGefahren.svelte). The same field and the same rule as the card on the calm page (pack/ReasonPick.svelte): `trip.changeWhy`,
 * kind «skipped»; the same reason again takes it away. Always one message with «Undo». Nothing is deleted.
 */
import { db } from '../db.js';
import { touched } from '../trips.js';
import { t } from '../i18n.svelte.js';
import { offerDone } from '../ui/rename.svelte.js';
import { whyChange, reasonName, WHY_FIELD } from '../gruende.js';

/** trip: the trip record; reason: the id tapped; removing: it was the chosen one (a second tap). */
export async function setReason(trip, reason, removing) {
  if (!trip) return;
  const before = trip[WHY_FIELD] ?? null;
  await db.trips.update(trip.id, touched(whyChange(trip, 'skipped', reason)));
  offerDone(removing ? t('Your answer was removed.') : t('Noted: {reason}', { reason: reasonName(reason, t) }), () => db.trips.update(trip.id, touched({ [WHY_FIELD]: before })));
}
