<script>
  /**
   * One quiet line under «Heute abhaken» (Noah 27.11.2026 «2a», thread «Fehlende Gym-Einheiten»): the watch knows workouts that do not count
   * yet (they were only on «Meine Aktivitäten» before, so nobody saw them). A tap opens the card «Zählen?» on Aktiv, where each one is counted
   * or left out. Nothing is shown without such a workout, and never counted by itself. «Performance tips» (Me › Look › Suggestions) switch
   * it off, like the line next to it. Reads only the last 90 days (flow/zaehlenlese.js).
   */
  import { liveQuery } from 'dexie';
  import { Watch, ChevronRight } from '@lucide/svelte';
  import { db } from '../db.js';
  import { suggestions } from '../flow/fitbittraining.js';
  import { readZaehlen } from '../flow/zaehlenlese.js';
  import { suggest, watchSuggest } from '../clear/suggest.svelte.js';
  import { t, tn } from '../i18n.svelte.js';

  let { today } = $props();
  watchSuggest();
  const q = $derived(liveQuery(() => readZaehlen(db, today)));
  const list = $derived($q ? suggestions({ ...$q, today }) : []);
</script>

{#if list.length && suggest.on.performance}
  <a class="zz" href="#/flow" data-zaehlen-zeile>
    <Watch size={16} aria-hidden="true" />
    <span class="t">{tn(list.length, 'The watch knows {n} workout that does not count yet.', 'The watch knows {n} workouts that do not count yet.')} <b>{t('Count them?')}</b></span>
    <ChevronRight size={16} aria-hidden="true" />
  </a>
{/if}

<style>
  .zz {
    display: flex;
    align-items: center;
    gap: var(--sp-2);
    min-height: 44px;
    padding: 0 var(--sp-1);
    color: var(--ink-2);
    font-size: var(--fs-small);
    line-height: 1.35;
    text-decoration: none;
  }
  .zz :global(svg) {
    flex: none;
    color: var(--accent);
  }
  .zz :global(svg:last-child) {
    margin-left: auto;
    color: var(--ink-3);
  }
  .t {
    min-width: 0;
  }
  b {
    color: var(--ink);
    font-weight: 600;
  }
</style>
