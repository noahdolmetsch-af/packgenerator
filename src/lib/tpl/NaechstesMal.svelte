<script>
  /**
   * «Für nächstes Mal merken» unterwegs (Noah «alles verbessern» 01.01.2027, Impeccable Vorlagen): when you add an item to a trip that is
   * running and came from a template, and the template does not hold it, the app asks once: «Keep for next time». One tap puts the item into
   * the template (single items, with Undo); nothing happens without the tap. Tools and worn items are never offered (learn.js alwaysKeep).
   * It sits in Pack and draws only the note of tpl/Toast.svelte.
   */
  import { db } from '../db.js';
  import { localDay } from '../localday.js';
  import { tripEnd } from '../debrief.js';
  import { alwaysKeep } from '../learn.js';
  import { isLinked } from '../templates.js';
  import { tripTemplate, inTemplate } from '../review/fromtemplate.js';
  import { offer, changeTemplates } from './toast.svelte.js';
  import Toast from './Toast.svelte';
  import { t, nameOf } from '../i18n.svelte.js';

  let { trip = null, templates = [], items = [], setsValue = [] } = $props();

  const tpl = $derived(tripTemplate(trip, templates));
  const running = $derived(!!trip?.startDate && trip.startDate <= localDay() && localDay() <= (tripEnd(trip) ?? ''));
  // the ids of the entries the last time we looked (plain, not reactive: the effect must not run because of it)
  let before = null;
  let beforeTrip = '';
  $effect(() => {
    const ids = new Set((trip?.entries ?? []).map((e) => e.itemId));
    if (!before || beforeTrip !== trip?.id) {
      before = ids;
      beforeTrip = trip?.id ?? '';
      return;
    }
    const added = [...ids].filter((id) => !before.has(id));
    before = ids;
    if (!tpl || !running || !added.length) return;
    const byId = new Map(items.map((i) => [i.id, i]));
    const fresh = added.filter((id) => byId.has(id) && !alwaysKeep(byId.get(id)) && byId.get(id).ownership !== 'gone' && !inTemplate(tpl, id, items, setsValue));
    if (!fresh.length) return;
    const one = byId.get(fresh[0]);
    const text = fresh.length === 1 ? t('{item} is not in «{tpl}».', { item: nameOf(one), tpl: tpl.name }) : t('{n} items are not in «{tpl}».', { n: fresh.length, tpl: tpl.name });
    offer(text, null, { label: t('Keep for next time'), run: () => keep(tpl.id, fresh, trip.id) });
  });

  async function keep(tplId, ids, tripId) {
    const cur = await db.trips.get(tripId);
    const qty = (id) => Math.max(1, Number((cur?.entries ?? []).find((e) => e.itemId === id)?.qty) || 1);
    const slot = (id) => (cur?.entries ?? []).find((e) => e.itemId === id)?.slot;
    await changeTemplates(
      (list) =>
        list.map((x) => {
          if (x.id !== tplId) return x;
          const next = structuredClone(x);
          for (const id of ids) {
            if (isLinked(next)) next.extras = [...(next.extras ?? []).filter((e) => e.itemId !== id), { itemId: id, qty: qty(id) }];
            else next.entries = [...(next.entries ?? []).filter((e) => e.itemId !== id), { itemId: id, slot: slot(id), qty: qty(id) }];
          }
          return { ...next, updatedAt: new Date().toISOString() };
        }),
      ids.length === 1 ? t('Kept in the template for next time.') : t('{n} items kept in the template for next time.', { n: ids.length }),
    );
  }
</script>

<Toast />
