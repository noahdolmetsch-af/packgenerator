// «Kurzcheck am Velo» (Noah 24.11.2026, Sitemap «Inspektion», Warteliste 02.12.2026): one quiet row in «Up now» in the last two days before a
// trip and on its first day, while the bike of the trip has no finished inspection in the three days before the start. It leads to the
// quick check of that bike (Velopflege › Inspektion). Only a suggestion, never a rating; «Later» / «Choose rows» handle it like every row.
// Tempo: nothing is read before a trip is that near; then the inspections are read once and kept live.
import { liveQuery } from 'dexie';
import { db } from '../../../db.js';
import { t } from '../../../i18n.svelte.js';
import { isRetired } from '../../../bikeretire.js';
import { checkedFor, isNear } from '../../kurzcheck.js';

const st = $state({ list: [] });
let started = false;
function start() {
  if (started) return;
  started = true;
  liveQuery(() => db.inspections.toArray()).subscribe({ next: (v) => (st.list = v ?? []), error: () => {} });
}

export const rows = (h) => {
  const trip = h.next;
  if (!h.ready || !trip?.bikeId || !isNear(trip.startDate, h.today)) return [];
  const bike = (h.bikes ?? []).find((b) => b.id === trip.bikeId);
  if (!bike || isRetired(bike)) return [];
  start();
  if (checkedFor(st.list, bike.id, trip.startDate, h.today)) return [];
  return [
    {
      key: `kurzcheck:${trip.id}`,
      tone: 'info',
      text: t('Quick check at the bike: {bike}', { bike: bike.name }),
      act: { label: t('Start the check'), href: `#/bikes?tab=care&view=inspect&bike=${bike.id}&level=quick` },
    },
  ];
};
