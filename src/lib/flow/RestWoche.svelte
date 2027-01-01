<script>
  /**
   * «Rest der Woche verteilen» (Noah «alles umsetzen» 01.01.2027, Impeccable Aktiv): one quiet line under the week card, from Thursday while goals of the week
   * are still open. A tap plans them on the days that are left (restwoche.js, the suggestions of the Woche page), with Undo for 8 seconds.
   * It never plans by itself and leaves when nothing is open. Where they stand after the tap: Training › Woche (the plans) and the week card.
   */
  import { liveQuery } from 'dexie';
  import { CalendarPlus } from '@lucide/svelte';
  import { db } from '../db.js';
  import { putSetting } from '../flowdb.js';
  import { PLAN_KEY, NO_KEY } from '../flowweek.js';
  import { weekSets } from './weekunits.js';
  import { restOfWeek, withRest } from './restwoche.js';
  import { offerDone } from '../ui/rename.svelte.js';
  import { t, tn } from '../i18n.svelte.js';

  let { acts = [], states = [], log = [], today } = $props();
  const noQ = liveQuery(() => db.settings.get(NO_KEY));
  const sets = $derived($weekSets ?? { fixed: [], plans: [] });
  const rest = $derived(restOfWeek({ acts, states, log, today, fixed: sets.fixed, plans: sets.plans, no: Array.isArray($noQ?.value) ? $noQ.value : [] }));

  async function plan() {
    const before = sets.plans;
    const n = rest.items.length;
    await putSetting(db, PLAN_KEY, withRest(before, rest.items, today));
    offerDone(tn(n, '{n} session planned on the days left.', '{n} sessions planned on the days left.'), () => putSetting(db, PLAN_KEY, before));
  }
</script>

{#if rest.items.length}
  <p class="rw" data-rest-woche>
    <button type="button" class="btn btn-link sm" onclick={plan} data-rest-plan><CalendarPlus size={16} aria-hidden="true" />{tn(rest.items.length, '{n} unit open: plan the rest of the week', '{n} units open: plan the rest of the week')}</button>
  </p>
{/if}

<style>
  .rw {
    margin: var(--sp-1) 0 0;
    font-size: var(--fs-small);
  }
</style>
