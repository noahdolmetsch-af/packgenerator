<script>
  /**
   * «Deine Gewohnheiten» on top of Heute (Noah 27.10.2026 «1a 2a und b 3b»): the long tile «meditation»
   * shows the habits the person chose, up to three under each other: meditation with its own card
   * (MedCard.svelte, starts the session), another activity of Aktiv or an item of «Das tut mir gut» with
   * HabitCard.svelte (ticks with one tap). Nothing chosen yet: the meditation activity, as before.
   * Chosen none, or all of them deleted: one short line with «Choose habits». The pencil calls onpick.
   */
  import { Pencil } from '@lucide/svelte';
  import MedCard from './MedCard.svelte';
  import HabitCard from './HabitCard.svelte';
  import OutdoorCard from './OutdoorCard.svelte';
  import ZielCards from '../challenges/ZielCards.svelte';
  import { flowQuery } from '../flow/data.svelte.js';
  import { flowStates } from '../flow.js';
  import { isMedAct } from '../flow/hobby/medstart.js';
  import { hakenPick } from './haken.js';
  import { routineQuery } from '../routine-data.js';
  import { habitsOf, normHabits, refKey } from './habits.js';
  import { t } from '../i18n.svelte.js';

  // Heute entdoppeln (Noah 30.11.2026 «2a»): the meditation stands once, in «Für heute»; skipMed leaves its card out here.
  // Every tick stands once (Noah 05.12.2026 «1a»): with `haken` (the block «Tick off today» is on the wall) an activity the block shows has no own row here.
  let { today, cfg = null, onpick = null, skipMed = false, haken = false } = $props();

  const fq = $derived(flowQuery(today));
  const rq = $derived(routineQuery(today));
  const states = $derived($fq ? flowStates($fq.acts, $fq.log, today, $fq.tripDays) : []);
  const items = $derived($rq?.routine.items ?? []);
  const allRefs = $derived($fq && $rq ? habitsOf(cfg, states.map((s) => s.act), items, isMedAct) : []);
  const inBlock = $derived(haken ? new Set(hakenPick(states).shown.map((s) => s.act.id)) : new Set());
  // the tile «Meditation» of the block «Tick off today» is on this page: it carries the meditation challenge («Day n of m»), so its card is left out here
  const medInBlock = $derived(haken && states.some((s) => isMedAct(s.act) && !s.act.paused && inBlock.has(s.act.id)));
  const refs = $derived(allRefs.filter((r) => !(skipMed && r.kind === 'act' && isMedAct(stOf(r.id)?.act)) && !(r.kind === 'act' && inBlock.has(r.id))));
  const stOf = (id) => states.find((s) => s.act.id === id) ?? null;
  const itemOf = (id) => items.find((x) => x.id === id) ?? null;
  /** chosen on purpose, but nothing left to show */
  const empty = $derived(!!$fq && !!$rq && normHabits(cfg) !== null && !allRefs.length);
</script>

<div class="hw">
<OutdoorCard {today} />
<ZielCards {today} skipMed={medInBlock} />
{#if refs.length}
  <div class="hcs" data-habits>
    {#each refs as r (refKey(r))}
      {#if r.kind === 'act' && isMedAct(stOf(r.id)?.act)}
        <MedCard {today} actId={r.id} {onpick} />
      {:else if r.kind === 'act'}
        <HabitCard kind="act" {today} st={stOf(r.id)} log={$fq.log} {onpick} />
      {:else}
        <HabitCard kind="routine" {today} item={itemOf(r.id)} routine={$rq.routine} auto={$rq.auto} {onpick} />
      {/if}
    {/each}
  </div>
{:else if empty}
  <section class="none" data-habits-empty>
    <p>{t('Choose up to three habits for the top of Today: meditation, stretching, an item of «What does me good» …')}</p>
    {#if onpick}<button type="button" class="btn sm" onclick={onpick} data-habit-pick><Pencil size={16} aria-hidden="true" />{t('Choose habits')}</button>{/if}
  </section>
{/if}
</div>

<style>
  .hw {
    display: grid;
    gap: 12px;
    min-width: 0;
  }
  .hcs {
    display: grid;
    gap: 12px;
    min-width: 0;
  }
  .none {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 16px;
    padding: 12px 16px;
    border: 1px dashed var(--line-strong);
    border-radius: var(--radius-card);
    color: var(--ink-2);
  }
  .none p {
    flex: 1 1 16rem;
    margin: 0;
    font-size: var(--fs-small);
  }
</style>
