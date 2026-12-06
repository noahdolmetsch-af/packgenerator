<script>
  /**
   * One quiet line under «Heute abhaken» (Noah 27.11.2026 «2a», thread «Fehlende Gym-Einheiten»): the watch knows workouts that do not count
   * yet. Since 30.11.2026 (Noah «1a 2a 3b 4a 5a») a clear workout counts by itself (flow/fitbitauto.js, run here because Heute opens most often),
   * so the line speaks only of doubts (under 10 or over 180 minutes) and of older days; a tap opens the card «Zählen?» on Aktiv. Nothing is shown
   * without such a workout. «Performance tips» (Me › Look › Suggestions) switch the line off, like the line next to it; the counting by itself
   * does not depend on it. Reads only the last 90 days (flow/zaehlenlese.js).
   */
  import { liveQuery } from 'dexie';
  import { Watch, ChevronRight } from '@lucide/svelte';
  import { db } from '../db.js';
  import { pending, autoZaehlen } from '../flow/fitbitauto.js';
  import { countOlderWithMessage } from '../flow/zaehlenmeldung.js';
  import { readZaehlen } from '../flow/zaehlenlese.js';
  import { suggest, watchSuggest } from '../clear/suggest.svelte.js';
  import { t, tn } from '../i18n.svelte.js';

  let { today } = $props();
  watchSuggest();
  const q = $derived(liveQuery(() => readZaehlen(db, today)));
  const pend = $derived($q ? pending($q, today) : { doubts: [], older: [], ask: [] });
  const list = $derived(pend.ask);
  $effect(() => {
    if ($q) autoZaehlen(db, today, $q).then(() => countOlderWithMessage(db, today, $q)).catch(() => {});
  });
</script>

{#if list.length && suggest.on.performance}
  <a class="zz" href="#/flow" data-zaehlen-zeile>
    <Watch size={16} aria-hidden="true" />
    <span class="t">{pend.doubts.length ? tn(pend.doubts.length, 'The watch knows {n} workout that you can check.', 'The watch knows {n} workouts that you can check.') : tn(pend.older.length, 'The watch knows {n} workout that does not count yet.', 'The watch knows {n} workouts that do not count yet.')} <b>{t('Count them?')}</b></span>
    <ChevronRight size={16} aria-hidden="true" />
  </a>
{/if}

<style>
  .zz {
    display: flex;
    align-items: center;
    gap: var(--sp-2);
    min-height: var(--tap);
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
