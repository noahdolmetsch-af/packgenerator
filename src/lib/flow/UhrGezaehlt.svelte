<script>
  /**
   * «Von der Uhr gezählt» (Noah 06.12.2026, Ausbau «4.1», Thread «Fitbit-Einheiten mit Puls»): one quiet grey line on Auswerten › Woche, under «This week» (above «More on it»):
   * what the watch counted by itself in the week that is shown («3 workouts counted by the watch: 2× Gym, 1× Tennis»). Observation only; nothing at zero.
   * «Take back» removes those ticks (with Undo for 8 seconds); the workouts stay handled, so the card «Zählen?» does not ask about them again.
   * The rule that finds them is flow/fitbitauto.js (autoCounted). from, to: the first and last day of the week; acts, log: what the page read.
   */
  import { Watch } from '@lucide/svelte';
  import { db } from '../db.js';
  import { autoCounted } from './fitbitauto.js';
  import { putEntries } from '../flowdb.js';
  import { offerDone } from '../ui/rename.svelte.js';
  import { actName } from './ui.svelte.js';
  import { t, tn, num } from '../i18n.svelte.js';

  let { acts = [], log = [], from, to } = $props();
  const SHOWN = 4;
  const res = $derived(autoCounted(log, from, to));
  const list = $derived(
    res.groups.slice(0, SHOWN).map((g) => `${num(g.n)}× ${actName(acts.find((a) => a.id === g.actId)) || t('Activity')}`).join(', ') + (res.groups.length > SHOWN ? ' …' : ''),
  );

  async function back() {
    const rows = res.rows;
    if (!rows.length) return;
    await db.flowLog.bulkDelete(rows.map((e) => e.id));
    offerDone(tn(rows.length, '{n} workout of the watch taken back.', '{n} workouts of the watch taken back.'), () => putEntries(db, rows));
  }
</script>

{#if res.n}
  <p class="ug" data-uhr-gezaehlt>
    <Watch size={16} aria-hidden="true" />
    <span class="t">{tn(res.n, '{n} workout counted by the watch: {list}', '{n} workouts counted by the watch: {list}', { list })}</span>
    <button type="button" class="lk" data-uhr-gezaehlt-back onclick={back}>{t('Take them back')}</button>
  </p>
{/if}

<style>
  .ug {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: var(--sp-2);
    margin: 0;
    padding: 0 var(--sp-1);
    min-height: var(--tap);
    color: var(--ink-2);
    font-size: var(--fs-small);
    line-height: 1.35;
  }
  .ug :global(svg) {
    flex: none;
    color: var(--ink-3);
  }
  .t {
    min-width: 0;
    flex: 1 1 12rem;
  }
  .lk {
    display: inline-flex;
    align-items: center;
    min-height: var(--tap);
    padding: 0 var(--sp-1);
    border: 0;
    background: none;
    color: var(--accent-ink, var(--ink));
    font: inherit;
    text-decoration: underline;
    cursor: pointer;
  }
</style>
